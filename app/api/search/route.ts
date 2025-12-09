import { NextRequest, NextResponse } from 'next/server'
import { validateAndSanitizeInput, validateUrl, checkRateLimit } from '@/lib/security'

interface SearchResult {
  title: string
  url: string
  snippet: string
  source?: string
}

async function searchWithTavily(firstName: string, lastName: string, siteUrl?: string): Promise<SearchResult[]> {
  const fullName = `${firstName} ${lastName}`
  
  // Tavily Search API kullanarak web araması yapıyoruz (ücretsiz tier: 1000 istek/ay)
  const tavilyApiKey = process.env.TAVILY_API_KEY || ''
  
  // Varsayılan stalking site URL'i (environment variable'dan alınabilir)
  const defaultStalkingSite = process.env.DEFAULT_STALKING_SITE || ''
  
  // Eğer site URL verilmemişse ama varsayılan stalking site varsa, onu kullan
  const targetSiteUrl = siteUrl || defaultStalkingSite
  
  if (!tavilyApiKey) {
    // Eğer API key yoksa, demo amaçlı mock sonuçlar döndürüyoruz
    console.log('Tavily API key bulunamadı, demo modunda çalışılıyor')
    return generateMockResults(firstName, lastName)
  }

  try {
    const allResults: SearchResult[] = []

    // Eğer site URL verilmişse veya varsayılan stalking site varsa, sadece o sitede arama yap
    if (targetSiteUrl) {
      try {
        // Site URL'ini normalize et
        let normalizedUrl = targetSiteUrl.trim()
        if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
          normalizedUrl = 'https://' + normalizedUrl
        }

        const siteDomain = new URL(normalizedUrl).hostname.replace('www.', '')
        
        // Site-specific arama için query'ye site: ekle
        const siteQuery = `"${fullName}" site:${siteDomain}`

        const response = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            api_key: tavilyApiKey,
            query: siteQuery, // Tam isimle ve belirli sitede arama
            search_depth: 'advanced', // Derinlemesine arama - PDF içeriklerini de tarar
            max_results: 100, // Maksimum sonuç
            include_answer: false,
            include_raw_content: true, // PDF ve belge içeriklerini dahil et
            include_images: false,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          const parsedResults = parseTavilyResponse(data)
          
          // Sonuçları site domain'ine göre filtrele (ekstra güvenlik)
          const filteredResults = parsedResults.filter(result => {
            try {
              const resultDomain = new URL(result.url).hostname.replace('www.', '')
              return resultDomain === siteDomain || resultDomain.includes(siteDomain) || siteDomain.includes(resultDomain)
            } catch {
              return true // URL parse edilemezse dahil et
            }
          })
          
          allResults.push(...filteredResults)
        }
      } catch (siteError) {
        console.error('Site-specific search error:', siteError)
        // Site araması başarısız olursa genel aramaya devam et
      }
    }

    // Eğer site URL yoksa veya site araması sonuç vermediyse, genel arama yap
    if (allResults.length === 0 || !targetSiteUrl) {
      // Sadece tam isimle arama yap - ismi bölme
      const response = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: tavilyApiKey,
          query: `"${fullName}"`, // Tam isimle arama - tırnak içinde
          search_depth: 'advanced', // Derinlemesine arama - PDF içeriklerini de tarar
          max_results: 100, // Maksimum 100 sonuç
          include_answer: false,
          include_raw_content: true, // PDF ve belge içeriklerini dahil et
          include_images: false,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`Tavily API error:`, errorText)
        throw new Error('Arama başarısız oldu')
      }

      const data = await response.json()
      const parsedResults = parseTavilyResponse(data)
      
      // Eğer site URL varsa, sadece o siteye ait sonuçları filtrele
      if (targetSiteUrl) {
        try {
          const siteDomain = new URL(targetSiteUrl.startsWith('http') ? targetSiteUrl : `https://${targetSiteUrl}`).hostname.replace('www.', '')
          const filteredResults = parsedResults.filter(result => {
            try {
              const resultDomain = new URL(result.url).hostname.replace('www.', '')
              return resultDomain === siteDomain || resultDomain.includes(siteDomain) || siteDomain.includes(resultDomain)
            } catch {
              return false
            }
          })
          allResults.push(...filteredResults)
        } catch {
          allResults.push(...parsedResults)
        }
      } else {
        allResults.push(...parsedResults)
      }
    }

    // Tekrarları kaldır ve maksimum 100 sonuç döndür
    const uniqueResults = removeDuplicates(allResults)
    return uniqueResults.slice(0, 100)
  } catch (error) {
    console.error('Tavily API error:', error)
    // Hata durumunda mock sonuçlar döndür
    return generateMockResults(firstName, lastName)
  }
}

