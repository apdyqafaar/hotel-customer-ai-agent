/**
 * Parses and combines date and time strings into a unified Date object.
 * Supports formats like '2026-06-20' with '18:00', '6 PM', '6:30 PM', etc.
 */
export function parseDateTime(dateStr: string, timeStr: string): Date {
  let parsedDate = new Date(dateStr);
  if (Number.isNaN(parsedDate.getTime())) {
    parsedDate = new Date();
  }

  let hours = 12;
  let minutes = 0;

  const timeRegex = /(\d+)(?::(\d+))?\s*(pm|am)?/i;
  const match = timeStr.match(timeRegex);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = match[2] ? parseInt(match[2], 10) : 0;
    const period = match[3] ? match[3].toLowerCase() : null;

    if (period === "pm" && h < 12) {
      h += 12;
    } else if (period === "am" && h === 12) {
      h = 0;
    }

    hours = h;
    minutes = m;
  }

  parsedDate.setHours(hours, minutes, 0, 0);
  return parsedDate;
}
