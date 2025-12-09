'use client'

import AdBanner from './AdBanner'

interface AdInlineProps {
  className?: string
}

export default function AdInline({ className = '' }: AdInlineProps) {
  return (
    <div className={`w-full my-6 flex justify-center ${className}`}>
      <AdBanner 
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE}
        format="horizontal"
        className="w-full max-w-728"
        style={{ display: 'block', minHeight: '90px' }}
      />
    </div>
  )
}

