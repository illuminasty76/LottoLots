interface BallRowProps {
  numbers: number[]
  size?: 'sm' | 'md'
  highlight?: Set<number>
}

export function BallRow({ numbers, size = 'md', highlight }: BallRowProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {numbers.map((n) => (
        <span
          key={n}
          className={`ball ${size === 'sm' ? 'ball-sm' : ''} ${highlight?.has(n) ? 'ring-2 ring-tx-gold ring-offset-2 ring-offset-surface-2' : ''}`}
        >
          {n}
        </span>
      ))}
    </div>
  )
}
