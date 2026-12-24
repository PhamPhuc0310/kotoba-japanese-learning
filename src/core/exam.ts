export const EXAM_SECTIONS = ['vocab', 'kanji', 'grammar', 'reading', 'translation', 'writing'] as const
export type ExamSection = typeof EXAM_SECTIONS[number]
export type Level = 'N5' | 'N4'

export interface ExamQuestion {
  id: string
  section: ExamSection
  level: Level
  prompt: string
  passage?: string
  options?: string[]
  answer?: number
  explanation: string
  models?: string[]
  checklist?: string[]
  sourceId?: string
}

export interface ExamConfig {
  counts: Record<ExamSection, number>
  minutes: number
  level: Level | 'mixed'
}

export const EXAM_POINTS: Record<ExamSection, number> = {
  vocab: 15,
  kanji: 15,
  grammar: 20,
  reading: 20,
  translation: 15,
  writing: 15,
}

export const DEFAULT_EXAM_CONFIG: ExamConfig = {
  counts: { vocab: 10, kanji: 10, grammar: 10, reading: 10, translation: 2, writing: 2 },
  minutes: 60,
  level: 'mixed',
}

export interface ExamSession {
  id: string
  title: string
  questions: ExamQuestion[]
  answers: Record<string, number | string>
  flagged: string[]
  index: number
  startedAt: number
  deadline: number
}

interface SessionOptions {
  title?: string
  minutes?: number
  id?: string
  now?: number
}

export interface ExamProgress {
  index?: number
  answer?: { id: string; value: string | number | null }
  flag?: { id: string; value: boolean }
}

export interface SectionScore {
  points: number | null
  maxPoints: number
  correct: number
  incorrect: number
  unanswered: number
  pending: number
}

export interface ExamScore {
  objective: number
  objectiveMax: number
  subjective: number | null
  subjectiveMax: number
  total: number | null
  maxPoints: number
  sections: Record<ExamSection, SectionScore>
  correct: number
  incorrect: number
  unanswered: number
}

export interface ExamResult {
  id: string
  session: ExamSession
  submittedAt: number
  elapsedMs: number
  selfGrades: Record<string, number>
  score: ExamScore
}

export function isWritten(section: ExamSection): boolean {
  return section === 'translation' || section === 'writing'
}

export function safeId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && !(value in Object.prototype) && value !== 'prototype'
}

export function isExamSection(value: unknown): value is ExamSection {
  return typeof value === 'string' && (EXAM_SECTIONS as readonly string[]).includes(value)
}

export function isLevel(value: unknown): value is Level {
  return value === 'N5' || value === 'N4'
}

function nonemptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function textList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every(nonemptyText)
}

export function isExamQuestion(value: unknown): value is ExamQuestion {
  if (!value || typeof value !== 'object') return false
  const question = value as Partial<ExamQuestion>
  if (!safeId(question.id) || !isExamSection(question.section) || !isLevel(question.level)
    || !nonemptyText(question.prompt) || !nonemptyText(question.explanation)
    || (question.passage !== undefined && !nonemptyText(question.passage))
    || (question.sourceId !== undefined && !safeId(question.sourceId))) return false
  if (isWritten(question.section)) {
    return question.options === undefined && question.answer === undefined
      && textList(question.models) && textList(question.checklist)
  }
  const { options, answer } = question
  return textList(options) && options.length >= 2 && new Set(options).size === options.length
    && typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer < options.length
    && (question.models === undefined || textList(question.models))
    && (question.checklist === undefined || textList(question.checklist))
}

function shuffled<T>(values: readonly T[], rng: () => number): T[] {
  const result = [...values]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const pick = Math.floor(rng() * (index + 1))
    if (!Number.isInteger(pick) || pick < 0 || pick > index) {
      throw new Error('Nguồn ngẫu nhiên phải trả về số từ 0 đến dưới 1.')
    }
    const previous = result[index]
    result[index] = result[pick]
    result[pick] = previous
  }
  return result
}

export function shuffleOptions(question: ExamQuestion, rng = Math.random): ExamQuestion {
  const { options, answer } = question
  if (!options || answer === undefined) return { ...question }
  const positions = shuffled([...options.keys()], rng)
  return {
    ...question,
    options: positions.map(position => options[position]),
    answer: positions.indexOf(answer),
  }
}

function validMinutes(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 240
}

function validateQuestions(questions: readonly ExamQuestion[]): void {
  if (!questions.length || questions.some(question => !isExamQuestion(question))
    || new Set(questions.map(question => question.id)).size !== questions.length) {
    throw new Error('Đề thi phải có câu hỏi hợp lệ và mã câu hỏi duy nhất.')
  }
}

