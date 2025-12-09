import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { type, theme, referer } = await request.json()

    // Embed görüntüleme istatistiklerini kaydedin
    console.log('Embed view tracked:', { type, theme, referer, timestamp: new Date().toISOString() })

    // Gerçek uygulamada burada veritabanına kayıt yapılabilir
    // await db.embedViews.create({ type, theme, referer, timestamp: new Date() })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error tracking embed:', error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}

