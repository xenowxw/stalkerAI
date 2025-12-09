'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import AdInline from '../components/AdInline'
import AdSidebar from '../components/AdSidebar'

interface SearchResult {
  title: string
  url: string
  snippet: string
  source?: string
}

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const firstName = searchParams.get('firstName') || ''
  const lastName = searchParams.get('lastName') || ''
  const siteUrl = searchParams.get('siteUrl') || ''
  
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const performSearch = async () => {
      if (!firstName || !lastName) {
        setError('İsim ve soyisim gerekli')
        setIsLoading(false)
        return
      }

      try {
        const requestBody: any = { firstName, lastName }
        if (siteUrl) {
          requestBody.siteUrl = siteUrl
        }

        const response = await fetch('/api/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        })

        if (!response.ok) {
          throw new Error('Arama başarısız oldu')
        }

        const data = await response.json()
        setResults(data.results || [])
      } catch (err) {
        setError('Arama sırasında bir hata oluştu')
        console.error('Error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    performSearch()
  }, [firstName, lastName, siteUrl])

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
            Arama Sonuçları
          </h1>
          <p className="text-gray-300">
            <span className="font-semibold">{firstName} {lastName}</span> için bulunan sonuçlar
            {siteUrl && (
              <span className="block text-sm text-purple-400 mt-1">
                Site: {siteUrl}
              </span>
            )}
          </p>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <svg className="animate-spin h-12 w-12 text-purple-400 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-300 text-lg">İnternetin derinliklerinde aranıyor...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-6 text-red-200">
            <p className="font-semibold mb-2">Hata</p>
            <p>{error}</p>
          </div>
        )}

        {!isLoading && !error && (
          <>
            <div className="mb-4 text-gray-300">
              <span className="font-semibold text-purple-400">{results.length}</span> sonuç bulundu
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 space-y-4">
              {results.length === 0 ? (
                <div className="bg-white/10 backdrop-blur-lg rounded-lg p-8 text-center text-gray-300">
                  <p>Sonuç bulunamadı.</p>
                </div>
              ) : (
                results.map((result, index) => (
                  <div
                    key={index}
                    className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-all hover:shadow-xl"
                  >
                    <h3 className="text-xl font-semibold text-white mb-2">
                      <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-purple-400 transition-colors flex items-center gap-2"
                      >
                        {result.title}
                        {result.url.toLowerCase().endsWith('.pdf') && (
                          <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">PDF</span>
                        )}
                      </a>
                    </h3>
                    <p className="text-gray-300 mb-3 whitespace-pre-wrap break-words">
                      {result.snippet}
                    </p>
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 text-sm flex items-center"
                    >
                      {result.url}
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                    {result.source && (
                      <p className="text-gray-400 text-xs mt-2">Kaynak: {result.source}</p>
                    )}
                  </div>
                ))
              )}
              </div>
              
              <div className="lg:col-span-1">
                <div className="sticky top-4">
                  <AdSidebar />
                </div>
              </div>
            </div>

            <AdInline />
          </>
        )}
      </div>
    </div>
  )
}

