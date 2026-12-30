// Days are local-time "YYYY-MM-DD" keys, so an entry stays on the day you made it.
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

// Month cells, Monday first; null = blank padding before the 1st.
export function monthCells(year, month) {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => dayKey(new Date(year, month, i + 1)))];
}

// [year, month] pairs, newest first, from today back to the month of the oldest entry.
export function monthsSince(oldestKey, today = new Date()) {
  const oldest = oldestKey ? fromKey(oldestKey) : today;
  const out = [];
  for (let d = new Date(today.getFullYear(), today.getMonth(), 1); ; d.setMonth(d.getMonth() - 1)) {
    out.push([d.getFullYear(), d.getMonth()]);
    if (d <= oldest) return out;
  }
}

export const yearDays = (year) =>
  Array.from({ length: (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 864e5 }, (_, i) => dayKey(new Date(year, 0, i + 1)));

// The last `n` days ending today, oldest first.
export const lastDays = (n, today = new Date()) =>
  Array.from({ length: n }, (_, i) => dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n + 1 + i)));
