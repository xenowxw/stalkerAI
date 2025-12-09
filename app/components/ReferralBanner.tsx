'use client'

import { useState } from 'react'

interface ReferralBannerProps {
  className?: string
}

export default function ReferralBanner({ className = '' }: ReferralBannerProps) {
  const [copied, setCopied] = useState(false)
  
  // Kullanıcının referral linkini oluştur
  const getReferralLink = () => {
    if (typeof window === 'undefined') return ''
    
    const url = new URL(window.location.origin)
    const referralId = localStorage.getItem('referral_id') || generateReferralId()
    localStorage.setItem('referral_id', referralId)
    url.searchParams.set('ref', referralId)
    return url.toString()
  }

  const generateReferralId = () => {
    return 'ref_' + Math.random().toString(36).substring(2, 11)
  }

  const handleCopy = async () => {
    const link = getReferralLink()
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  return (
    <div className={`bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h3 className="text-white font-semibold mb-1">💰 Referans Linkinizi Paylaşın</h3>
          <p className="text-gray-300 text-sm">
            Linkinizi paylaşın, her kayıt için komisyon kazanın!
          </p>
        </div>
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <input
            type="text"
            value={getReferralLink()}
            readOnly
            className="flex-1 px-4 py-2 bg-black/30 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-semibold whitespace-nowrap"
          >
            {copied ? '✓ Kopyalandı' : 'Kopyala'}
          </button>
        </div>
      </div>
    </div>
  )
}

