'use client'

import { useEffect } from 'react'

interface AdBannerProps {
  slot?: string
  style?: React.CSSProperties
  format?: 'auto' | 'rectangle' | 'vertical' | 'horizontal'
  className?: string
}

export default function AdBanner({ 
  slot, 
  style = { display: 'block' },
  format = 'auto',
  className = ''
}: AdBannerProps) {
  useEffect(() => {
    try {
      // Google AdSense script yükleme
      if (typeof window !== 'undefined' && !(window as any).adsbygoogle) {
        const script = document.createElement('script')
        script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
        script.async = true
        script.crossOrigin = 'anonymous'
        document.head.appendChild(script)
      }

      // Reklamları başlat
      if ((window as any).adsbygoogle) {
        try {
          ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({})
        } catch (e) {
          console.error('AdSense error:', e)
        }
      }
    } catch (error) {
      console.error('Ad loading error:', error)
    }
  }, [])

  // Eğer AdSense client ID yoksa, placeholder göster
  if (!process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID) {
    return (
      <div className={`bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg p-8 text-center ${className}`}>
        <p className="text-gray-300 text-sm mb-2">Reklam Alanı</p>
        <p className="text-gray-400 text-xs">Google AdSense Client ID'yi .env dosyasına ekleyin</p>
        <p className="text-gray-500 text-xs mt-1">NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxx</p>
      </div>
    )
  }

  return (
    <ins
      className={`adsbygoogle ${className}`}
      style={style}
      data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive="true"
    />
  )
}

