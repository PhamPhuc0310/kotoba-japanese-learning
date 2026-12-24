import { create } from 'zustand'
import { decodeBackup, encodeBackup, validGrades, validSession, validSettings, validStudyItem } from './backup'
import { hasAnswer, isWritten, safeId, scoreExam, validAnswer } from './exam'
import type { ExamProgress, ExamResult, ExamSession } from './exam'
import { nextMistake, RATINGS, scheduleReview } from './review'
import type { AnswerRecord, Rating, StudyItem } from './review'
import { createStudyData, emptyDaily } from './state'
import type { DailyActivity, StudyData, StudySettings } from './state'
import { learningDay } from './time'
import { transaction } from './storage'

export type { DailyActivity, StudyData, StudyProfile, StudySettings } from './state'

interface StudyStore {
  ready: boolean
  error: string | null
  data: StudyData
  updateSettings(patch: Partial<StudySettings>): Promise<void>
  reviewCard(item: StudyItem, rating: Rating, now?: number, eventId?: string): Promise<void>
  toggleBookmark(id: string): Promise<void>
  recordAnswer(answer: AnswerRecord, now?: number): Promise<void>
  addStudyTime(seconds: number, now?: number): Promise<void>
  startExam(session: ExamSession): Promise<ExamSession>
  saveExamProgress(sessionId: string, patch: ExamProgress, now?: number): Promise<void>
  submitExam(sessionId: string, now?: number): Promise<ExamResult | undefined>
  gradeExam(sessionId: string, grades: Record<string, number>): Promise<ExamResult | undefined>
  discardExam(sessionId: string): Promise<void>
  exportBackup(): string
  importBackup(json: string): Promise<void>
  reset(): Promise<void>
}

interface Change<T> {
  data: StudyData
  value: T
}

let acceptedRevision = -1
let channel: BroadcastChannel | undefined
let hydrating: Promise<void> | undefined
let hydratedListener = false
let examTimeout: ReturnType<typeof setTimeout> | undefined
let timedExam: ExamSession | null = null

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : 'Không thể truy cập bộ nhớ trên trình duyệt.'
}

function publish(snapshot: { revision: number; data: StudyData }): boolean {
  if (snapshot.revision <= acceptedRevision) return false
  acceptedRevision = snapshot.revision
  useStudyStore.setState({ data: snapshot.data, ready: true, error: null })
  scheduleExamTimeout(snapshot.data.activeExam)
  return true
}

function scheduleExamTimeout(exam: ExamSession | null): void {
  if (typeof window === 'undefined'
    || (exam?.id === timedExam?.id && exam?.deadline === timedExam?.deadline)) return
  if (examTimeout !== undefined) clearTimeout(examTimeout)
  timedExam = exam
  if (exam) {
    examTimeout = setTimeout(() => {
      timedExam = null
      if (exam.deadline > Date.now()) scheduleExamTimeout(exam)
      else void useStudyStore.getState().submitExam(exam.id).catch(() => undefined)
    }, Math.max(0, Math.min(2_147_483_647, exam.deadline - Date.now())))
  }
}

async function mutate<T>(change: (data: StudyData) => Change<T>): Promise<T> {
  const before = acceptedRevision
  try {
    const snapshot = await transaction(change)
    if (publish(snapshot) && snapshot.revision > Math.max(0, before)) channel?.postMessage(snapshot.revision)
    return snapshot.value as T
  } catch (error) {
    useStudyStore.setState({ error: describeError(error) })
    throw error
  }
}

async function update(change: (data: StudyData) => StudyData): Promise<void> {
  await mutate(data => ({ data: change(data), value: undefined }))
}

function updateDay(data: StudyData, day: string, changes: Partial<DailyActivity>): StudyData {
  const activity = { ...(data.daily[day] ?? emptyDaily()) }
  for (const metric of Object.keys(changes) as (keyof DailyActivity)[]) {
    activity[metric] += changes[metric] ?? 0
  }
  return { ...data, daily: { ...data.daily, [day]: activity } }
}

function award(data: StudyData, day: string, action: string, id: string, xp: number): StudyData {
  const key = JSON.stringify([day, action, id])
  if (data.xpEvents[key]) return data
  return updateDay({ ...data, xp: data.xp + xp, xpEvents: { ...data.xpEvents, [key]: xp } }, day, { xp })
}

