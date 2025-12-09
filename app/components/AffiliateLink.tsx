'use client'

interface AffiliateLinkProps {
  href: string
  children: React.ReactNode
  className?: string
  trackId?: string
}

export default function AffiliateLink({ 
  href, 
  children, 
  className = '',
  trackId 
}: AffiliateLinkProps) {
  const handleClick = () => {
    // Affiliate link tıklama takibi
    if (trackId) {
      // Analytics'e gönder (örnek: Google Analytics)
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'affiliate_click', {
          'affiliate_id': trackId,
          'link_url': href
        })
      }
      
      // Kendi tracking sisteminize gönderebilirsiniz
      fetch('/api/track-affiliate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId, href }),
      }).catch(console.error)
    }
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={className}
    >
      {children}
    </a>
  )
}

