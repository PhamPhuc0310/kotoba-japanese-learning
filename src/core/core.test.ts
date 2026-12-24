import { describe, expect, it } from 'vitest'
import { decodeBackup, encodeBackup } from './backup'
import {
  countdown, createExamSession, DEFAULT_EXAM_CONFIG, EXAM_SECTIONS, generateExam, isWritten, scoreExam, shuffleOptions,
} from './exam'
import type { ExamQuestion } from './exam'
import { buildStudyPlan, getWeakSections } from './plan'
import { getDueReviews, nextMistake, scheduleReview } from './review'
import type { AnswerRecord } from './review'
import { createStudyData, emptyDaily } from './state'
import { currentStreak, DAY_MS, daysUntilExam, learningDay, validDay } from './time'

const midnight = Date.parse('2026-12-24T17:00:00Z')
const pool: ExamQuestion[] = EXAM_SECTIONS.flatMap(section => Array.from(
  { length: isWritten(section) ? 4 : 20 },
  (_, index): ExamQuestion => ({
    id: `${section}-${index}`, level: index % 2 ? 'N4' : 'N5', section,
    prompt: `Question ${section} ${index}`, explanation: 'Explanation',
    ...(isWritten(section) ? { models: ['Model'], checklist: ['Criterion'] } : { options: ['One', 'Two', 'Three', 'Four'], answer: 1 }),
  }),
))

const exercise: AnswerRecord = {
  id: 'verb', level: 'N5', section: 'grammar', prompt: '学校へ＿＿。', selected: '食べます',
  expected: '行きます', explanation: '行きます diễn tả hành động đi.', correct: false,
}

describe('exam engine', () => {
  it('creates a full default form with the requested section counts and absolute deadline', () => {
    const questions = generateExam(pool)
    const session = createExamSession(questions, { id: 'default-form', now: midnight })
    expect(questions).toHaveLength(44)
    expect(new Set(questions.map(question => question.id)).size).toBe(44)
    for (const section of EXAM_SECTIONS) {
      const group = questions.filter(question => question.section === section)
      expect(group).toHaveLength(DEFAULT_EXAM_CONFIG.counts[section])
      expect(group.filter(question => question.level === 'N5')).toHaveLength(group.length / 2)
    }
    expect(session.deadline).toBe(midnight + 60 * 60_000)
  })

  it('maps the correct option through a shuffle without mutating the source', () => {
    const question = pool[0]
    const shuffled = shuffleOptions(question, () => 0)
    expect(shuffled.options).not.toEqual(question.options)
    expect(shuffled.options?.[shuffled.answer!]).toBe(question.options?.[question.answer!])
    expect(question.options).toEqual(['One', 'Two', 'Three', 'Four'])
  })

  it('filters by level and rejects an unavailable question count', () => {
    const questions = generateExam(pool, { ...DEFAULT_EXAM_CONFIG, level: 'N4' }, () => 0.25)
    expect(questions.every(question => question.level === 'N4')).toBe(true)
    expect(() => generateExam(pool.slice(0, 2))).toThrow(/2\/10/)
  })

  it('rejects duplicate questions and invalid answer option indices', () => {
    expect(() => generateExam([pool[0], pool[0]])).toThrow()
    expect(() => createExamSession([{ ...pool[0], answer: 8 }], { id: 'bad-form' })).toThrow()
  })

  it('keeps the total pending for written self-assessment and scores the full default weights', () => {
    const session = createExamSession(generateExam(pool), { id: 'scored-form' })
    const selfGrades: Record<string, number> = {}
    for (const question of session.questions) {
      if (question.answer === undefined) {
        session.answers[question.id] = 'Trả lời'
        selfGrades[question.id] = 0.8
      } else {
        session.answers[question.id] = question.answer
      }
    }
    const pending = scoreExam(session)
    expect(pending).toMatchObject({ objective: 70, subjective: null, total: null, correct: 40, unanswered: 0 })
    expect(scoreExam(session, selfGrades)).toMatchObject({ objective: 70, subjective: 24, total: 94, maxPoints: 100 })
  })

  it('scores unanswered text as zero and reports a custom form’s available points', () => {
    const session = createExamSession([pool[0], pool[1], pool.at(-1)!], { id: 'short-form' })
    session.answers[pool[0].id] = 2
    session.answers[pool[1].id] = pool[1].answer!
    session.answers[pool.at(-1)!.id] = ' '
    expect(scoreExam(session)).toMatchObject({
      objective: 7.5, subjective: 0, total: 7.5, maxPoints: 30, correct: 1, incorrect: 1, unanswered: 1,
    })
  })

  it('derives warnings, expiry and labels from the remaining time after reload', () => {
    const deadline = midnight + 600_000
    expect(countdown(deadline, midnight - 1000).warning).toBeNull()
    expect(countdown(deadline, midnight)).toMatchObject({ seconds: 600, label: '10:00', warning: 10 })
    expect(countdown(deadline, midnight + 300_000).warning).toBe(5)
    expect(countdown(deadline, deadline - 1)).toMatchObject({ seconds: 1, label: '00:01', warning: 1 })
    expect(countdown(deadline, deadline + 9_000)).toMatchObject({ expired: true, seconds: 0, label: '00:00' })
  })
})

