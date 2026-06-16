import type { PatternStats as PatternStatsType } from '../types'

interface PatternStatsProps {
  patterns: PatternStatsType
  recentWindow: number
}

export function PatternStats({ patterns, recentWindow }: PatternStatsProps) {
  const oddPct = Math.round(
    (patterns.oddEvenSplit.odd / (patterns.oddEvenSplit.odd + patterns.oddEvenSplit.even)) * 100,
  )

  return (
    <div className="card">
      <div className="card-header">Draw Patterns</div>
      <div className="card-body">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatBox label="Avg Sum" value={String(patterns.avgSum)} hint="of 6 numbers" />
          <StatBox
            label="Common Sum"
            value={`${patterns.commonSumRange[0]}–${patterns.commonSumRange[1]}`}
            hint="middle 50%"
          />
          <StatBox label="Odd / Even" value={`${oddPct}% / ${100 - oddPct}%`} hint="historical" />
          <StatBox
            label="Consecutive"
            value={String(patterns.consecutivePairRate)}
            hint="pairs per draw"
          />
        </div>

        <p className="text-xs text-muted mb-3">Numbers by decade (all-time)</p>
        <div className="flex flex-wrap gap-2">
          {patterns.decadeDistribution.map((d) => (
            <div
              key={d.decade}
              className="flex-1 min-w-[4.5rem] rounded-lg bg-surface border border-border px-3 py-2 text-center"
            >
              <div className="text-xs text-muted">{d.decade}</div>
              <div className="font-mono font-semibold text-sm mt-0.5">{d.count}</div>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted mt-4">
          Hot/cold rankings use the last {recentWindow} draws. Overdue uses full history.
        </p>
      </div>
    </div>
  )
}

function StatBox({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-lg bg-surface border border-border px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="font-mono font-semibold text-lg mt-0.5">{value}</div>
      <div className="text-[10px] text-muted mt-0.5">{hint}</div>
    </div>
  )
}
