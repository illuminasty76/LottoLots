import { MAX_NUMBER, MIN_NUMBER, OFFICIAL_CSV_URL, type Draw } from '../types'

export function parseCsv(text: string): Draw[] {
  const draws: Draw[] = []

  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const parts = trimmed.split(',').map((p) => p.trim())
    if (parts.length < 9) continue

    const month = Number(parts[1])
    const day = Number(parts[2])
    const year = Number(parts[3])
    if (!month || !day || !year) continue

    const rawNumbers = parts.slice(4).map(Number).filter((n) => n >= MIN_NUMBER && n <= MAX_NUMBER)
    if (rawNumbers.length < 6) continue

    const numbers = [...new Set(rawNumbers.slice(0, 6))].sort((a, b) => a - b)
    if (numbers.length !== 6) continue

    draws.push({
      date: new Date(year, month - 1, day),
      numbers,
    })
  }

  return draws.sort((a, b) => a.date.getTime() - b.date.getTime())
}

export async function fetchDraws(): Promise<{ draws: Draw[]; source: 'live' | 'cached' }> {
  try {
    const response = await fetch(OFFICIAL_CSV_URL)
    if (!response.ok) throw new Error('Failed to fetch live data')
    const text = await response.text()
    const draws = parseCsv(text)
    if (draws.length < 100) throw new Error('Incomplete data')
    return { draws, source: 'live' }
  } catch {
    const response = await fetch('/data/lottotexas.csv')
    const text = await response.text()
    return { draws: parseCsv(text), source: 'cached' }
  }
}
