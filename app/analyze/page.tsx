'use client'

import { useState } from 'react'
import Link from 'next/link'
import AdInline from '../components/AdInline'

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

export default function AnalyzePage() {
  const [siteUrl, setSiteUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [siteInfo, setSiteInfo] = useState<SiteInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!siteUrl.trim()) {
      alert('Lütfen bir site URL\'i giriniz')
      return
    }

    setIsLoading(true)
    setError(null)
    setSiteInfo(null)
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: siteUrl.trim(),
        }),
      })

      if (!response.ok) {
        throw new Error('Site analizi başarısız oldu')
      }

      const data = await response.json()
      setSiteInfo(data)
    } catch (err) {
      setError('Site analizi sırasında bir hata oluştu')
      console.error('Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto">
        <AdInline />
        <div className="mb-6">
          <Link 
            href="/" 
            className="inline-flex items-center text-purple-400 hover:text-purple-300 mb-4 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Ana Sayfaya Dön
          </Link>
          
          <h1 className="text-4xl font-bold text-white mb-2">
            Site Analiz Aracı
          </h1>
          <p className="text-gray-300">
            Bir sitenin kullandığı teknolojileri, framework'leri ve bilgileri bulun
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 mb-6">
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div>
              <label htmlFor="siteUrl" className="block text-sm font-medium text-gray-300 mb-2">
                Site URL
              </label>
              <input
                id="siteUrl"
                type="url"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="https://example.com"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analiz ediliyor...
                </span>
              ) : (
                'Analiz Et'
              )}
            </button>
          </form>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-6 text-red-200 mb-6">
            <p className="font-semibold mb-2">Hata</p>
            <p>{error}</p>
          </div>
        )}

        {siteInfo && (
          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4">Site Bilgileri</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-gray-400 text-sm">URL:</span>
                  <p className="text-white font-semibold">{siteInfo.url}</p>
                </div>
                {siteInfo.title && (
                  <div>
                    <span className="text-gray-400 text-sm">Başlık:</span>
                    <p className="text-white">{siteInfo.title}</p>
                  </div>
                )}
                {siteInfo.description && (
                  <div>
                    <span className="text-gray-400 text-sm">Açıklama:</span>
                    <p className="text-white">{siteInfo.description}</p>
                  </div>
                )}
              </div>
            </div>

            {siteInfo.frameworks && siteInfo.frameworks.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Framework'ler</h3>
                <div className="flex flex-wrap gap-2">
                  {siteInfo.frameworks.map((fw, index) => (
                    <span key={index} className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                      {fw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.technologies && siteInfo.technologies.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Teknolojiler</h3>
                <div className="flex flex-wrap gap-2">
                  {siteInfo.technologies.map((tech, index) => (
                    <span key={index} className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.cms && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">CMS</h3>
                <span className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm">
                  {siteInfo.cms}
                </span>
              </div>
            )}

            {siteInfo.javascriptLibraries && siteInfo.javascriptLibraries.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">JavaScript Kütüphaneleri</h3>
                <div className="flex flex-wrap gap-2">
                  {siteInfo.javascriptLibraries.map((lib, index) => (
                    <span key={index} className="bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full text-sm">
                      {lib}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.apis && siteInfo.apis.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">API'ler</h3>
                <div className="flex flex-wrap gap-2">
                  {siteInfo.apis.map((api, index) => (
                    <span key={index} className="bg-pink-500/20 text-pink-300 px-3 py-1 rounded-full text-sm">
                      {api}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.server && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Sunucu</h3>
                <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full text-sm">
                  {siteInfo.server}
                </span>
              </div>
            )}

            {siteInfo.metaTags && Object.keys(siteInfo.metaTags).length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Meta Etiketler</h3>
                <div className="space-y-2">
                  {Object.entries(siteInfo.metaTags).map(([key, value]) => (
                    <div key={key} className="flex gap-2">
                      <span className="text-gray-400 text-sm w-32">{key}:</span>
                      <span className="text-white text-sm">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.embeddedInfo && siteInfo.embeddedInfo.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  🔍 Gömülü Bilgiler
                  <span className="text-sm font-normal text-red-400">({siteInfo.embeddedInfo.length} bulundu)</span>
                </h3>
                <div className="space-y-4">
                  {siteInfo.embeddedInfo.map((info, index) => (
                    <div key={index} className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-lg font-semibold text-red-300">{info.type}</h4>
                        <span className={`text-xs px-2 py-1 rounded ${
                          info.risk.includes('Kritik') || info.risk.includes('Yüksek') 
                            ? 'bg-red-500/30 text-red-300' 
                            : info.risk.includes('Orta')
                            ? 'bg-yellow-500/30 text-yellow-300'
                            : 'bg-gray-500/30 text-gray-300'
                        }`}>
                          {info.risk.split(' - ')[0]}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-400">Veri:</span>
                          <code className="ml-2 text-yellow-300 bg-black/30 px-2 py-1 rounded">{info.data}</code>
                        </div>
                        <div>
                          <span className="text-gray-400">Konum:</span>
                          <span className="ml-2 text-white">{info.location}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Nasıl Bulundu:</span>
                          <span className="ml-2 text-white">{info.howFound}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Risk:</span>
                          <span className="ml-2 text-red-300">{info.risk}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.vulnerabilities && siteInfo.vulnerabilities.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  🛡️ Güvenlik Açıkları
                  <span className="text-sm font-normal text-red-400">({siteInfo.vulnerabilities.length} bulundu)</span>
                </h3>
                <div className="space-y-4">
                  {siteInfo.vulnerabilities.map((vuln, index) => (
                    <div key={index} className={`rounded-lg p-4 border-2 ${
                      vuln.severity === 'critical' 
                        ? 'bg-red-500/20 border-red-500/50'
                        : vuln.severity === 'high'
                        ? 'bg-orange-500/20 border-orange-500/50'
                        : vuln.severity === 'medium'
                        ? 'bg-yellow-500/20 border-yellow-500/50'
                        : 'bg-blue-500/20 border-blue-500/50'
                    }`}>
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="text-lg font-semibold text-white">{vuln.type}</h4>
                        <span className={`text-xs font-bold px-3 py-1 rounded ${
                          vuln.severity === 'critical' 
                            ? 'bg-red-500 text-white'
                            : vuln.severity === 'high'
                            ? 'bg-orange-500 text-white'
                            : vuln.severity === 'medium'
                            ? 'bg-yellow-500 text-black'
                            : 'bg-blue-500 text-white'
                        }`}>
                          {vuln.severity.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="text-gray-300 font-semibold">Açıklama:</span>
                          <p className="text-white mt-1">{vuln.description}</p>
                        </div>
                        
                        <div>
                          <span className="text-gray-300 font-semibold">Konum:</span>
                          <p className="text-white mt-1">{vuln.location}</p>
                        </div>
                        
                        <div>
                          <span className="text-gray-300 font-semibold">Nasıl Bulundu:</span>
                          <p className="text-white mt-1">{vuln.howFound}</p>
                        </div>
                        
                        {vuln.example && (
                          <div>
                            <span className="text-gray-300 font-semibold">Örnek:</span>
                            <code className="block mt-1 text-yellow-300 bg-black/30 px-2 py-1 rounded text-xs break-all">
                              {vuln.example}
                            </code>
                          </div>
                        )}
                        
                        <div className="bg-green-500/10 border border-green-500/30 rounded p-3 mt-3">
                          <span className="text-green-300 font-semibold">🔧 Nasıl Kapatılır:</span>
                          <p className="text-white mt-2 leading-relaxed">{vuln.howToFix}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {siteInfo.embeddedInfo && siteInfo.embeddedInfo.length === 0 && siteInfo.vulnerabilities && siteInfo.vulnerabilities.length === 0 && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-6 text-center">
                <p className="text-green-300 font-semibold text-lg">✅ Güvenlik açığı veya gömülü bilgi bulunamadı</p>
                <p className="text-gray-300 text-sm mt-2">Site genel olarak güvenli görünüyor</p>
              </div>
            )}
          </div>
        )}

        <AdInline />
      </div>
    </div>
  )
}

