// Güvenlik yardımcı fonksiyonları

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

export interface SecurityCheckResult {
  isValid: boolean
  error?: string
  sanitized?: string
}

// Input validation ve sanitization
export function validateAndSanitizeInput(input: string, allowSpecialChars = false): SecurityCheckResult {
  if (!input || typeof input !== 'string') {
    return { isValid: false, error: 'Invalid input' }
  }

  // Çok uzun input'ları engelle
  if (input.length > 10000) {
    return { isValid: false, error: 'Input too long' }
  }

  // SQL Injection kontrolü
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return { isValid: false, error: 'SQL Injection attempt detected' }
    }
  }

  // Command Injection kontrolü
  for (const pattern of COMMAND_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return { isValid: false, error: 'Command Injection attempt detected' }
    }
  }

  // Path Traversal kontrolü
  for (const pattern of PATH_TRAVERSAL_PATTERNS) {
    if (pattern.test(input)) {
      return { isValid: false, error: 'Path Traversal attempt detected' }
    }
  }

  // XSS kontrolü
  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(input)) {
      return { isValid: false, error: 'XSS attempt detected' }
    }
  }

  // Sanitization
  let sanitized = input
    .replace(/[<>]/g, '') // HTML tag'leri kaldır
    .replace(/javascript:/gi, '') // JavaScript protokolü kaldır
    .replace(/on\w+\s*=/gi, '') // Event handler'ları kaldır
    .trim()

  // Özel karakter kontrolü (eğer izin verilmiyorsa)
  if (!allowSpecialChars) {
    sanitized = sanitized.replace(/[^a-zA-Z0-9\s@._-]/g, '')
  }

  return { isValid: true, sanitized }
}

// URL validation
export function validateUrl(url: string): SecurityCheckResult {
  if (!url || typeof url !== 'string') {
    return { isValid: false, error: 'Invalid URL' }
  }

  // URL uzunluğu kontrolü
  if (url.length > 2048) {
    return { isValid: false, error: 'URL too long' }
  }

  // URL format kontrolü
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
    
    // Sadece http ve https protokollerine izin ver
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return { isValid: false, error: 'Invalid protocol' }
    }

    // Localhost ve private IP'lere erişimi engelle (SSRF koruması)
    const hostname = urlObj.hostname.toLowerCase()
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.16.') ||
      hostname.startsWith('172.17.') ||
      hostname.startsWith('172.18.') ||
      hostname.startsWith('172.19.') ||
      hostname.startsWith('172.20.') ||
      hostname.startsWith('172.21.') ||
      hostname.startsWith('172.22.') ||
      hostname.startsWith('172.23.') ||
      hostname.startsWith('172.24.') ||
      hostname.startsWith('172.25.') ||
      hostname.startsWith('172.26.') ||
      hostname.startsWith('172.27.') ||
      hostname.startsWith('172.28.') ||
      hostname.startsWith('172.29.') ||
      hostname.startsWith('172.30.') ||
      hostname.startsWith('172.31.')
    ) {
      return { isValid: false, error: 'Access to local/private networks is not allowed' }
    }

    return { isValid: true, sanitized: urlObj.toString() }
  } catch {
    return { isValid: false, error: 'Invalid URL format' }
  }
}

// Email validation
export function validateEmail(email: string): SecurityCheckResult {
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Invalid email' }
  }

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  if (!emailPattern.test(email)) {
    return { isValid: false, error: 'Invalid email format' }
  }

  // Email uzunluğu kontrolü
  if (email.length > 254) {
    return { isValid: false, error: 'Email too long' }
  }

  return { isValid: true, sanitized: email }
}

// Rate limiting için basit bir helper (gerçek uygulamada Redis kullanılmalı)
const requestCounts = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(identifier: string, maxRequests = 10, windowMs = 60000): boolean {
  const now = Date.now()
  const record = requestCounts.get(identifier)

  if (!record || now > record.resetTime) {
    requestCounts.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (record.count >= maxRequests) {
    return false
  }

  record.count++
  return true
}

