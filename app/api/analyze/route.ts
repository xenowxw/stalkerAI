import { NextRequest, NextResponse } from 'next/server'
import { validateUrl, checkRateLimit } from '@/lib/security'

interface SiteInfo {
  url: string
  title?: string
  description?: string
  technologies?: string[]
  frameworks?: string[]
  cms?: string
  javascriptLibraries?: string[]
  apis?: string[]
  server?: string
  metaTags?: Record<string, string>
  headers?: Record<string, string>
  vulnerabilities?: Vulnerability[]
  embeddedInfo?: EmbeddedInfo[]
}

interface Vulnerability {
  type: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  location: string
  howFound: string
  howToFix: string
  example?: string
}

interface EmbeddedInfo {
  type: string
  data: string
  location: string
  risk: string
  howFound: string
}

async function analyzeSite(url: string): Promise<SiteInfo> {
  const siteInfo: SiteInfo = {
    url: url,
    vulnerabilities: [],
    embeddedInfo: [],
  }

  try {
    // URL'yi normalize et
    let normalizedUrl = url.trim()
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl
    }

    // Siteyi fetch et
    const response = await fetch(normalizedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      redirect: 'follow',
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    // Headers'dan bilgileri çıkar
    const headers: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      headers[key] = value
    })

    siteInfo.headers = headers

    // Server bilgisini çıkar
    if (headers['server']) {
      siteInfo.server = headers['server']
    } else if (headers['x-powered-by']) {
      siteInfo.server = headers['x-powered-by']
    }

    // HTML içeriğini al
    const html = await response.text()

    // HTML'i parse et (basit regex ile)
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    if (titleMatch) {
      siteInfo.title = titleMatch[1].trim()
    }

    // Meta description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
    if (descMatch) {
      siteInfo.description = descMatch[1].trim()
    }

    // Meta tags
    const metaTags: Record<string, string> = {}
    const metaMatches = html.matchAll(/<meta[^>]*name=["']([^"']+)["'][^>]*content=["']([^"']+)["']/gi)
    for (const match of metaMatches) {
      metaTags[match[1]] = match[2]
    }
    siteInfo.metaTags = metaTags

    // Framework'leri tespit et
    const frameworks: string[] = []
    const technologies: string[] = []
    const jsLibraries: string[] = []

    // React
    if (html.includes('react') || html.includes('React') || html.includes('__REACT_DEVTOOLS')) {
      frameworks.push('React')
    }

    // Next.js
    if (html.includes('__NEXT_DATA__') || html.includes('_next/static')) {
      frameworks.push('Next.js')
    }

    // Vue.js
    if (html.includes('vue') || html.includes('Vue') || html.includes('__VUE__')) {
      frameworks.push('Vue.js')
    }

    // Angular
    if (html.includes('ng-') || html.includes('angular') || html.includes('Angular')) {
      frameworks.push('Angular')
    }

    // WordPress
    if (html.includes('wp-content') || html.includes('wp-includes') || html.includes('wordpress')) {
      technologies.push('WordPress')
      siteInfo.cms = 'WordPress'
    }

    // Shopify
    if (html.includes('shopify') || html.includes('Shopify')) {
      technologies.push('Shopify')
      siteInfo.cms = 'Shopify'
    }

    // jQuery
    if (html.includes('jquery') || html.includes('jQuery')) {
      jsLibraries.push('jQuery')
    }

    // Bootstrap
    if (html.includes('bootstrap') || html.includes('Bootstrap')) {
      jsLibraries.push('Bootstrap')
    }

    // Tailwind CSS
    if (html.includes('tailwind') || html.includes('Tailwind')) {
      technologies.push('Tailwind CSS')
    }

    // Script src'lerinden kütüphaneleri bul
    const scriptMatches = html.matchAll(/<script[^>]*src=["']([^"']+)["']/gi)
    for (const match of scriptMatches) {
      const src = match[1].toLowerCase()
      
      // CDN'lerden gelen kütüphaneleri tespit et
      if (src.includes('cdn.jsdelivr.net') || src.includes('unpkg.com') || src.includes('cdnjs.cloudflare.com')) {
        const libName = src.split('/').pop()?.split('.')[0]
        if (libName && !jsLibraries.includes(libName)) {
          jsLibraries.push(libName)
        }
      }

      // jQuery
      if (src.includes('jquery')) {
        if (!jsLibraries.includes('jQuery')) jsLibraries.push('jQuery')
      }

      // React
      if (src.includes('react')) {
        if (!frameworks.includes('React')) frameworks.push('React')
      }

      // Vue
      if (src.includes('vue')) {
        if (!frameworks.includes('Vue.js')) frameworks.push('Vue.js')
      }
    }

    // Link href'lerinden CSS framework'lerini bul
    const linkMatches = html.matchAll(/<link[^>]*href=["']([^"']+)["']/gi)
    for (const match of linkMatches) {
      const href = match[1].toLowerCase()
      
      if (href.includes('bootstrap')) {
        if (!jsLibraries.includes('Bootstrap')) jsLibraries.push('Bootstrap')
      }
      if (href.includes('tailwind')) {
        if (!technologies.includes('Tailwind CSS')) technologies.push('Tailwind CSS')
      }
    }

    // API endpoint'lerini bul
    const apis: string[] = []
    const apiPatterns = [
      /api\.([a-z0-9-]+)\.com/gi,
      /\/api\/[a-z0-9-]+/gi,
      /graphql/gi,
      /rest\/api/gi,
    ]

    for (const pattern of apiPatterns) {
      const matches = html.matchAll(pattern)
      for (const match of matches) {
        const api = match[0]
        if (!apis.includes(api)) {
          apis.push(api)
        }
      }
    }

    siteInfo.frameworks = frameworks
    siteInfo.technologies = technologies
    siteInfo.javascriptLibraries = jsLibraries
    siteInfo.apis = apis

    // GÖMÜLÜ BİLGİLERİ BUL
    const embeddedInfo = findEmbeddedInfo(html, normalizedUrl)
    siteInfo.embeddedInfo = embeddedInfo

    // GÜVENLİK AÇIKLARINI TESPİT ET
    const vulnerabilities = findVulnerabilities(html, headers, embeddedInfo, frameworks, technologies)
    siteInfo.vulnerabilities = vulnerabilities

  } catch (error) {
    console.error('Site analysis error:', error)
    throw error
  }

  return siteInfo
}

