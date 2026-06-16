export const MIN_NUMBER = 1
export const MAX_NUMBER = 54
export const PICK_COUNT = 6

export const OFFICIAL_CSV_URL =
  'https://www.texaslottery.com/export/sites/lottery/Games/Lotto_Texas/Winning_Numbers/lottotexas.csv'

export interface Draw {
  date: Date
  numbers: number[]
}

export interface NumberStat {
  number: number
  count: number
  lastDrawn: Date | null
  drawsSince: number
  expectedCount: number
  deviation: number
}

export interface PatternStats {
  avgSum: number
  commonSumRange: [number, number]
  oddEvenSplit: { odd: number; even: number }
  decadeDistribution: { decade: string; count: number }[]
  consecutivePairRate: number
}

export interface Analysis {
  draws: Draw[]
  totalDraws: number
  dateRange: { from: Date; to: Date }
  frequency: NumberStat[]
  hot: NumberStat[]
  cold: NumberStat[]
  overdue: NumberStat[]
  recentWindow: number
  patterns: PatternStats
}

export type PickStrategy =
  | 'balanced'
  | 'hot'
  | 'cold'
  | 'overdue'
  | 'random'
  | 'spread'

export interface GeneratedPick {
  numbers: number[]
  strategy: PickStrategy
  rationale: string
}
