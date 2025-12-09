import { NextRequest, NextResponse } from 'next/server'

// Rate limiting için basit bir in-memory store
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

// Rate limiting: IP başına dakikada maksimum istek sayısı
const RATE_LIMIT_MAX_REQUESTS = 100
const RATE_LIMIT_WINDOW_MS = 60 * 1000 // 1 dakika

// SQL Injection pattern'leri
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|SCRIPT)\b)/gi,
  /(\b(OR|AND)\s+\d+\s*=\s*\d+)/gi,
  /(\b(OR|AND)\s+['"]\d+['"]\s*=\s*['"]\d+['"])/gi,
  /(;\s*(DROP|DELETE|INSERT|UPDATE|CREATE|ALTER))/gi,
  /(--|\#|\/\*|\*\/)/g,
  /(\b(UNION|SELECT)\s+.*\b(SELECT|FROM|WHERE)\b)/gi,
  /\b(EXEC|EXECUTE)\s*\(/gi,
  /(xp_cmdshell|sp_executesql)/gi,
  /(WAITFOR\s+DELAY|SLEEP\s*\()/gi,
  /(\b(OR|AND)\s+['"]1['"]\s*=\s*['"]1['"])/gi,
]

// Command Injection pattern'leri
const COMMAND_INJECTION_PATTERNS = [
  /[;&|`$(){}[\]]/g,
  /(\|\s*(cat|ls|whoami|id|pwd|uname|ps|netstat|ifconfig|env|wget|curl|nc))/gi,
  /(;\s*(cat|ls|whoami|id|pwd|uname|ps|netstat|ifconfig|env|wget|curl|nc))/gi,
  /(&&\s*(cat|ls|whoami|id|pwd|uname|ps|netstat|ifconfig|env|wget|curl|nc))/gi,
  /(`[^`]+`)/g,
  /(\$\([^)]+\))/g,
  /(powershell|cmd\.exe|bash|sh)/gi,
]

// Path Traversal pattern'leri
const PATH_TRAVERSAL_PATTERNS = [
  /\.\.(\/|\\)/g,
  /(%2e%2e%2f|%2e%2e%5c)/gi,
  /(\.\.\/){2,}/g,
  /(\.\.\\){2,}/g,
  /(\/etc\/passwd|\/etc\/shadow|\/proc\/version|C:\\Windows\\System32)/gi,
]

// XSS pattern'leri
const XSS_PATTERNS = [
  /<script[^>]*>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  /<iframe[^>]*>/gi,
  /<img[^>]*onerror/gi,
  /<svg[^>]*onload/gi,
  /<body[^>]*onload/gi,
  /<input[^>]*onfocus/gi,
]

// Rate limiting kontrolü
function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const record = rateLimitMap.get(ip)

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS })
    return true
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false
  }

  record.count++
  return true
}

// Güvenlik kontrolü
function isMalicious(input: string): { malicious: boolean; type?: string } {
  const inputLower = input.toLowerCase()

  // SQL Injection kontrolü
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return { malicious: true, type: 'SQL Injection' }
    }
  }

  // Command Injection kontrolü
  for (const pattern of COMMAND_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return { malicious: true, type: 'Command Injection' }
    }
  }

  // Path Traversal kontrolü
  for (const pattern of PATH_TRAVERSAL_PATTERNS) {
    if (pattern.test(input)) {
      return { malicious: true, type: 'Path Traversal' }
    }
  }

  // XSS kontrolü
  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(input)) {
      return { malicious: true, type: 'XSS' }
    }
  }

  return { malicious: false }
}

// Input sanitization
function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // HTML tag'leri kaldır
    .replace(/javascript:/gi, '') // JavaScript protokolü kaldır
    .replace(/on\w+\s*=/gi, '') // Event handler'ları kaldır
    .trim()
}

export function middleware(request: NextRequest) {
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  const url = request.nextUrl.clone()

  // Rate limiting kontrolü
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    )
  }

  // URL parametrelerini kontrol et
  for (const [key, value] of url.searchParams.entries()) {
    const check = isMalicious(value)
    if (check.malicious) {
      console.warn(`🚨 Security Alert: ${check.type} attempt detected from IP: ${ip}, Parameter: ${key}, Value: ${value.substring(0, 100)}`)
      return NextResponse.json(
        { error: `Security violation detected: ${check.type}` },
        { status: 403 }
      )
    }
  }

  // Request body kontrolü (sadece API route'ları için)
  if (url.pathname.startsWith('/api/')) {
    // Content-Type kontrolü
    const contentType = request.headers.get('content-type')
    if (contentType && !contentType.includes('application/json') && !contentType.includes('text/plain')) {
      if (contentType.includes('multipart/form-data')) {
        // File upload kontrolü - sadece belirli dosya türlerine izin ver
        // Bu kontrol daha detaylı yapılabilir
      }
    }
  }

  // Path traversal kontrolü (URL path'inde)
  const pathCheck = isMalicious(url.pathname)
  if (pathCheck.malicious) {
    console.warn(`🚨 Security Alert: ${pathCheck.type} attempt detected from IP: ${ip}, Path: ${url.pathname}`)
    return NextResponse.json(
      { error: `Security violation detected: ${pathCheck.type}` },
      { status: 403 }
    )
  }

  // User-Agent kontrolü (şüpheli bot'ları engelle)
  const userAgent = request.headers.get('user-agent') || ''
  if (userAgent.includes('sqlmap') || userAgent.includes('nikto') || userAgent.includes('nmap')) {
    console.warn(`🚨 Security Alert: Suspicious User-Agent detected from IP: ${ip}, UA: ${userAgent}`)
    return NextResponse.json(
      { error: 'Access denied' },
      { status: 403 }
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}