function applyAnswer(data: StudyData, answer: AnswerRecord, now: number, track: boolean): StudyData {
  const previous = data.mistakes[answer.id]
  const mistake = nextMistake(answer, previous, now)
  const next = mistake !== previous ? { ...data, mistakes: { ...data.mistakes, [answer.id]: mistake! } } : data
  if (!track) return next
  const day = learningDay(now)
  const completed = answer.correct ? { ...data.completed, [answer.id]: now } : data.completed
  const activity = updateDay({ ...next, completed, recentItem: answer.id }, day, { answered: 1, correct: Number(answer.correct) })
  return answer.correct ? award(activity, day, 'answer', answer.id, 3) : activity
}

function finishExam(data: StudyData, sessionId: string, now: number): Change<ExamResult | undefined> {
  const saved = data.exams.find(exam => exam.id === sessionId)
  if (saved) return { data, value: saved }
  const session = data.activeExam
  if (session?.id !== sessionId) return { data, value: undefined }
  const submittedAt = Math.max(session.startedAt, Math.min(session.deadline, now))
  const result: ExamResult = {
    id: session.id, session, submittedAt, elapsedMs: submittedAt - session.startedAt, selfGrades: {}, score: scoreExam(session),
  }
  const day = learningDay(submittedAt)
  let next = updateDay({ ...data, activeExam: null, exams: [result, ...data.exams] }, day, {
    examCount: 1,
    answered: result.score.correct + result.score.incorrect
      + session.questions.filter(question => isWritten(question.section) && hasAnswer(session, question)).length,
    correct: result.score.correct,
  })
  for (const question of session.questions) {
    const answer = session.answers[question.id]
    if (isWritten(question.section) || typeof answer !== 'number' || question.answer === undefined) continue
    next = applyAnswer(next, {
      id: question.id, section: question.section, level: question.level, prompt: question.prompt,
      sourceId: question.sourceId,
      selected: question.options?.[answer] ?? '', expected: question.options?.[question.answer] ?? '',
      explanation: question.explanation, correct: answer === question.answer,
    }, submittedAt, false)
  }
  if (result.score.unanswered < session.questions.length) next = award(next, day, 'exam', session.id, 30)
  return { data: next, value: result }
}

function expireExam(data: StudyData, now: number): StudyData {
  const exam = data.activeExam
  return exam && exam.deadline <= now ? finishExam(data, exam.id, now).data : data
}

function patchExam(session: ExamSession, { index, flag, answer }: ExamProgress): ExamSession {
  let next = session
  if (index !== undefined && Number.isInteger(index) && index >= 0 && index < session.questions.length) {
    next = { ...next, index }
  }
  if (flag && session.questions.some(question => question.id === flag.id)) {
    const flagged = session.flagged.filter(id => id !== flag.id)
    if (flag.value) flagged.push(flag.id)
    next = { ...next, flagged }
  }
  if (answer) {
    const question = session.questions.find(question => question.id === answer.id)
    if (question && (answer.value === null || validAnswer(question, answer.value))) {
      const answers = { ...session.answers }
      if (answer.value === null || answer.value === '') delete answers[answer.id]
      else answers[answer.id] = answer.value
      next = { ...next, answers }
    }
  }
  return next
}

