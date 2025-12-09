'use client'

import AdBanner from './AdBanner'

interface AdSidebarProps {
  className?: string
}

export default function AdSidebar({ className = '' }: AdSidebarProps) {
  return (
    <div className={`w-full ${className}`}>
      <AdBanner 
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR}
        format="vertical"
        className="w-full"
        style={{ display: 'block', minHeight: '250px' }}
      />
    </div>
  )
}

