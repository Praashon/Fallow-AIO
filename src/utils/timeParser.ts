export function parseDuration(input: string): number | null {
  if (!input || !input.trim()) return null;

  const text = input.toLowerCase().trim();
  let totalMinutes = 0;

  // Regex for "1h 30m", "2 hours", "10 min", "1.5h"
  const hourMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hour|hours)/);
  const minMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:m|min|minute|minutes)/);

  if (hourMatch) {
    totalMinutes += parseFloat(hourMatch[1]) * 60;
  }

  if (minMatch) {
    totalMinutes += parseFloat(minMatch[1]);
  }

  // Fallback: if user just types "30" assume minutes, if "1" (<= 6) assume hours?
  // Better to just parse plain numbers as minutes for simplicity unless small < 5?
  // Let's stick to explicit first. If no units found but is number:
  if (!hourMatch && !minMatch) {
    const num = parseFloat(text);
    if (!isNaN(num)) {
      // If number is small (< 8) assume hours? No, too ambiguous. Default to minutes.
      totalMinutes = num;
    }
  }

  return totalMinutes > 0 ? Math.round(totalMinutes) : null;
}
