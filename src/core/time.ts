export { countdown } from './exam'

export const DAY_MS = 86_400_000
export const LEARNING_TIME_ZONE = 'Asia/Ho_Chi_Minh'

const localDateFormat = new Intl.DateTimeFormat('en', {
  timeZone: LEARNING_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function learningDay(now = Date.now()): string {
  const parts = Object.fromEntries(localDateFormat.formatToParts(now).map(part => [part.type, part.value]))
  return `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}`
}

function serialDay(day: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return Number.NaN
  const date = new Date(`${day}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day
    ? date.getTime() / DAY_MS : Number.NaN
}

export function validDay(day: unknown): day is string {
  return typeof day === 'string' && Number.isFinite(serialDay(day))
}

export function addDays(day: string, delta: number): string {
  return new Date((serialDay(day) + delta) * DAY_MS).toISOString().slice(0, 10)
}

export function daysUntilExam(examDate: string, now = Date.now()): number {
  return serialDay(examDate) - serialDay(learningDay(now))
}

interface Activity {
  seconds: number
  reviewed: number
  answered: number
  examCount: number
}

export function isActiveDay(day: Activity | undefined): boolean {
  return Boolean(day && (day.reviewed > 0 || day.answered > 0 || day.examCount > 0 || day.seconds >= 60))
}

export function currentStreak(daily: Record<string, Activity>, now = Date.now()): number {
  let day = learningDay(now)
  if (!isActiveDay(daily[day])) day = addDays(day, -1)
  let streak = 0
  while (isActiveDay(daily[day])) {
    streak += 1
    day = addDays(day, -1)
  }
  return streak
}

export function levelForXp(xp: number): { level: number; progress: number; nextXp: number } {
  return { level: Math.floor(xp / 100) + 1, progress: xp % 100, nextXp: (Math.floor(xp / 100) + 1) * 100 }
}
