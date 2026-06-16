import { useState } from 'react'
import type { Analysis, GeneratedPick, PickStrategy } from '../types'
import { generatePick, STRATEGY_LABELS } from '../lib/picker'
import { BallRow } from './BallRow'
import { cn } from '../lib/utils'

interface NumberPickerProps {
  analysis: Analysis
}

export function NumberPicker({ analysis }: NumberPickerProps) {
  const [strategy, setStrategy] = useState<PickStrategy>('balanced')
  const [pick, setPick] = useState<GeneratedPick>(() => generatePick(analysis, 'balanced'))
  const [history, setHistory] = useState<GeneratedPick[]>([])

  function handleGenerate(nextStrategy?: PickStrategy) {
    const s = nextStrategy ?? strategy
    const newPick = generatePick(analysis, s)
    setPick(newPick)
    setHistory((h) => [newPick, ...h].slice(0, 8))
  }

  return (
    <div className="space-y-5">
      <div className="card">
        <div className="card-header">Pick Your Numbers</div>
        <div className="card-body space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {(Object.keys(STRATEGY_LABELS) as PickStrategy[]).map((key) => (
              <button
                key={key}
                type="button"
                className={cn('strategy-btn', strategy === key && 'strategy-btn-active')}
                onClick={() => {
                  setStrategy(key)
                  handleGenerate(key)
                }}
              >
                <div className="font-semibold text-sm">{STRATEGY_LABELS[key].label}</div>
                <div className="text-xs text-muted mt-0.5">{STRATEGY_LABELS[key].description}</div>
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-surface border border-border p-6 text-center animate-in">
            <BallRow numbers={pick.numbers} />
            <p className="text-sm text-muted mt-4 max-w-md mx-auto">{pick.rationale}</p>
            <button type="button" className="btn btn-primary mt-5" onClick={() => handleGenerate()}>
              Generate New Set
            </button>
          </div>
        </div>
      </div>

      {history.length > 1 && (
        <div className="card">
          <div className="card-header">Your Session Picks</div>
          <div className="card-body space-y-3">
            {history.slice(1).map((h, i) => (
              <div key={i} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-muted w-28 shrink-0">{STRATEGY_LABELS[h.strategy].label}</span>
                <BallRow numbers={h.numbers} size="sm" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
