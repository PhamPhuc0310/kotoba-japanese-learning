import type { ExamSection, Level } from './exam'
import { DAY_MS } from './time'

export const RATINGS = ['again', 'hard', 'good', 'easy'] as const
export type Rating = typeof RATINGS[number]

export interface StudyItem {
  id: string
  section: ExamSection
  level: Level
}

export interface CardProgress extends StudyItem {
  rating: Rating
  repetitions: number
  dueAt: number
  lastReviewedAt: number
  intervalMs: number
}

export interface AnswerRecord extends StudyItem {
  sourceId?: string
  prompt: string
  selected: string
  expected: string
  explanation: string
  correct: boolean
}

export interface Mistake extends StudyItem {
  sourceId?: string
  prompt: string
  selected: string
  expected: string
  explanation: string
  wrongCount: number
  correctStreak: number
  lastWrongAt: number
  resolved: boolean
}

export interface ReviewEntry extends StudyItem {
  eventId?: string
  rating: Rating
  reviewedAt: number
  dueAt: number
}

const BASE_INTERVALS: Record<Rating, number> = {
  again: 10 * 60_000,
  hard: DAY_MS,
  good: 3 * DAY_MS,
  easy: 7 * DAY_MS,
}

const MULTIPLIERS: Record<Rating, number> = { again: 1, hard: 1.25, good: 2, easy: 3 }

export function scheduleReview(item: StudyItem, rating: Rating, previous?: CardProgress, now = Date.now()): CardProgress {
  const previousInterval = previous?.intervalMs ?? 0
  const intervalMs = rating === 'again' ? BASE_INTERVALS.again
    : Math.min(365 * DAY_MS, Math.max(BASE_INTERVALS[rating], Math.round(previousInterval * MULTIPLIERS[rating])))
  return {
    ...item,
    rating,
    repetitions: (previous?.repetitions ?? 0) + 1,
    dueAt: now + intervalMs,
    lastReviewedAt: now,
    intervalMs,
  }
}

export function getDueReviews(
  progress: Record<string, CardProgress>,
  mistakes: Record<string, Mistake> = {},
  now = Date.now(),
): CardProgress[] {
  const priorities = new Map<string, number>()
  for (const mistake of Object.values(mistakes)) {
    if (mistake.resolved) continue
    const id = mistake.sourceId ?? mistake.id
    priorities.set(id, (priorities.get(id) ?? 0) + mistake.wrongCount)
  }
  const priority = (id: string) => priorities.get(id) ?? 0
  return Object.values(progress).filter(card => card.dueAt <= now)
    .sort((left, right) => priority(right.id) - priority(left.id) || left.dueAt - right.dueAt || left.id.localeCompare(right.id))
}

export function nextMistake(answer: AnswerRecord, previous: Mistake | undefined, now = Date.now()): Mistake | undefined {
  if (answer.correct) {
    if (!previous || previous.resolved) return previous
    const correctStreak = previous.correctStreak + 1
    return { ...previous, correctStreak, resolved: correctStreak >= 2 }
  }
  const { id, sourceId, section, level, prompt, selected, expected, explanation } = answer
  return {
    id, section, level, prompt, selected, expected, explanation,
    ...(sourceId ? { sourceId } : {}),
    wrongCount: (previous?.wrongCount ?? 0) + 1, correctStreak: 0, lastWrongAt: now, resolved: false,
  }
}