export const useStudyStore = create<StudyStore>((_set, get) => ({
  ready: false,
  error: null,
  data: createStudyData(),

  updateSettings: patch => update(data => {
    const settings = { ...data.settings, ...patch, profile: { ...data.settings.profile, ...patch.profile } }
    settings.name = settings.name.trim()
    if (!validSettings(settings)) throw new Error('Cài đặt học tập không hợp lệ.')
    return { ...data, settings }
  }),

  reviewCard: (item, rating, now = Date.now(), eventId) => update(data => {
    if (!validStudyItem(item) || !RATINGS.includes(rating) || (eventId !== undefined && !safeId(eventId))) {
      throw new Error('Lượt ôn tập không hợp lệ.')
    }
    if (eventId && data.reviewHistory.some(entry => entry.eventId === eventId)) return data
    const { id, section, level } = item
    const previous = data.progress[id]
    const reviewedAt = Math.max(now, previous?.lastReviewedAt ?? 0)
    const progress = scheduleReview({ id, section, level }, rating, previous, reviewedAt)
    const day = learningDay(reviewedAt)
    const activity = updateDay({
      ...data,
      progress: { ...data.progress, [id]: progress },
      completed: rating === 'good' || rating === 'easy' ? { ...data.completed, [id]: reviewedAt } : data.completed,
      reviewHistory: [...data.reviewHistory, { id, section, level, eventId, rating, reviewedAt, dueAt: progress.dueAt }],
      recentItem: id,
    }, day, { reviewed: 1 })
    return award(activity, day, 'review', id, 5)
  }),

  toggleBookmark: id => update(data => {
    if (!safeId(id)) throw new Error('Mục yêu thích không hợp lệ.')
    const bookmarks = data.bookmarks.includes(id)
      ? data.bookmarks.filter(bookmark => bookmark !== id) : [...data.bookmarks, id]
    return { ...data, bookmarks }
  }),

  recordAnswer: (answer, now = Date.now()) => update(data => {
    if (!validStudyItem(answer) || typeof answer.correct !== 'boolean'
      || (answer.sourceId !== undefined && !safeId(answer.sourceId))
      || typeof answer.prompt !== 'string' || !answer.prompt.trim()
      || typeof answer.explanation !== 'string' || !answer.explanation.trim()
      || typeof answer.selected !== 'string' || typeof answer.expected !== 'string') {
      throw new Error('Câu trả lời luyện tập không hợp lệ.')
    }
    return applyAnswer(data, answer, now, true)
  }),

  addStudyTime: (seconds, now = Date.now()) => update(data =>
    Number.isFinite(seconds) && seconds >= 1 ? updateDay(data, learningDay(now), { seconds: Math.floor(seconds) }) : data),

  startExam: session => mutate(data => {
    if (!validSession(session)) throw new Error('Phiên thi không hợp lệ.')
    const next = expireExam(data, session.startedAt)
    if (next.activeExam) return { data: next, value: next.activeExam }
    if (next.exams.some(exam => exam.id === session.id)) throw new Error('Phiên thi này đã được nộp.')
    return { data: { ...next, activeExam: session }, value: session }
  }),

  saveExamProgress: (id, patch, now = Date.now()) => update(data => {
    const session = data.activeExam
    if (session?.id !== id) return data
    if (session.deadline <= now) return finishExam(data, id, now).data
    const activeExam = patchExam(session, patch)
    return activeExam === session ? data : { ...data, activeExam }
  }),

  submitExam: (id, now = Date.now()) => mutate(data => finishExam(data, id, now)),

  gradeExam: (id, grades) => mutate(data => {
    const exam = data.exams.find(result => result.id === id)
    if (!exam) return { data, value: undefined }
    if (!validGrades(grades, exam.session)) throw new Error('Điểm tự chấm không hợp lệ.')
    const selfGrades = { ...exam.selfGrades, ...grades }
    const result = { ...exam, selfGrades, score: scoreExam(exam.session, selfGrades) }
    return { data: { ...data, exams: data.exams.map(entry => entry.id === id ? result : entry) }, value: result }
  }),

  discardExam: id => update(data => data.activeExam?.id === id ? { ...data, activeExam: null } : data),
  exportBackup: () => encodeBackup(get().data),
  importBackup: async json => {
    const data = decodeBackup(json)
    await update(() => expireExam(data, Date.now()))
  },
  reset: () => update(() => createStudyData()),
}))

export function hydrateStudyStore(): Promise<void> {
  if (hydrating) return hydrating
  hydrating = (async () => {
    try {
      if (!channel && typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        channel = new BroadcastChannel('kotoba-learning-updates')
        channel.onmessage = () => { void hydrateStudyStore() }
      }
      if (!hydratedListener && typeof document !== 'undefined') {
        hydratedListener = true
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') void hydrateStudyStore()
        })
      }
      const snapshot = await transaction(undefined)
      const exam = snapshot.data.activeExam
      if (exam && exam.deadline <= Date.now()) await useStudyStore.getState().submitExam(exam.id)
      else publish(snapshot)
    } catch (error) {
      useStudyStore.setState({ ready: true, error: describeError(error) })
    }
  })().finally(() => { hydrating = undefined })
  return hydrating
}
