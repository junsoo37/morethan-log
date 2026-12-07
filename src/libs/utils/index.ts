export function formatDate(date: any, local: any) {
  const d = new Date(date)
  // Notion dates are calendar dates read as midnight UTC. Formatting in UTC
  // shows that date in every reader's timezone and keeps the server and
  // browser renders identical, which hydration requires.
  const options: any = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }
  const res = d.toLocaleDateString(local, options)
  return res
}