export function generateExam(
  pool: readonly ExamQuestion[],
  config: ExamConfig = DEFAULT_EXAM_CONFIG,
  rng = Math.random,
): ExamQuestion[] {
  validateQuestions(pool)
  if (!validMinutes(config.minutes) || (config.level !== 'mixed' && !isLevel(config.level))
    || EXAM_SECTIONS.some(section => !Number.isInteger(config.counts[section]) || config.counts[section] < 0)
    || EXAM_SECTIONS.every(section => config.counts[section] === 0)) {
    throw new Error('Chọn thời lượng từ 1 đến 240 phút và ít nhất một câu hỏi.')
  }
  return EXAM_SECTIONS.flatMap(section => {
    const count = config.counts[section]
    if (!count) return []
    const eligible = pool.filter(question =>
      question.section === section && (config.level === 'mixed' || question.level === config.level))
    if (eligible.length < count) {
      throw new Error(`Kho câu hỏi phần ${section} chỉ có ${eligible.length}/${count} câu đã chọn.`)
    }
    const ordered = shuffled(eligible, rng)
    const selection = config.level === 'mixed' ? balancedSelection(ordered, count) : ordered.slice(0, count)
    return selection.map(question => shuffleOptions(question, rng))
  })
}

function balancedSelection(questions: ExamQuestion[], count: number): ExamQuestion[] {
  const perLevel = Math.floor(count / 2)
  const n5 = questions.filter(question => question.level === 'N5').slice(0, perLevel)
  const n4 = questions.filter(question => question.level === 'N4').slice(0, perLevel)
  const selected = new Set([...n5, ...n4])
  for (const question of questions) {
    if (selected.size === count) break
    selected.add(question)
  }
  return questions.filter(question => selected.has(question))
}

export function createExamSession(
  questions: readonly ExamQuestion[],
  {
    title = 'Thi thử FSOFT', minutes = DEFAULT_EXAM_CONFIG.minutes, id = globalThis.crypto.randomUUID(), now = Date.now(),
  }: SessionOptions = {},
): ExamSession {
  validateQuestions(questions)
  if (!validMinutes(minutes) || !safeId(id) || !nonemptyText(title) || !Number.isSafeInteger(now) || now < 0) {
    throw new Error('Thông tin phiên thi không hợp lệ.')
  }
  return {
    id, title, questions: structuredClone([...questions]), answers: {}, flagged: [], index: 0,
    startedAt: now, deadline: now + minutes * 60_000,
  }
}

export function validAnswer(question: ExamQuestion, answer: unknown): answer is number | string {
  if (isWritten(question.section)) return typeof answer === 'string'
  return typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer < (question.options?.length ?? 0)
}

export function hasAnswer(session: ExamSession, question: ExamQuestion): boolean {
  const answer = session.answers[question.id]
  return validAnswer(question, answer) && (typeof answer !== 'string' || answer.trim().length > 0)
}

export function countUnanswered(session: ExamSession): number {
  return session.questions.filter(question => !hasAnswer(session, question)).length
}

function rounded(points: number): number {
  return Math.round((points + Number.EPSILON) * 100) / 100
}

function gradeFor(question: ExamQuestion, selfGrades: Record<string, number>): number | undefined {
  const grade = selfGrades[question.id]
  return Number.isFinite(grade) && grade >= 0 && grade <= 1 ? grade : undefined
}

// Each active section keeps its published weight. Sections omitted from a custom
// drill have no points available, and the result exposes the adjusted maximum.
export function scoreExam(session: ExamSession, selfGrades: Record<string, number> = {}): ExamScore {
  let objective = 0
  let objectiveMax = 0
  let subjective = 0
  let subjectiveMax = 0
  let correct = 0
  let incorrect = 0
  let unanswered = 0
  let pending = 0
  const sections = {} as Record<ExamSection, SectionScore>

  for (const section of EXAM_SECTIONS) {
    const questions = session.questions.filter(question => question.section === section)
    const written = isWritten(section)
    const scores: SectionScore = {
      points: 0, maxPoints: questions.length ? EXAM_POINTS[section] : 0,
      correct: 0, incorrect: 0, unanswered: 0, pending: 0,
    }
    let earned = 0
    for (const question of questions) {
      const answer = session.answers[question.id]
      if (!hasAnswer(session, question)) {
        scores.unanswered += 1
      } else if (written) {
        const grade = gradeFor(question, selfGrades)
        if (grade === undefined) scores.pending += 1
        else earned += grade
      } else if (answer === question.answer) {
        scores.correct += 1
        earned += 1
      } else {
        scores.incorrect += 1
      }
    }
    const points = questions.length ? earned / questions.length * scores.maxPoints : 0
    scores.points = scores.pending ? null : rounded(points)
    sections[section] = scores
    if (written) {
      subjective += points
      subjectiveMax += scores.maxPoints
    } else {
      objective += points
      objectiveMax += scores.maxPoints
    }
    correct += scores.correct
    incorrect += scores.incorrect
    unanswered += scores.unanswered
    pending += scores.pending
  }
  return {
    objective: rounded(objective), objectiveMax, subjective: pending ? null : rounded(subjective), subjectiveMax,
    total: pending ? null : rounded(objective + subjective), maxPoints: objectiveMax + subjectiveMax,
    sections, correct, incorrect, unanswered,
  }
}

export function countdown(deadline: number, now = Date.now()) {
  const remainingMs = Math.max(0, deadline - now)
  const seconds = Math.ceil(remainingMs / 1_000)
  const minutesLabel = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secondsLabel = String(seconds % 60).padStart(2, '0')
  const warning = seconds === 0 ? null : seconds <= 60 ? 1 : seconds <= 300 ? 5 : seconds <= 600 ? 10 : null
  return { remainingMs, seconds, label: `${minutesLabel}:${secondsLabel}`, warning, expired: seconds === 0 }
}
