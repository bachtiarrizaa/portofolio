const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateFormatter.format(new Date(year!, month! - 1, day!))
}

const monthFormatter = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

export function formatMonth(isoDate: string) {
  const [year, month] = isoDate.split('-').map(Number)
  return monthFormatter.format(new Date(year!, month! - 1, 1))
}