describe('learning day and review', () => {
  it('uses the midnight boundary in Ho Chi Minh City and rejects nonexistent dates', () => {
    expect(learningDay(midnight - 1)).toBe('2026-12-24')
    expect(learningDay(midnight)).toBe('2026-12-25')
    expect(daysUntilExam('2026-12-28', midnight)).toBe(3)
    expect(daysUntilExam('2026-12-23', midnight)).toBe(-2)
    expect(validDay('2026-02-29')).toBe(false)
  })

  it('keeps a streak through today until a full local day has elapsed', () => {
    const days = {
      '2026-12-23': { ...emptyDaily(), answered: 1 },
      '2026-12-24': { ...emptyDaily(), reviewed: 1 },
      '2026-12-25': { ...emptyDaily(), seconds: 10 },
    }
    expect(currentStreak(days, midnight)).toBe(2)
    expect(currentStreak(days, midnight + DAY_MS)).toBe(0)
    expect(currentStreak({ ...days, '2026-12-25': { ...emptyDaily(), examCount: 1 } }, midnight)).toBe(3)
  })

  it('schedules the first encounter using each rating’s specified interval', () => {
    expect(scheduleReview(exercise, 'again', undefined, midnight).dueAt).toBe(midnight + 600_000)
    expect(scheduleReview(exercise, 'hard', undefined, midnight).dueAt).toBe(midnight + DAY_MS)
    expect(scheduleReview(exercise, 'good', undefined, midnight).dueAt).toBe(midnight + 3 * DAY_MS)
    expect(scheduleReview(exercise, 'easy', undefined, midnight).dueAt).toBe(midnight + 7 * DAY_MS)
  })

  it('adapts successful intervals, requeues forgotten items and prioritizes recurring mistakes', () => {
    const good = scheduleReview(exercise, 'good', undefined, midnight)
    const next = scheduleReview(exercise, 'good', good, good.dueAt)
    expect(next.intervalMs).toBe(6 * DAY_MS)
    const missed = scheduleReview(exercise, 'again', next, next.dueAt)
    expect(missed.intervalMs).toBe(600_000)
    const older = scheduleReview({ ...exercise, id: 'noun' }, 'again', undefined, midnight)
    const mistake = nextMistake({ ...exercise, id: 'exam-verb', sourceId: 'verb' }, undefined, midnight)!
    expect(getDueReviews({ verb: missed, noun: older }, { 'exam-verb': mistake }, missed.dueAt).map(card => card.id)).toEqual(['verb', 'noun'])
  })

  it('resolves a mistake after two correct responses and reopens after another error', () => {
    const one = nextMistake(exercise, undefined, midnight)
    const two = nextMistake({ ...exercise, correct: true }, one, midnight)
    expect(two).toMatchObject({ wrongCount: 1, correctStreak: 1, resolved: false })
    const done = nextMistake({ ...exercise, correct: true }, two, midnight)
    expect(done).toMatchObject({ resolved: true })
    expect(nextMistake(exercise, done, midnight + 1)).toMatchObject({
      wrongCount: 2, correctStreak: 0, lastWrongAt: midnight + 1, resolved: false,
    })
  })
})

describe('backups and planning', () => {
  it('round-trips the schema and rejects damaged and unknown versions', () => {
    const data = createStudyData()
    data.bookmarks.push('my-card')
    expect(decodeBackup(encodeBackup(data))).toEqual(data)
    expect(() => decodeBackup('bad file')).toThrow(/JSON/)
    expect(() => decodeBackup(JSON.stringify({ schemaVersion: 2, data }))).toThrow(/Phiên bản/)
    expect(() => decodeBackup(encodeBackup({ ...data, xp: 5 }))).toThrow(/XP/)
  })

  it('migrates a version zero snapshot and rejects unsafe ID keys', () => {
    expect(decodeBackup('{"schemaVersion":0,"data":{"settings":{"name":"Lan"},"bookmarks":["card-a"]}}'))
      .toMatchObject({ settings: { name: 'Lan', examDate: '2026-12-28' }, bookmarks: ['card-a'], completed: {} })
    const data = createStudyData()
    expect(() => decodeBackup(encodeBackup({ ...data, bookmarks: ['__proto__'] }))).toThrow()
  })

  it('plans within the remaining daily budget without repeating completed or assigned lessons', () => {
    const data = createStudyData()
    data.settings.dailyMinutes = 30
    data.daily['2026-12-25'] = { ...emptyDaily(), seconds: 600 }
    data.completed[pool[0].id] = midnight
    data.mistakes.verb = nextMistake(exercise, undefined, midnight)!
    const plan = buildStudyPlan(data, pool, midnight)
    expect(plan.days.map(day => day.date)).toEqual(['2026-12-25', '2026-12-26', '2026-12-27'])
    expect(plan.weakSections).toEqual(['grammar'])
    expect(plan.days[0].tasks[0]).toMatchObject({ kind: 'review', itemIds: ['verb'] })
    expect(plan.days[0].tasks.reduce((sum, task) => sum + task.minutes, 0)).toBeLessThanOrEqual(20)
    const assigned = plan.days.flatMap(day => day.tasks.filter(task => task.kind === 'study').flatMap(task => task.itemIds))
    expect(assigned).not.toContain(pool[0].id)
    expect(new Set(assigned).size).toBe(assigned.length)
    expect(plan.days.at(-1)?.tasks.some(task => task.kind === 'exam')).toBe(true)
  })

  it('does not invent weak skills or preserve sprint mode after the exam', () => {
    const data = createStudyData()
    expect(getWeakSections(data)).toEqual([])
    expect(buildStudyPlan(data, pool, midnight + 5 * DAY_MS)).toMatchObject({ mode: 'long-term', daysLeft: -2 })
  })
})
