import {
  MAX_NUMBER,
  MIN_NUMBER,
  PICK_COUNT,
  type Analysis,
  type GeneratedPick,
  type PickStrategy,
} from '../types'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

function pickFromPool(pool: number[], count: number, exclude: Set<number> = new Set()): number[] {
  const available = pool.filter((n) => !exclude.has(n))
  return shuffle(available).slice(0, count)
}

function weightedPick(
  weights: { number: number; weight: number }[],
  count: number,
  exclude: Set<number> = new Set(),
): number[] {
  const picked: number[] = []
  const pool = weights.filter((w) => !exclude.has(w.number))

  while (picked.length < count && pool.length > 0) {
    const total = pool.reduce((s, w) => s + w.weight, 0)
    let roll = Math.random() * total
    let chosen = pool[0]!

    for (const item of pool) {
      roll -= item.weight
      if (roll <= 0) {
        chosen = item
        break
      }
    }

    picked.push(chosen.number)
    exclude.add(chosen.number)
    const idx = pool.findIndex((p) => p.number === chosen.number)
    if (idx >= 0) pool.splice(idx, 1)
  }

  return picked.sort((a, b) => a - b)
}

function validateSpread(numbers: number[]): boolean {
  const decades = new Set(numbers.map((n) => Math.floor((n - 1) / 10)))
  const odd = numbers.filter((n) => n % 2 === 1).length
  const sum = numbers.reduce((a, b) => a + b, 0)
  return decades.size >= 4 && odd >= 2 && odd <= 4 && sum >= 100 && sum <= 220
}

function generateBalanced(analysis: Analysis): GeneratedPick {
  const hotPool = analysis.hot.slice(0, 12).map((s) => s.number)
  const overduePool = analysis.overdue.slice(0, 12).map((s) => s.number)
  const all = Array.from({ length: MAX_NUMBER }, (_, i) => i + MIN_NUMBER)

  for (let attempt = 0; attempt < 200; attempt++) {
    const picked = new Set<number>()
    for (const n of pickFromPool(hotPool, 2, picked)) picked.add(n)
    for (const n of pickFromPool(overduePool, 2, picked)) picked.add(n)
    for (const n of pickFromPool(all, PICK_COUNT - picked.size, picked)) picked.add(n)

    const numbers = [...picked].sort((a, b) => a - b)
    if (numbers.length === PICK_COUNT && validateSpread(numbers)) {
      return {
        numbers,
        strategy: 'balanced',
        rationale:
          'Mixes 2 hot, 2 overdue, and 2 neutral numbers with balanced odd/even, sum, and decade spread.',
      }
    }
  }

  return generateRandom('balanced fallback')
}

function generateHot(analysis: Analysis): GeneratedPick {
  const weights = analysis.hot.map((s, i) => ({
    number: s.number,
    weight: analysis.hot.length - i,
  }))
  const numbers = weightedPick(weights, PICK_COUNT)
  return {
    numbers,
    strategy: 'hot',
    rationale: 'Weighted toward numbers drawn most often in the last 100 draws.',
  }
}

function generateCold(analysis: Analysis): GeneratedPick {
  const weights = analysis.cold.map((s, i) => ({
    number: s.number,
    weight: analysis.cold.length - i,
  }))
  const numbers = weightedPick(weights, PICK_COUNT)
  return {
    numbers,
    strategy: 'cold',
    rationale: 'Weighted toward numbers drawn least often in the last 100 draws.',
  }
}

function generateOverdue(analysis: Analysis): GeneratedPick {
  const weights = analysis.overdue.map((s, i) => ({
    number: s.number,
    weight: analysis.overdue.length - i,
  }))
  const numbers = weightedPick(weights, PICK_COUNT)
  return {
    numbers,
    strategy: 'overdue',
    rationale: 'Favors numbers that have not appeared in the longest time.',
  }
}

function generateSpread(analysis: Analysis): GeneratedPick {
  const decades = [0, 1, 2, 3, 4, 5]
  const byDecade = decades.map((d) =>
    analysis.frequency
      .filter((s) => Math.floor((s.number - 1) / 10) === d)
      .sort((a, b) => b.count - a.count),
  )

  const picked = new Set<number>()
  for (let i = 0; i < 6; i++) {
    const decade = decades[i % decades.length]!
    const candidates = byDecade[decade]!.filter((s) => !picked.has(s.number))
    if (candidates.length > 0) {
      const choice = candidates[Math.floor(Math.random() * Math.min(5, candidates.length))]!
      picked.add(choice.number)
    }
  }

  while (picked.size < PICK_COUNT) {
    const n = MIN_NUMBER + Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1))
    picked.add(n)
  }

  return {
    numbers: [...picked].sort((a, b) => a - b),
    strategy: 'spread',
    rationale: 'One number from each decade range for maximum field coverage.',
  }
}

function generateRandom(note?: string): GeneratedPick {
  const all = Array.from({ length: MAX_NUMBER }, (_, i) => i + MIN_NUMBER)
  return {
    numbers: pickFromPool(all, PICK_COUNT).sort((a, b) => a - b),
    strategy: 'random',
    rationale: note ?? 'Purely random selection — every combination has equal odds.',
  }
}

export function generatePick(analysis: Analysis, strategy: PickStrategy): GeneratedPick {
  switch (strategy) {
    case 'balanced':
      return generateBalanced(analysis)
    case 'hot':
      return generateHot(analysis)
    case 'cold':
      return generateCold(analysis)
    case 'overdue':
      return generateOverdue(analysis)
    case 'spread':
      return generateSpread(analysis)
    case 'random':
    default:
      return generateRandom()
  }
}

export const STRATEGY_LABELS: Record<PickStrategy, { label: string; description: string }> = {
  balanced: {
    label: 'Smart Balanced',
    description: 'Hot + overdue mix with healthy spread',
  },
  hot: {
    label: 'Hot Numbers',
    description: 'Frequent in recent draws',
  },
  cold: {
    label: 'Cold Numbers',
    description: 'Rare in recent draws',
  },
  overdue: {
    label: 'Overdue',
    description: 'Longest since last appearance',
  },
  spread: {
    label: 'Decade Spread',
    description: 'Cover all number ranges',
  },
  random: {
    label: 'Quick Pick',
    description: 'True random selection',
  },
}
