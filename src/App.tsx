import { useEffect, useState } from 'react'
import type { Analysis } from './types'
import { fetchDraws } from './lib/parse'
import { analyzeDraws } from './lib/stats'
import { FrequencyChart } from './components/FrequencyChart'
import { NumberList } from './components/NumberList'
import { NumberPicker } from './components/NumberPicker'
import { PatternStats } from './components/PatternStats'
import { RecentDraws } from './components/RecentDraws'
import { formatDate } from './lib/utils'

function App() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [source, setSource] = useState<'live' | 'cached' | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const { draws, source } = await fetchDraws()
        setAnalysis(analyzeDraws(draws))
        setSource(source)
      } catch (err) {
        console.error(err)
        setError('Unable to load draw history. Please check your connection and reload.')
      }
    }
    load()
  }, [])

  if (!analysis) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-muted">
        <div className="text-center space-y-3">
          <div className="text-sm font-medium">Loading Texas Lotto history…</div>
          <div className="text-xs">Pulling data from the official Texas Lottery feed.</div>
        </div>
      </div>
    )
  }

  const hotSet = new Set(analysis.hot.map((s) => s.number))
  const coldSet = new Set(analysis.cold.map((s) => s.number))

  return (
    <div className="min-h-screen text-slate-50">
      <header className="border-b border-border bg-gradient-to-r from-black/60 via-surface-2 to-black/60">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-tx-red to-tx-blue flex items-center justify-center shadow-lg">
              <span className="text-xl leading-none">🎱</span>
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">LottoLots</h1>
              <p className="text-[11px] text-muted -mt-0.5">
                Texas Lotto trends · This is for fun only, not guaranteed winnings.
              </p>
            </div>
          </div>
          {analysis && (
            <div className="flex flex-col items-end text-[11px] text-muted">
              <span>
                {analysis.totalDraws.toLocaleString()} draws · {formatDate(analysis.dateRange.from)} →{' '}
                {formatDate(analysis.dateRange.to)}
              </span>
              {source && (
                <span className="mt-0.5">
                  Data source: <span className="font-medium uppercase">{source}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="card border-red-500/50 bg-red-950/40 text-sm text-red-100">
            <div className="card-body">
              <strong className="block mb-1">Data warning</strong>
              {error}
            </div>
          </div>
        )}

        <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] items-start">
          <div className="space-y-6">
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <span>Number Frequency (all time)</span>
                <div className="flex gap-2 text-[10px] text-muted">
                  <span className="stat-pill">
                    <span className="w-2 h-2 rounded-full bg-hot inline-block" /> Hot (top recent)
                  </span>
                  <span className="stat-pill">
                    <span className="w-2 h-2 rounded-full bg-cold inline-block" /> Cold (bottom recent)
                  </span>
                </div>
              </div>
              <div className="card-body">
                <FrequencyChart data={analysis.frequency} hotNumbers={hotSet} coldNumbers={coldSet} />
              </div>
            </div>

            <PatternStats patterns={analysis.patterns} recentWindow={analysis.recentWindow} />
          </div>

          <div className="space-y-6">
            <NumberPicker analysis={analysis} />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3 items-start">
          <NumberList title="Hot numbers (last 100)" items={analysis.hot} accent="hot" />
          <NumberList title="Cold numbers (last 100)" items={analysis.cold} accent="cold" />
          <NumberList
            title="Most overdue (all time)" 
            items={analysis.overdue}
            accent="overdue"
            showDrawsSince
          />
        </section>

        <section>
          <RecentDraws draws={analysis.draws} />
        </section>

        <footer className="py-4 text-[11px] text-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-border/60 mt-4">
          <p className="disclaimer max-w-2xl">
            This is an unofficial tool using public Texas Lottery results for historical and educational
            analysis only. Lottery drawings are random; no system can guarantee a win. Please play
            responsibly and within your means.
          </p>
          <p className="disclaimer text-right">
            Lotto Texas® is a registered trademark of the Texas Lottery Commission.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App
