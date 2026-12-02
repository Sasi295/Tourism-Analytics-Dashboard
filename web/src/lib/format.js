const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const compact = (value) =>
  value == null || Number.isNaN(value) ? '—' : compactFormatter.format(value)

export const number = (value) =>
  value == null || Number.isNaN(value) ? '—' : numberFormatter.format(value)

export const money = (value) =>
  value == null || Number.isNaN(value) ? '—' : `$${compactFormatter.format(value)}`

export const moneyExact = (value) =>
  value == null || Number.isNaN(value) ? '—' : `$${numberFormatter.format(value)}`

export const percent = (value, digits = 1) =>
  value == null || Number.isNaN(value) ? '—' : `${value.toFixed(digits)}%`

export const signedPercent = (value, digits = 1) =>
  value == null || Number.isNaN(value)
    ? '—'
    : `${value > 0 ? '+' : ''}${value.toFixed(digits)}%`

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Average annual change of arrivals across the years present in a series. */
export function averageGrowth(series) {
  const points = series
    .filter(([, arrivals]) => arrivals != null && arrivals > 0)
    .sort((a, b) => a[0] - b[0])

  if (points.length < 2) return null

  let total = 0
  let count = 0
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1][1]
    const current = points[i][1]
    if (previous > 0) {
      total += ((current - previous) / previous) * 100
      count += 1
    }
  }
  return count ? total / count : null
}

export function downloadCsv(filename, rows) {
  const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
