'use client'

import { useState } from 'react'
import Link from 'next/link'
import AdInline from '../components/AdInline'

interface AttackResult {
  attackType: string
  target: string
  status: 'success' | 'failed' | 'blocked'
  severity: 'low' | 'medium' | 'high' | 'critical'
  payload: string
  response?: string
  dataExtracted?: string
  securityLayer?: string
  bypassed?: boolean
  vulnerability?: string
  howToFix?: string
  timestamp: string
}

interface PenetrationStats {
  totalAttacks: number
  successful: number
  failed: number
  blocked: number
  criticalFound: number
  dataExtracted: string[]
  securityLayers: {
    layer: string
    status: 'passed' | 'blocked'
    attacks: number
  }[]
}

interface PenetrationReport {
  url: string
  framework?: string
  frameworkVersion?: string
  attacks: AttackResult[]
  stats: PenetrationStats
  vulnerabilities: string[]
  recommendations: string[]
}

export default function PenetrationPage() {
  const [siteUrl, setSiteUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [report, setReport] = useState<PenetrationReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handlePenetration = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!siteUrl.trim()) {
      alert('Lütfen bir site URL\'i giriniz')
      return
    }

    setIsLoading(true)
    setError(null)
    setReport(null)
    
    try {
      console.log('Penetration test başlatılıyor:', siteUrl.trim())
      
      const response = await fetch('/api/penetration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: siteUrl.trim(),
        }),
      })

      console.log('Response status:', response.status, response.ok)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Penetration test başarısız oldu' }))
        console.error('API Error:', errorData)
        throw new Error(errorData.error || 'Penetration test başarısız oldu')
      }

      // Normal JSON response
      const data = await response.json()
      console.log('Response data received:', data)
      
      if (!data || !data.attacks) {
        throw new Error('Geçersiz response formatı')
      }
      
      setReport(data)
      setIsLoading(false)
    } catch (err: any) {
      console.error('Penetration test error:', err)
      setError(err?.message || 'Penetration test sırasında bir hata oluştu. Lütfen tekrar deneyin.')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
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
            🔓 Penetration Testing
          </h1>
          <p className="text-gray-300">
            Aktif güvenlik testi - Tüm güvenlik katmanlarını test edin
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 mb-6">
          <form onSubmit={handlePenetration} className="space-y-4">
            <div>
              <label htmlFor="siteUrl" className="block text-sm font-medium text-gray-300 mb-2">
                Hedef Site URL
              </label>
              <input
                id="siteUrl"
                type="url"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                placeholder="https://example.com"
                disabled={isLoading}
              />
              <p className="mt-2 text-xs text-red-300">
                ⚠️ Bu araç sadece kendi sitenizde veya test için izin verdiğiniz sitelerde kullanılmalıdır.
              </p>
            </div>

            {isLoading && (
              <div className="mb-4">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-300">
                  <svg className="animate-spin h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Saldırılar gerçekleştiriliyor...</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 bg-gradient-to-r from-red-600 to-orange-600 text-white font-semibold rounded-lg hover:from-red-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saldırılar gerçekleştiriliyor...
                </span>
              ) : (
                '🔓 Penetration Test Başlat'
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

        {report && (
          <div className="space-y-6">
            {/* Framework Bilgisi */}
            {report.framework && (
              <div className="bg-purple-500/20 backdrop-blur-lg rounded-lg p-6 border border-purple-500/50">
                <h3 className="text-xl font-bold text-purple-300 mb-2">🔍 Tespit Edilen Framework</h3>
                <div className="flex items-center gap-4">
                  <span className="text-white text-lg font-semibold">{report.framework}</span>
                  {report.frameworkVersion && (
                    <span className="text-gray-300 text-sm">v{report.frameworkVersion}</span>
                  )}
                </div>
                <p className="text-gray-300 text-sm mt-2">
                  Framework'e özel güvenlik açıkları taranıyor ve saldırılar gerçekleştiriliyor...
                </p>
              </div>
            )}

            {/* İstatistikler */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
                <div className="text-3xl font-bold text-white mb-2">{report.stats.totalAttacks}</div>
                <div className="text-gray-300 text-sm">Toplam Saldırı</div>
              </div>
              <div className="bg-red-500/20 backdrop-blur-lg rounded-lg p-6 border border-red-500/50">
                <div className="text-3xl font-bold text-red-300 mb-2">{report.stats.successful}</div>
                <div className="text-gray-300 text-sm">Başarılı Saldırı</div>
              </div>
              <div className="bg-green-500/20 backdrop-blur-lg rounded-lg p-6 border border-green-500/50">
                <div className="text-3xl font-bold text-green-300 mb-2">{report.stats.blocked}</div>
                <div className="text-gray-300 text-sm">Engellenen</div>
              </div>
              <div className="bg-orange-500/20 backdrop-blur-lg rounded-lg p-6 border border-orange-500/50">
                <div className="text-3xl font-bold text-orange-300 mb-2">{report.stats.criticalFound}</div>
                <div className="text-gray-300 text-sm">Kritik Açık</div>
              </div>
            </div>

            {/* Güvenlik Katmanları */}
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
              <h3 className="text-2xl font-bold text-white mb-4">🛡️ Güvenlik Katmanları</h3>
              <div className="space-y-3">
                {report.stats.securityLayers.map((layer: { layer: string; status: 'passed' | 'blocked'; attacks: number }, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                    <span className="text-white font-medium">{layer.layer}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-gray-400 text-sm">{layer.attacks} saldırı</span>
                      <span className={`px-3 py-1 rounded text-sm font-semibold ${
                        layer.status === 'blocked' 
                          ? 'bg-green-500/30 text-green-300' 
                          : 'bg-red-500/30 text-red-300'
                      }`}>
                        {layer.status === 'blocked' ? '✅ BLOKED' : '❌ GEÇİLDİ'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Çıkarılan Veriler - Detaylı Rapor */}
            <div className="bg-red-500/20 backdrop-blur-lg rounded-lg p-6 border border-red-500/50">
              <h3 className="text-2xl font-bold text-red-300 mb-4">📊 Çıkarılan Veriler - Detaylı Rapor</h3>
              
              {report.stats.dataExtracted.length > 0 ? (
                <div className="space-y-4">
                  {report.stats.dataExtracted.map((data: string, index: number) => (
                    <div key={index} className="bg-black/30 p-4 rounded-lg border border-red-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-red-300 font-semibold">Veri #{index + 1}</span>
                        <span className="text-xs text-gray-400">Saldırıdan çıkarıldı</span>
                      </div>
                      <code className="text-yellow-300 text-sm break-all whitespace-pre-wrap block bg-black/50 p-3 rounded">
                        {data}
                      </code>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400">Henüz veri çıkarılmadı</p>
                </div>
              )}

              {/* Tüm saldırılardan çıkarılan veriler */}
              <div className="mt-6">
                <h4 className="text-xl font-bold text-white mb-4">🔍 Saldırı Bazında Çıkarılan Veriler</h4>
                <div className="space-y-4">
                  {report.attacks
                    .filter(attack => attack.dataExtracted)
                    .map((attack, index) => (
                      <div key={index} className="bg-black/40 p-4 rounded-lg border border-yellow-500/30">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h5 className="text-white font-semibold">{attack.attackType}</h5>
                            <p className="text-gray-400 text-sm mt-1">Hedef: {attack.target}</p>
                            <p className="text-gray-500 text-xs mt-1">{attack.timestamp}</p>
                          </div>
                          <span className={`text-xs font-bold px-3 py-1 rounded ${
                            attack.status === 'success' 
                              ? 'bg-green-500 text-white' 
                              : 'bg-gray-500 text-white'
                          }`}>
                            {attack.status === 'success' ? '✅ VERİ ÇIKARILDI' : '❌ VERİ YOK'}
                          </span>
                        </div>
                        
                        <div className="space-y-2">
                          <div>
                            <span className="text-gray-400 text-sm">Kullanılan Payload:</span>
                            <code className="block mt-1 text-yellow-300 bg-black/50 px-2 py-1 rounded text-xs break-all">
                              {attack.payload}
                            </code>
                          </div>
                          
                          {attack.dataExtracted && (
                            <div>
                              <span className="text-red-300 font-semibold text-sm">Çıkarılan Veri:</span>
                              <div className="mt-2 bg-red-900/20 border border-red-500/50 rounded p-3">
                                <code className="text-yellow-200 text-sm break-all whitespace-pre-wrap block max-h-96 overflow-y-auto">
                                  {attack.dataExtracted}
                                </code>
                              </div>
                            </div>
                          )}
                          
                          {attack.response && (
                            <div>
                              <span className="text-gray-400 text-sm">Sunucu Yanıtı:</span>
                              <div className="mt-1 bg-black/50 border border-gray-500/30 rounded p-3 max-h-64 overflow-y-auto">
                                <code className="text-gray-300 text-xs break-all whitespace-pre-wrap block">
                                  {attack.response}
                                </code>
                              </div>
                            </div>
                          )}
                          
                          {attack.securityLayer && (
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-gray-400 text-sm">Güvenlik Katmanı:</span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                attack.bypassed 
                                  ? 'bg-red-500/30 text-red-300' 
                                  : 'bg-green-500/30 text-green-300'
                              }`}>
                                {attack.securityLayer} {attack.bypassed ? '(GEÇİLDİ)' : '(ENGELLENDİ)'}
                              </span>
                            </div>
                          )}
                          
                          {attack.vulnerability && (
                            <div className="bg-orange-500/10 border border-orange-500/30 rounded p-3 mt-3">
                              <span className="text-orange-300 font-semibold text-sm">🔓 Hangi Açıktan Geçildi:</span>
                              <p className="text-white mt-1 text-xs">{attack.vulnerability}</p>
                            </div>
                          )}
                          
                          {attack.howToFix && (
                            <div className="bg-green-500/10 border border-green-500/30 rounded p-3 mt-2">
                              <span className="text-green-300 font-semibold text-sm">🔧 Nasıl Kapatılır:</span>
                              <p className="text-white mt-1 text-xs whitespace-pre-wrap">{attack.howToFix}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  
                  {report.attacks.filter(attack => attack.dataExtracted).length === 0 && (
                    <div className="text-center py-8 bg-black/20 rounded-lg">
                      <p className="text-gray-400">Hiçbir saldırıdan veri çıkarılamadı</p>
                      <p className="text-gray-500 text-sm mt-2">Tüm saldırılar engellendi veya başarısız oldu</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Saldırı Detayları */}
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
              <h3 className="text-2xl font-bold text-white mb-4">⚔️ Saldırı Detayları</h3>
              <div className="space-y-4">
                {report.attacks.map((attack, index) => (
                  <div key={index} className={`rounded-lg p-4 border-2 ${
                    attack.status === 'success'
                      ? attack.severity === 'critical'
                        ? 'bg-red-500/20 border-red-500/50'
                        : attack.severity === 'high'
                        ? 'bg-orange-500/20 border-orange-500/50'
                        : 'bg-yellow-500/20 border-yellow-500/50'
                      : attack.status === 'blocked'
                      ? 'bg-green-500/20 border-green-500/50'
                      : 'bg-gray-500/20 border-gray-500/50'
                  }`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-semibold text-white">{attack.attackType}</h4>
                        <p className="text-gray-400 text-sm mt-1">Hedef: {attack.target}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`text-xs font-bold px-3 py-1 rounded ${
                          attack.status === 'success'
                            ? 'bg-red-500 text-white'
                            : attack.status === 'blocked'
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-500 text-white'
                        }`}>
                          {attack.status === 'success' ? '✅ BAŞARILI' : attack.status === 'blocked' ? '🛡️ ENGELLENDİ' : '❌ BAŞARISIZ'}
                        </span>
                        <span className={`text-xs font-bold px-3 py-1 rounded ${
                          attack.severity === 'critical' 
                            ? 'bg-red-600 text-white'
                            : attack.severity === 'high'
                            ? 'bg-orange-500 text-white'
                            : attack.severity === 'medium'
                            ? 'bg-yellow-500 text-black'
                            : 'bg-blue-500 text-white'
                        }`}>
                          {attack.severity.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-400">Payload:</span>
                        <code className="ml-2 text-yellow-300 bg-black/30 px-2 py-1 rounded text-xs break-all">
                          {attack.payload}
                        </code>
                      </div>
                      
                      {attack.securityLayer && (
                        <div>
                          <span className="text-gray-400">Güvenlik Katmanı:</span>
                          <span className={`ml-2 px-2 py-1 rounded text-xs ${
                            attack.bypassed 
                              ? 'bg-red-500/30 text-red-300' 
                              : 'bg-green-500/30 text-green-300'
                          }`}>
                            {attack.securityLayer} {attack.bypassed ? '(GEÇİLDİ)' : '(ENGELLENDİ)'}
                          </span>
                        </div>
                      )}
                      
                      {attack.vulnerability && (
                        <div className="bg-orange-500/10 border border-orange-500/30 rounded p-3 mt-2">
                          <span className="text-orange-300 font-semibold">🔓 Hangi Açıktan Geçildi:</span>
                          <p className="text-white mt-2 text-sm">{attack.vulnerability}</p>
                        </div>
                      )}
                      
                      {attack.howToFix && (
                        <div className="bg-green-500/10 border border-green-500/30 rounded p-3 mt-2">
                          <span className="text-green-300 font-semibold">🔧 Nasıl Kapatılır:</span>
                          <p className="text-white mt-2 text-sm whitespace-pre-wrap">{attack.howToFix}</p>
                        </div>
                      )}
                      
                      {attack.dataExtracted && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded p-3 mt-2">
                          <span className="text-red-300 font-semibold">📊 Çıkarılan Veri:</span>
                          <div className="mt-2 bg-black/50 border border-red-500/30 rounded p-3 max-h-96 overflow-y-auto">
                            <code className="text-yellow-300 text-sm break-all whitespace-pre-wrap block">
                              {attack.dataExtracted}
                            </code>
                          </div>
                        </div>
                      )}
                      
                      {attack.response && (
                        <div>
                          <span className="text-gray-400">Sunucu Yanıtı (Tam):</span>
                          <div className="mt-2 bg-black/50 border border-gray-500/30 rounded p-3 max-h-64 overflow-y-auto">
                            <code className="text-gray-300 text-xs break-all whitespace-pre-wrap block">
                              {attack.response}
                            </code>
                          </div>
                        </div>
                      )}
                      
                      <div className="text-gray-400 text-xs mt-2">
                        {attack.timestamp}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Öneriler */}
            {report.recommendations.length > 0 && (
              <div className="bg-blue-500/20 backdrop-blur-lg rounded-lg p-6 border border-blue-500/50">
                <h3 className="text-2xl font-bold text-blue-300 mb-4">💡 Öneriler</h3>
                <ul className="space-y-2">
                  {report.recommendations.map((rec, index) => (
                    <li key={index} className="text-white flex items-start gap-2">
                      <span className="text-blue-300">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <AdInline />
      </div>
    </div>
  )
}

