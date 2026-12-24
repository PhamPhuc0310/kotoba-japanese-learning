import { hasAnswer, isExamQuestion, isExamSection, isLevel, isWritten, safeId, scoreExam, validAnswer } from './exam'
import type { ExamQuestion, ExamResult, ExamSession } from './exam'
import { RATINGS } from './review'
import { createStudyData, SCHEMA_VERSION } from './state'
import type { StorageEnvelope, StudyData, StudySettings } from './state'
import { validDay } from './time'

const plainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const integer = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0

const timestamp = (value: unknown): value is number =>
  integer(value) && value <= 8_640_000_000_000_000

const string = (value: unknown): value is string => typeof value === 'string'
const text = (value: unknown): value is string => string(value) && value.trim().length > 0

function arrayOf<T>(value: unknown, predicate: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(predicate)
}

function uniqueIds(value: unknown): value is string[] {
  return arrayOf(value, safeId) && new Set(value).size === value.length
}

function mapOf(
  value: unknown,
  predicate: (item: unknown, key: string) => boolean,
  keyCheck: (key: string) => boolean = safeId,
): value is Record<string, unknown> {
  return plainObject(value) && Object.entries(value).every(([key, item]) => keyCheck(key) && predicate(item, key))
}

export function validSettings(value: unknown): value is StudySettings {
  if (!plainObject(value) || !plainObject(value.profile)) return false
  return string(value.name) && validDay(value.examDate)
    && integer(value.dailyMinutes) && value.dailyMinutes >= 1 && value.dailyMinutes <= 360
    && ['always', 'tap', 'off'].includes(value.furigana as string)
    && ['light', 'dark', 'system'].includes(value.theme as string) && typeof value.motion === 'boolean'
    && ['sprint', 'long-term'].includes(value.studyMode as string)
    && ['hometown', 'residence', 'university', 'major', 'interests', 'goals']
      .every(field => string((value.profile as Record<string, unknown>)[field]))
}

export function validStudyItem(value: unknown): value is Record<string, unknown> {
  return plainObject(value) && safeId(value.id) && isExamSection(value.section) && isLevel(value.level)
}

function validProgress(value: unknown, key: string): boolean {
  return validStudyItem(value) && value.id === key && RATINGS.includes(value.rating as never)
    && integer(value.repetitions) && value.repetitions > 0
    && timestamp(value.dueAt) && timestamp(value.lastReviewedAt) && integer(value.intervalMs)
    && value.dueAt - value.lastReviewedAt === value.intervalMs && value.intervalMs > 0
}

function validReview(value: unknown): boolean {
  return validStudyItem(value) && RATINGS.includes(value.rating as never)
    && (value.eventId === undefined || safeId(value.eventId))
    && timestamp(value.reviewedAt) && timestamp(value.dueAt) && value.dueAt > value.reviewedAt
}

function validMistake(value: unknown, key: string): boolean {
  return validStudyItem(value) && value.id === key
    && (value.sourceId === undefined || safeId(value.sourceId))
    && text(value.prompt) && string(value.selected) && string(value.expected) && text(value.explanation)
    && integer(value.wrongCount) && value.wrongCount > 0 && integer(value.correctStreak)
    && timestamp(value.lastWrongAt) && value.resolved === (value.correctStreak >= 2)
}

function validDaily(value: unknown): boolean {
  return plainObject(value) && integer(value.seconds) && integer(value.reviewed) && integer(value.answered)
    && integer(value.correct) && value.correct <= value.answered && integer(value.examCount) && integer(value.xp)
}

export function validSession(value: unknown): value is ExamSession {
  if (!plainObject(value) || !arrayOf(value.questions, isExamQuestion) || !value.questions.length
    || !text(value.title) || !safeId(value.id) || !timestamp(value.startedAt) || !timestamp(value.deadline)
    || value.deadline <= value.startedAt || !integer(value.index) || value.index >= value.questions.length) return false
  const questions = new Map<string, ExamQuestion>(value.questions.map(question => [question.id, question]))
  return questions.size === value.questions.length
    && uniqueIds(value.flagged) && value.flagged.every(id => questions.has(id))
    && mapOf(value.answers, (answer, key) => {
      const question = questions.get(key)
      return Boolean(question && validAnswer(question, answer))
    })
}

