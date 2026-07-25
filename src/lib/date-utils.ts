/**
 * Utility function to format dates throughout the application to a user-friendly format:
 * "Month DD, YYYY" (e.g. "July 24, 2026").
 *
 * If `includeTime` is true, appends the time e.g. "July 24, 2026 at 4:08 PM".
 */
export function formatDate(
  date: Date | string | number | null | undefined,
  includeTime: boolean = false
): string {
  if (!date) return "—"

  let dateObj: Date

  if (typeof date === "string" && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    // Handle "YYYY-MM-DD" local date strings without UTC timezone shifts
    const [year, month, day] = date.split("-").map(Number)
    dateObj = new Date(year, month - 1, day)
  } else {
    dateObj = new Date(date)
  }

  if (isNaN(dateObj.getTime())) {
    return String(date)
  }

  const dateFormatted = dateObj.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  if (includeTime) {
    const timeFormatted = dateObj.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    return `${dateFormatted} at ${timeFormatted}`
  }

  return dateFormatted
}
