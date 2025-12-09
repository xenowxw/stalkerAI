import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get('type') || 'banner'
  const theme = searchParams.get('theme') || 'dark'
  
  // Site URL'ini dinamik olarak al
  const origin = request.headers.get('origin') || request.nextUrl.origin
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || origin
  
  // Hostname'i güvenli şekilde al
  let hostname = 'stalkerai.com'
  try {
    hostname = new URL(siteUrl).hostname
  } catch {
    // Geçersiz URL durumunda varsayılan hostname kullan
  }

  // Başka sitelerde gösterilebilecek embed reklam HTML'i
  const embedHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: ${theme === 'dark' ? '#1e1e2e' : '#ffffff'};
          color: ${theme === 'dark' ? '#ffffff' : '#000000'};
        }
        .stalker-ad {
          display: block;
          padding: 20px;
          border-radius: 12px;
          background: ${theme === 'dark' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
          color: white;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .stalker-ad:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(0,0,0,0.2);
        }
        .stalker-ad-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 8px;
        }
        .stalker-ad-desc {
          font-size: 14px;
          opacity: 0.9;
          margin-bottom: 12px;
        }
        .stalker-ad-link {
          font-size: 12px;
          opacity: 0.8;
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <a href="${siteUrl}" target="_blank" class="stalker-ad" onclick="window.open(this.href, '_blank'); return false;">
        <div class="stalker-ad-title">🔍 Stalker AI</div>
        <div class="stalker-ad-desc">İnternetin derinliklerinde kapsamlı arama yapın</div>
        <div class="stalker-ad-link">${hostname} →</div>
      </a>
      <script>
        // İstatistik takibi için
        fetch('${siteUrl}/api/track-embed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: '${type}', theme: '${theme}', referer: document.referrer })
        }).catch(() => {});
      </script>
    </body>
    </html>
  `

  return new NextResponse(embedHtml, {
    headers: {
      'Content-Type': 'text/html',
      'X-Frame-Options': 'ALLOWALL',
    },
  })
}