export function validGrades(value: unknown, session: ExamSession): value is Record<string, number> {
  const gradedIds = new Set(session.questions.filter(question =>
    isWritten(question.section) && hasAnswer(session, question)).map(question => question.id))
  return mapOf(value, (grade, key) =>
    gradedIds.has(key) && typeof grade === 'number' && Number.isFinite(grade) && grade >= 0 && grade <= 1)
}

function migrateResult(value: unknown): ExamResult {
  if (!plainObject(value) || !validSession(value.session) || value.id !== value.session.id
    || !timestamp(value.submittedAt) || value.submittedAt > value.session.deadline
    || value.submittedAt < value.session.startedAt || value.elapsedMs !== value.submittedAt - value.session.startedAt
    || !validGrades(value.selfGrades, value.session)) {
    throw new Error('Một kết quả thi trong bản sao lưu không hợp lệ.')
  }
  return {
    id: value.session.id,
    session: value.session,
    submittedAt: value.submittedAt,
    elapsedMs: value.elapsedMs,
    selfGrades: value.selfGrades,
    score: scoreExam(value.session, value.selfGrades),
  }
}

export function migrateEnvelope(value: unknown): StudyData {
  if (!plainObject(value) || !plainObject(value.data)) {
    throw new Error('Phiên bản bản sao lưu KOTOBA không được hỗ trợ.')
  }
  let data = value.data
  if (value.schemaVersion === 0 && plainObject(data.settings)) {
    const defaults = createStudyData()
    data = {
      ...defaults, ...data,
      settings: { ...defaults.settings, ...data.settings },
    }
  } else if (value.schemaVersion !== SCHEMA_VERSION) {
    throw new Error('Phiên bản bản sao lưu KOTOBA không được hỗ trợ.')
  }
  if (!validSettings(data.settings) || !mapOf(data.progress, validProgress) || !uniqueIds(data.bookmarks)
    || !mapOf(data.completed, timestamp)
    || !Array.isArray(data.reviewHistory) || !data.reviewHistory.every(validReview)
    || !mapOf(data.mistakes, validMistake) || !mapOf(data.daily, validDaily, validDay)
    || !Array.isArray(data.exams) || (data.activeExam !== null && !validSession(data.activeExam))
    || !integer(data.xp) || !mapOf(data.xpEvents, value => integer(value) && value > 0)
    || (data.recentItem !== null && !safeId(data.recentItem))) {
    throw new Error('Dữ liệu học tập trong bản sao lưu không hợp lệ.')
  }
  const exams = data.exams.map(migrateResult)
  const resultIds = new Set(exams.map(exam => exam.id))
  if (resultIds.size !== exams.length || (data.activeExam && resultIds.has(data.activeExam.id))) {
    throw new Error('Bản sao lưu có phiên thi trùng.')
  }
  const restored = data as unknown as StudyData
  const dailyXp = Object.values(restored.daily).reduce((total, day) => total + day.xp, 0)
  const eventXp = Object.values(restored.xpEvents).reduce((total, xp) => total + xp, 0)
  if (restored.xp !== dailyXp || restored.xp !== eventXp) throw new Error('Tổng XP trong bản sao lưu không nhất quán.')
  return { ...restored, exams: exams.sort((left, right) => right.submittedAt - left.submittedAt) }
}

export function storageEnvelope(data: StudyData): StorageEnvelope {
  return { schemaVersion: SCHEMA_VERSION, data }
}

export function encodeBackup(data: StudyData): string {
  return JSON.stringify({ ...storageEnvelope(data), app: 'KOTOBA', exportedAt: new Date().toISOString() }, null, 2)
}

export function decodeBackup(json: string): StudyData {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('Không thể đọc tệp JSON.')
  }
  return migrateEnvelope(parsed)
}
