import type { NumberStat } from '../types'
import { formatDate } from '../lib/utils'

interface NumberListProps {
  title: string
  items: NumberStat[]
  accent: 'hot' | 'cold' | 'overdue'
  showDrawsSince?: boolean
}

const accentColors = {
  hot: 'text-hot',
  cold: 'text-cold',
  overdue: 'text-overdue',
}

export function NumberList({ title, items, accent, showDrawsSince }: NumberListProps) {
  return (
    <div className="card h-full">
      <div className="card-header flex items-center justify-between">
        <span>{title}</span>
        <span className={`text-xs font-normal ${accentColors[accent]}`}>
          {accent === 'hot' ? 'Most drawn' : accent === 'cold' ? 'Least drawn' : 'Longest gap'}
        </span>
      </div>
      <div className="card-body p-0">
        <ul className="divide-y divide-border">
          {items.map((item, i) => (
            <li key={item.number} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <div className="flex items-center gap-3">
                <span className="w-5 text-muted text-xs">{i + 1}</span>
                <span className={`ball ball-sm ${accentColors[accent]}`}>{item.number}</span>
              </div>
              <div className="text-right text-muted text-xs">
                {showDrawsSince ? (
                  <span>{item.drawsSince} draws ago</span>
                ) : (
                  <span>
                    {item.count}×
                    {item.lastDrawn && (
                      <span className="ml-2 opacity-70">· {formatDate(item.lastDrawn)}</span>
                    )}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
