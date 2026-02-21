import { useState, useEffect } from 'react'
import Form from './components/Form'
import Results from './components/Results'

function App() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // On mount, try to load cached results if offline
  useEffect(() => {
    if (!isOnline) {
      const cached = localStorage.getItem('lastResults')
      if (cached) {
        try {
          setResults(JSON.parse(cached))
        } catch {
          // ignore parse errors
        }
      }
    }
  }, [isOnline])

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="offline-pulse bg-accent-amber/90 text-bg-primary text-center py-2 px-4 font-semibold text-sm">
          ⚠ Offline Mode Active — Showing cached results
        </div>
      )}

      {/* Header */}
      <header className="bg-bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-red rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-text-primary tracking-tight">
                Emergency Router
              </h1>
              <p className="text-xs text-text-secondary">
                Smart Hospital Routing • Chennai
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <Form
          setResults={setResults}
          setLoading={setLoading}
          setError={setError}
          isOnline={isOnline}
        />

        {error && (
          <div className="bg-accent-red/10 border border-accent-red/30 rounded-2xl p-4 text-accent-red text-sm">
            <span className="font-semibold">Error:</span> {typeof error === 'object' ? JSON.stringify(error) : error}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-10 h-10 border-3 border-accent-blue border-t-transparent rounded-full animate-spin"></div>
            <p className="text-text-secondary text-sm">Finding best hospitals...</p>
          </div>
        )}

        {results && !loading && (
          <Results hospitals={results} isOnline={isOnline} />
        )}

        {!results && !loading && !error && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-bg-card rounded-2xl flex items-center justify-center">
              <svg className="w-8 h-8 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
            <p className="text-text-secondary text-sm">
              Enter emergency details to find the best hospital
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto px-4 py-6 text-center">
        <p className="text-text-secondary text-xs">
          Computational Sustainability in Healthcare • Chennai Scale Ready
        </p>
      </footer>
    </div>
  )
}

export default App
