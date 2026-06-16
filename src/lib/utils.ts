export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDrawNumbers(numbers: number[]): string {
  return numbers.map((n) => String(n).padStart(2, ' ')).join('  ')
}

export function cn(...classes: (string | false | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
