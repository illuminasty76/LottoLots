import type { Draw } from '../types'
import { BallRow } from './BallRow'
import { formatDate } from '../lib/utils'

interface RecentDrawsProps {
  draws: Draw[]
  limit?: number
}

export function RecentDraws({ draws, limit = 15 }: RecentDrawsProps) {
  const recent = [...draws].reverse().slice(0, limit)

  return (
    <div className="card">
      <div className="card-header">Recent Drawings</div>
      <div className="card-body p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-muted text-xs border-b border-border">
              <th className="text-left font-medium px-4 py-2.5">Date</th>
              <th className="text-left font-medium px-4 py-2.5">Winning Numbers</th>
              <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">Sum</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((draw) => (
              <tr key={draw.date.toISOString()} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDate(draw.date)}</td>
                <td className="px-4 py-3">
                  <BallRow numbers={draw.numbers} size="sm" />
                </td>
                <td className="px-4 py-3 text-right font-mono text-muted hidden sm:table-cell">
                  {draw.numbers.reduce((a, b) => a + b, 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