function parseTavilyResponse(data: any): SearchResult[] {
  // Tavily API yanıtını parse et
  const results: SearchResult[] = []
  
  if (data.results && Array.isArray(data.results)) {
    return data.results.map((item: any) => {
      // PDF veya belge olup olmadığını kontrol et
      const isPdf = item.url?.toLowerCase().endsWith('.pdf') || item.url?.includes('.pdf')
      const isDocument = item.url?.match(/\.(pdf|doc|docx|xls|xlsx|ppt|pptx)$/i)
      
      // İçerik varsa kullan, yoksa snippet kullan
      let snippet = item.content || item.snippet || item.raw_content || ''
      
      // PDF içeriğinden önemli kısımları çıkar (isim geçen yerler)
      if (isPdf && item.raw_content) {
        // Raw content'ten ilk 500 karakteri al
        snippet = item.raw_content.substring(0, 500) + (item.raw_content.length > 500 ? '...' : '')
      }
      
      // Başlık oluştur
      let title = item.title || 'Belge'
      if (isPdf) {
        title = `📄 ${title} (PDF Belgesi)`
      } else if (isDocument) {
        title = `📋 ${title} (Belge)`
      }
      
      return {
        title: title,
        url: item.url || '#',
        snippet: snippet,
        source: extractDomain(item.url) || (isPdf ? 'PDF Belgesi' : 'Web'),
      }
    }).filter((item: SearchResult) => item.url !== '#')
  }

  return results
}

function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    const hostname = urlObj.hostname.replace('www.', '')
    
    // Bilinen platformları tanımla
    if (hostname.includes('linkedin.com')) return 'LinkedIn'
    if (hostname.includes('twitter.com') || hostname.includes('x.com')) return 'Twitter/X'
    if (hostname.includes('github.com')) return 'GitHub'
    if (hostname.includes('facebook.com')) return 'Facebook'
    if (hostname.includes('instagram.com')) return 'Instagram'
    if (hostname.includes('medium.com')) return 'Medium'
    if (hostname.includes('reddit.com')) return 'Reddit'
    if (hostname.includes('youtube.com')) return 'YouTube'
    if (hostname.includes('wikipedia.org')) return 'Wikipedia'
    if (hostname.includes('scholar.google.com')) return 'Google Scholar'
    
    return hostname
  } catch {
    return 'Web'
  }
}

function removeDuplicates(results: SearchResult[]): SearchResult[] {
  const seen = new Set<string>()
  return results.filter(result => {
    const key = result.url.toLowerCase()
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}


function generateMockResults(firstName: string, lastName: string): SearchResult[] {
  // Demo amaçlı mock sonuçlar
  // Gerçek kullanımda bu kısım kaldırılmalı ve gerçek API kullanılmalı
  const mockResults: SearchResult[] = []
  const fullName = `${firstName} ${lastName}`
  
  const sources = [
    'LinkedIn',
    'Twitter/X',
    'Facebook',
    'Instagram',
    'GitHub',
    'Medium',
    'Reddit',
    'Quora',
    'Wikipedia',
    'Google Scholar',
    'ResearchGate',
    'Academia.edu',
    'Behance',
    'Dribbble',
    'Portfolio Website',
    'Blog',
    'News Article',
    'Forum Post',
    'YouTube',
    'TikTok',
  ]

  for (let i = 0; i < Math.min(100, sources.length * 5); i++) {
    const sourceIndex = i % sources.length
    mockResults.push({
      title: `${fullName} - ${sources[sourceIndex]} Profili`,
      url: `https://example.com/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${i}`,
      snippet: `${fullName} hakkında ${sources[sourceIndex]} platformunda bulunan bilgiler ve içerikler. Bu kişi hakkında daha fazla bilgi için kaynağı ziyaret edin.`,
      source: sources[sourceIndex],
    })
  }

  return mockResults
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting kontrolü
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    if (!checkRateLimit(`search:${ip}`, 20, 60000)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { firstName, lastName, siteUrl } = body

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: 'İsim ve soyisim gerekli' },
        { status: 400 }
      )
    }

    // Input validation ve sanitization
    const firstNameCheck = validateAndSanitizeInput(firstName)
    if (!firstNameCheck.isValid) {
      return NextResponse.json(
        { error: firstNameCheck.error || 'Invalid first name' },
        { status: 400 }
      )
    }

    const lastNameCheck = validateAndSanitizeInput(lastName)
    if (!lastNameCheck.isValid) {
      return NextResponse.json(
        { error: lastNameCheck.error || 'Invalid last name' },
        { status: 400 }
      )
    }

    // Site URL validation (eğer varsa)
    let validatedSiteUrl: string | undefined
    if (siteUrl) {
      const urlCheck = validateUrl(siteUrl)
      if (!urlCheck.isValid) {
        return NextResponse.json(
          { error: urlCheck.error || 'Invalid site URL' },
          { status: 400 }
        )
      }
      validatedSiteUrl = urlCheck.sanitized
    }

    const results = await searchWithTavily(
      firstNameCheck.sanitized || firstName,
      lastNameCheck.sanitized || lastName,
      validatedSiteUrl
    )
    
    // Maksimum 100 sonuç döndür
    const limitedResults = results.slice(0, 100)

    return NextResponse.json({
      results: limitedResults,
      count: limitedResults.length,
      query: `${firstName} ${lastName}`,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Arama sırasında bir hata oluştu' },
      { status: 500 }
    )
  }
}