function findEmbeddedInfo(html: string, url: string): EmbeddedInfo[] {
  const embeddedInfo: EmbeddedInfo[] = []

  // 1. API Key'leri bul
  const apiKeyPatterns = [
    /["']([a-zA-Z0-9_-]{32,})["']/g, // Uzun string'ler
    /api[_-]?key["']?\s*[:=]\s*["']([^"']+)["']/gi,
    /apikey["']?\s*[:=]\s*["']([^"']+)["']/gi,
    /["']([a-zA-Z0-9]{20,})["']/g, // Genel uzun key'ler
  ]

  for (const pattern of apiKeyPatterns) {
    const matches = html.matchAll(pattern)
    for (const match of matches) {
      const key = match[1] || match[0]
      if (key.length > 20 && !key.includes('http') && !key.includes('www')) {
        embeddedInfo.push({
          type: 'API Key',
          data: key.substring(0, 50) + (key.length > 50 ? '...' : ''),
          location: 'HTML içeriği',
          risk: 'Yüksek - API key\'ler saldırganlar tarafından kullanılabilir',
          howFound: 'HTML kaynak kodunda regex pattern ile bulundu',
        })
        break // Her pattern için sadece bir tane ekle
      }
    }
  }

  // 2. Email adresleri bul
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
  const emails = html.match(emailPattern)
  if (emails) {
    const uniqueEmails = [...new Set(emails)]
    uniqueEmails.forEach(email => {
      embeddedInfo.push({
        type: 'Email Adresi',
        data: email,
        location: 'HTML içeriği',
        risk: 'Orta - Spam ve phishing saldırıları için kullanılabilir',
        howFound: 'Email regex pattern ile HTML içeriğinde bulundu',
      })
    })
  }

  // 3. IP adresleri bul
  const ipPattern = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g
  const ips = html.match(ipPattern)
  if (ips) {
    const uniqueIps = [...new Set(ips)]
    uniqueIps.forEach(ip => {
      if (ip !== '127.0.0.1' && ip !== '0.0.0.0') {
        embeddedInfo.push({
          type: 'IP Adresi',
          data: ip,
          location: 'HTML içeriği',
          risk: 'Orta - Sunucu IP\'si ifşa edilmiş olabilir',
          howFound: 'IP adresi regex pattern ile HTML içeriğinde bulundu',
        })
      }
    })
  }

  // 4. JavaScript içinde gizli bilgiler
  const scriptContentMatches = html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)
  for (const match of scriptContentMatches) {
    const scriptContent = match[1]
    
    // API endpoint'leri
    const apiEndpoints = scriptContent.match(/["'](https?:\/\/[^"']+\/api[^"']+)["']/gi)
    if (apiEndpoints) {
      apiEndpoints.forEach(endpoint => {
        embeddedInfo.push({
          type: 'API Endpoint',
          data: endpoint.replace(/["']/g, ''),
          location: 'JavaScript kodu',
          risk: 'Orta - API endpoint\'leri saldırı için kullanılabilir',
          howFound: 'JavaScript kodunda API endpoint pattern\'i ile bulundu',
        })
      })
    }

    // Hardcoded credentials
    const credPatterns = [
      /password["']?\s*[:=]\s*["']([^"']+)["']/gi,
      /pass["']?\s*[:=]\s*["']([^"']+)["']/gi,
      /secret["']?\s*[:=]\s*["']([^"']+)["']/gi,
    ]
    
    for (const pattern of credPatterns) {
      const credMatches = scriptContent.matchAll(pattern)
      for (const credMatch of credMatches) {
        embeddedInfo.push({
          type: 'Gizli Bilgi (Password/Secret)',
          data: credMatch[1].substring(0, 20) + '***',
          location: 'JavaScript kodu',
          risk: 'Kritik - Şifre veya secret key ifşa edilmiş',
          howFound: 'JavaScript kodunda password/secret pattern\'i ile bulundu',
        })
      }
    }
  }

  // 5. Comment'lerdeki bilgiler
  const commentMatches = html.matchAll(/<!--([\s\S]*?)-->/gi)
  for (const commentMatch of commentMatches) {
    const comment = commentMatch[1]
    if (comment.length > 20) {
      // Email veya önemli bilgiler içeriyor mu?
      if (comment.match(/@|password|secret|key|token/i)) {
        embeddedInfo.push({
          type: 'Yorum İçinde Bilgi',
          data: comment.substring(0, 100) + (comment.length > 100 ? '...' : ''),
          location: 'HTML yorumları',
          risk: 'Düşük-Orta - Geliştirici notları ifşa edilmiş',
          howFound: 'HTML yorumlarında önemli kelimeler arandı',
        })
      }
    }
  }

  // 6. Data attribute'larındaki bilgiler
  const dataAttrMatches = html.matchAll(/data-[a-z-]+=["']([^"']+)["']/gi)
  for (const dataMatch of dataAttrMatches) {
    const dataValue = dataMatch[1]
    if (dataValue.length > 30 && (dataValue.includes('@') || dataValue.match(/^[a-zA-Z0-9]{20,}$/))) {
      embeddedInfo.push({
        type: 'Data Attribute',
        data: dataValue.substring(0, 50) + (dataValue.length > 50 ? '...' : ''),
        location: 'HTML data attribute',
        risk: 'Orta - Hassas veriler data attribute\'larda saklanmış',
        howFound: 'HTML data attribute\'larında uzun veya özel formatlı veriler bulundu',
      })
    }
  }

  return embeddedInfo.slice(0, 20) // Maksimum 20 sonuç
}

function findVulnerabilities(
  html: string,
  headers: Record<string, string>,
  embeddedInfo: EmbeddedInfo[],
  frameworks: string[],
  technologies: string[]
): Vulnerability[] {
  const vulnerabilities: Vulnerability[] = []

  // 1. API Key ifşası
  const apiKeyInfo = embeddedInfo.find(info => info.type === 'API Key')
  if (apiKeyInfo) {
    vulnerabilities.push({
      type: 'API Key İfşası',
      severity: 'high',
      description: 'API key\'ler HTML kaynak kodunda açıkça görülebiliyor',
      location: 'HTML kaynak kodu',
      howFound: 'HTML içeriğinde API key pattern\'leri arandı ve bulundu',
      howToFix: 'API key\'leri environment variable\'lara taşıyın. Backend\'de saklayın ve frontend\'e expose etmeyin. API key\'leri sadece server-side kodda kullanın.',
      example: apiKeyInfo.data,
    })
  }

  // 2. Güvenlik header'ları eksik
  if (!headers['x-content-type-options']) {
    vulnerabilities.push({
      type: 'X-Content-Type-Options Header Eksik',
      severity: 'medium',
      description: 'X-Content-Type-Options header\'ı yok, MIME type sniffing saldırılarına açık',
      location: 'HTTP Headers',
      howFound: 'HTTP response header\'ları kontrol edildi',
      howToFix: 'X-Content-Type-Options: nosniff header\'ını ekleyin. Bu, tarayıcının MIME type\'ı tahmin etmesini engeller.',
    })
  }

  if (!headers['x-frame-options']) {
    vulnerabilities.push({
      type: 'X-Frame-Options Header Eksik',
      severity: 'medium',
      description: 'X-Frame-Options header\'ı yok, clickjacking saldırılarına açık',
      location: 'HTTP Headers',
      howFound: 'HTTP response header\'ları kontrol edildi',
      howToFix: 'X-Frame-Options: DENY veya X-Frame-Options: SAMEORIGIN header\'ını ekleyin.',
    })
  }

  if (!headers['x-xss-protection']) {
    vulnerabilities.push({
      type: 'X-XSS-Protection Header Eksik',
      severity: 'low',
      description: 'X-XSS-Protection header\'ı yok (eski tarayıcılar için)',
      location: 'HTTP Headers',
      howFound: 'HTTP response header\'ları kontrol edildi',
      howToFix: 'X-XSS-Protection: 1; mode=block header\'ını ekleyin (eski tarayıcılar için). Modern tarayıcılar için Content-Security-Policy kullanın.',
    })
  }

  if (!headers['content-security-policy']) {
    vulnerabilities.push({
      type: 'Content-Security-Policy Eksik',
      severity: 'high',
      description: 'Content-Security-Policy header\'ı yok, XSS saldırılarına açık',
      location: 'HTTP Headers',
      howFound: 'HTTP response header\'ları kontrol edildi',
      howToFix: 'Content-Security-Policy header\'ını ekleyin. Örnek: Content-Security-Policy: default-src \'self\'; script-src \'self\' \'unsafe-inline\';',
    })
  }

  // 3. jQuery eski versiyonları (XSS açıkları)
  if (html.includes('jquery') && (html.includes('jquery-1.') || html.includes('jquery-2.'))) {
    vulnerabilities.push({
      type: 'Eski jQuery Versiyonu',
      severity: 'high',
      description: 'Eski jQuery versiyonu kullanılıyor, bilinen XSS açıkları var',
      location: 'JavaScript kütüphaneleri',
      howFound: 'HTML içeriğinde jQuery versiyonu kontrol edildi',
      howToFix: 'jQuery\'yi en son versiyona güncelleyin (3.6.0+). Alternatif olarak modern bir framework kullanın.',
    })
  }

  // 4. Hardcoded credentials
  const hardcodedCreds = embeddedInfo.find(info => info.type.includes('Password') || info.type.includes('Secret'))
  if (hardcodedCreds) {
    vulnerabilities.push({
      type: 'Hardcoded Credentials',
      severity: 'critical',
      description: 'Şifre veya secret key\'ler kodda hardcoded olarak bulunuyor',
      location: 'JavaScript kodu',
      howFound: 'JavaScript kodunda password/secret pattern\'leri arandı',
      howToFix: 'Tüm credentials\'ları environment variable\'lara taşıyın. .env dosyası kullanın ve .gitignore\'a ekleyin. Production\'da secure vault kullanın.',
    })
  }

  // 5. Email ifşası
  const emailInfo = embeddedInfo.find(info => info.type === 'Email Adresi')
  if (emailInfo) {
    vulnerabilities.push({
      type: 'Email Adresi İfşası',
      severity: 'low',
      description: 'Email adresleri HTML\'de açıkça görülebiliyor, spam ve phishing için kullanılabilir',
      location: 'HTML içeriği',
      howFound: 'HTML içeriğinde email pattern\'i ile bulundu',
      howToFix: 'Email adreslerini JavaScript ile encode edin veya contact form kullanın. Email\'leri görsel olarak gösterin ama HTML\'de saklamayın.',
    })
  }

  // 6. IP adresi ifşası
  const ipInfo = embeddedInfo.find(info => info.type === 'IP Adresi')
  if (ipInfo) {
    vulnerabilities.push({
      type: 'IP Adresi İfşası',
      severity: 'medium',
      description: 'Sunucu IP adresi ifşa edilmiş, DDoS saldırılarına hedef olabilir',
      location: 'HTML içeriği',
      howFound: 'HTML içeriğinde IP adresi pattern\'i ile bulundu',
      howToFix: 'IP adreslerini HTML\'den kaldırın. CDN (Cloudflare) kullanarak gerçek IP\'yi gizleyin.',
    })
  }

  // 7. Debug mode açık (Angular, React vb.)
  if (html.includes('ng.probe') || html.includes('__REACT_DEVTOOLS__')) {
    vulnerabilities.push({
      type: 'Debug Mode Açık',
      severity: 'medium',
      description: 'Production\'da debug mode açık, hassas bilgiler ifşa edilebilir',
      location: 'Framework yapılandırması',
      howFound: 'HTML içeriğinde debug mode indicator\'ları arandı',
      howToFix: 'Production build\'de debug mode\'u kapatın. Angular için: enableProdMode(), React için: NODE_ENV=production',
    })
  }

  // 8. Source map ifşası
  if (html.includes('.map') || html.match(/sourceMappingURL/gi)) {
    vulnerabilities.push({
      type: 'Source Map İfşası',
      severity: 'low',
      description: 'Source map dosyaları erişilebilir, kaynak kod yapısı ifşa edilmiş',
      location: 'JavaScript dosyaları',
      howFound: 'HTML ve JavaScript içeriğinde source map referansları arandı',
      howToFix: 'Production\'da source map\'leri kaldırın veya sadece authenticated kullanıcılara erişim verin.',
    })
  }

  return vulnerabilities
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting kontrolü
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    if (!checkRateLimit(`analyze:${ip}`, 10, 60000)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { url } = body

    if (!url) {
      return NextResponse.json(
        { error: 'URL gerekli' },
        { status: 400 }
      )
    }

    // URL validation
    const urlCheck = validateUrl(url)
    if (!urlCheck.isValid) {
      return NextResponse.json(
        { error: urlCheck.error || 'Invalid URL' },
        { status: 400 }
      )
    }

    const siteInfo = await analyzeSite(urlCheck.sanitized || url)

    return NextResponse.json(siteInfo)
  } catch (error) {
    console.error('Analyze error:', error)
    return NextResponse.json(
      { error: 'Site analizi sırasında bir hata oluştu' },
      { status: 500 }
    )
  }
}
