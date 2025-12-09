'use client'

import { useState } from 'react'

interface EmbedCodeProps {
  className?: string
}

export default function EmbedCode({ className = '' }: EmbedCodeProps) {
  const [copied, setCopied] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [type, setType] = useState<'banner' | 'sidebar'>('banner')

  const embedUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/api/embed?type=${type}&theme=${theme}`
  
  const embedCode = `<iframe src="${embedUrl}" width="100%" height="150" frameborder="0" scrolling="no"></iframe>`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  return (
    <div className={`bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20 ${className}`}>
      <h3 className="text-xl font-bold text-white mb-4">📢 Reklamınızı Başka Sitelerde Gösterin</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Tema
          </label>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
            className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="dark">Koyu</option>
            <option value="light">Açık</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Tip
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'banner' | 'sidebar')}
            className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="banner">Banner</option>
            <option value="sidebar">Sidebar</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Embed Kodu
          </label>
          <div className="flex gap-2">
            <textarea
              value={embedCode}
              readOnly
              rows={3}
              className="flex-1 px-4 py-2 bg-black/30 border border-white/20 rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-semibold whitespace-nowrap"
            >
              {copied ? '✓' : 'Kopyala'}
            </button>
          </div>
        </div>

        <div className="bg-black/30 rounded-lg p-4">
          <p className="text-gray-300 text-sm mb-2">Önizleme:</p>
          <iframe
            src={embedUrl}
            className="w-full h-32 border border-white/20 rounded"
            title="Embed Preview"
          />
        </div>

        <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-300 text-sm">
            💡 Bu kodu başka sitelerde kullanarak kendi reklamınızı gösterin ve trafik kazanın!
          </p>
        </div>
      </div>
    </div>
  )
}

