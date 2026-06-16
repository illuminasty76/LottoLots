import {
  MAX_NUMBER,
  MIN_NUMBER,
  type Analysis,
  type Draw,
  type NumberStat,
  type PatternStats,
} from '../types'

const RECENT_WINDOW = 100

function buildFrequency(draws: Draw[]): NumberStat[] {
  const counts = new Map<number, number>()
  const lastSeen = new Map<number, Date>()

  for (let n = MIN_NUMBER; n <= MAX_NUMBER; n++) {
    counts.set(n, 0)
  }

  for (const draw of draws) {
    for (const num of draw.numbers) {
      counts.set(num, (counts.get(num) ?? 0) + 1)
      lastSeen.set(num, draw.date)
    }
  }

  const total = draws.length
  const expected = (total * 6) / (MAX_NUMBER - MIN_NUMBER + 1)

  const stats: NumberStat[] = []
  for (let n = MIN_NUMBER; n <= MAX_NUMBER; n++) {
    const count = counts.get(n) ?? 0
    const lastDrawn = lastSeen.get(n) ?? null
    let drawsSince = total
    if (lastDrawn) {
      drawsSince = 0
      for (let i = draws.length - 1; i >= 0; i--) {
        if (draws[i]!.numbers.includes(n)) break
        drawsSince++
      }
    }

    stats.push({
      number: n,
      count,
      lastDrawn,
      drawsSince,
      expectedCount: expected,
      deviation: count - expected,
    })
  }

  return stats
}

function analyzePatterns(draws: Draw[]): PatternStats {
  const sums: number[] = []
  let oddTotal = 0
  let evenTotal = 0
  let consecutivePairs = 0
  const decadeCounts = new Map<string, number>()

  for (const draw of draws) {
    const sum = draw.numbers.reduce((a, b) => a + b, 0)
    sums.push(sum)

    for (const n of draw.numbers) {
      if (n % 2 === 0) evenTotal++
      else oddTotal++

      const decade = `${Math.floor((n - 1) / 10) * 10 + 1}-${Math.floor((n - 1) / 10) * 10 + 10}`
      decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1)
    }

    for (let i = 0; i < draw.numbers.length - 1; i++) {
      if (draw.numbers[i + 1]! - draw.numbers[i]! === 1) consecutivePairs++
    }
  }

  sums.sort((a, b) => a - b)
  const avgSum = sums.reduce((a, b) => a + b, 0) / sums.length
  const p25 = sums[Math.floor(sums.length * 0.25)] ?? 0
  const p75 = sums[Math.floor(sums.length * 0.75)] ?? 0

  const decadeDistribution = Array.from(decadeCounts.entries())
    .map(([decade, count]) => ({ decade, count }))
    .sort((a, b) => a.decade.localeCompare(b.decade))

  return {
    avgSum: Math.round(avgSum),
    commonSumRange: [p25, p75],
    oddEvenSplit: { odd: oddTotal, even: evenTotal },
    decadeDistribution,
    consecutivePairRate: Math.round((consecutivePairs / draws.length) * 100) / 100,
  }
}

export function analyzeDraws(draws: Draw[], recentWindow = RECENT_WINDOW): Analysis {
  const windowDraws = draws.slice(-recentWindow)
  const frequency = buildFrequency(draws)
  const recentFrequency = buildFrequency(windowDraws)

  const hot = [...recentFrequency].sort((a, b) => b.count - a.count).slice(0, 15)
  const cold = [...recentFrequency].sort((a, b) => a.count - b.count).slice(0, 15)
  const overdue = [...frequency].sort((a, b) => b.drawsSince - a.drawsSince).slice(0, 15)

  return {
    draws,
    totalDraws: draws.length,
    dateRange: { from: draws[0]!.date, to: draws[draws.length - 1]!.date },
    frequency,
    hot,
    cold,
    overdue,
    recentWindow,
    patterns: analyzePatterns(draws),
  }
}

export function filterDrawsByYears(draws: Draw[], years: number): Draw[] {
  if (years <= 0) return draws
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - years)
  return draws.filter((d) => d.date >= cutoff)
}
