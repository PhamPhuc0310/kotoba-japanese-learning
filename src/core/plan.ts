import { EXAM_SECTIONS, isWritten } from './exam'
import type { ExamSection, Level } from './exam'
import type { StudyItem } from './review'
import type { StudyData } from './state'
import { addDays, daysUntilExam, learningDay } from './time'

const SECTION_LABELS: Record<ExamSection, string> = {
  vocab: 'Từ vựng', kanji: 'Kanji', grammar: 'Ngữ pháp', reading: 'Đọc hiểu',
  translation: 'Dịch thuật', writing: 'Tự luận',
}

const MINUTES_PER_ITEM: Record<ExamSection, number> = {
  vocab: 1, kanji: 2, grammar: 4, reading: 6, translation: 4, writing: 5,
}

export interface PlanItem extends StudyItem {
  label?: string
}

export interface PlanTask {
  id: string
  section?: ExamSection
  level?: Level
  kind: 'study' | 'review' | 'exam'
  title: string
  minutes: number
  itemIds: string[]
}

export interface PlanDay {
  date: string
  tasks: PlanTask[]
}

export interface StudyPlan {
  mode: 'sprint' | 'long-term'
  daysLeft: number
  days: PlanDay[]
  weakSections: ExamSection[]
}

export function getWeakSections(data: StudyData): ExamSection[] {
  const weakness = EXAM_SECTIONS.map(section => {
    const performances = data.exams.slice(0, 5).flatMap(exam => {
      const skill = exam.score.sections[section]
      const attempted = skill.correct + skill.incorrect
      if (!isWritten(section) && attempted > 0) return [skill.incorrect / attempted]
      if (isWritten(section) && skill.maxPoints > 0 && skill.points !== null
        && exam.session.questions.some(question => question.section === section && question.id in exam.selfGrades)) {
        return [1 - skill.points / skill.maxPoints]
      }
      return []
    })
    const errorRate = performances.length ? performances.reduce((sum, value) => sum + value, 0) / performances.length : 0
    const unresolved = Object.values(data.mistakes).filter(mistake => mistake.section === section && !mistake.resolved)
    const repeats = unresolved.reduce((sum, mistake) => sum + mistake.wrongCount, 0)
    return { section, weight: errorRate + Math.min(1, repeats / 5) }
  })
  return weakness.filter(skill => skill.weight > 0).sort((left, right) => right.weight - left.weight)
    .map(skill => skill.section)
}

function reserveReview(data: StudyData, date: string, omitted: Set<string>, now: number): string[] {
  const mistakes = Object.values(data.mistakes).filter(mistake => !mistake.resolved)
    .sort((left, right) => right.wrongCount - left.wrongCount || right.lastWrongAt - left.lastWrongAt)
    .map(mistake => mistake.id)
  const due = Object.values(data.progress)
    .filter(card => card.dueAt <= now || (date > learningDay(now) && learningDay(card.dueAt) <= date))
    .sort((left, right) => left.dueAt - right.dueAt)
    .map(card => card.id)
  return [...new Set([...mistakes, ...due])].filter(id => !omitted.has(id))
}

function sortSections(
  weakSections: ExamSection[],
  sessionsBySection: Record<ExamSection, number>,
  stage: number,
): ExamSection[] {
  return [...EXAM_SECTIONS].sort((left, right) => {
    const priority = (section: ExamSection) => {
      const weak = weakSections.indexOf(section)
      const basics = section === 'vocab' || section === 'kanji' || section === 'grammar'
      return (weak < 0 ? 0 : 6 - weak) + (basics ? (1 - stage) * 2 : stage * 2) - sessionsBySection[section] * 3
    }
    return priority(right) - priority(left)
  })
}

export function buildStudyPlan(data: StudyData, inventory: readonly PlanItem[], now = Date.now()): StudyPlan {
  const today = learningDay(now)
  const daysLeft = daysUntilExam(data.settings.examDate, now)
  const mode = daysLeft >= 0 && data.settings.studyMode === 'sprint' ? 'sprint' : 'long-term'
  const length = mode === 'sprint' ? Math.max(1, Math.min(daysLeft, 365)) : 7
  const weakSections = getWeakSections(data)
  const studied = new Set<string>()
  const reviewed = new Set<string>()
  const sessionsBySection: Record<ExamSection, number> = {
    vocab: 0, kanji: 0, grammar: 0, reading: 0, translation: 0, writing: 0,
  }
  const available = inventory.filter(item => !(item.id in data.completed)
    && !['good', 'easy'].includes(data.progress[item.id]?.rating ?? ''))
  const days: PlanDay[] = []

  for (let offset = 0; offset < length; offset += 1) {
    const date = addDays(today, offset)
    let remaining = Math.max(0, data.settings.dailyMinutes - Math.floor((data.daily[date]?.seconds ?? 0) / 60))
    const tasks: PlanTask[] = []
    const addTask = (task: Omit<PlanTask, 'id'>) => {
      remaining -= task.minutes
      tasks.push({ id: `${date}-${tasks.length + 1}`, ...task })
    }

    const due = reserveReview(data, date, reviewed, now)
    if (remaining > 0 && due.length) {
      const minutes = Math.min(due.length * 2, Math.max(1, Math.floor(remaining / 3)))
      const itemIds = due.slice(0, Math.ceil(minutes / 2))
      itemIds.forEach(id => reviewed.add(id))
      addTask({ kind: 'review', title: 'Ôn câu sai và thẻ đến hạn', minutes, itemIds })
    }

    const daysToExam = daysLeft - offset
    const mock = mode === 'sprint'
      ? daysToExam === 1 || (daysToExam === 0 && data.exams.length === 0)
      : offset === 6
    if (mock && remaining >= 10) {
      const minutes = Math.min(60, remaining)
      addTask({ kind: 'exam', title: minutes === 60 ? 'Thi thử FSOFT' : 'Thi thử rút gọn', minutes, itemIds: [] })
    } else if (!data.exams.length && offset === 0 && remaining >= 25) {
      addTask({ kind: 'exam', title: 'Kiểm tra nhanh kỹ năng', minutes: Math.min(15, Math.floor(remaining / 3)), itemIds: [] })
    }

    const stage = length >= 2 ? offset / (length - 1) : 0.5
    for (const section of sortSections(weakSections, sessionsBySection, stage)) {
      const perItem = MINUTES_PER_ITEM[section]
      if (remaining < perItem) continue
      const preferredLevel: Level = mode === 'sprint' && stage < 0.5 ? 'N5' : 'N4'
      const candidates = available.filter(item => item.section === section && !studied.has(item.id))
      const level = candidates.some(item => item.level === preferredLevel)
        ? preferredLevel : preferredLevel === 'N5' ? 'N4' : 'N5'
      const budget = Math.min(remaining, Math.max(perItem, Math.ceil(data.settings.dailyMinutes / 3)))
      const selection = candidates.filter(item => item.level === level).slice(0, Math.floor(budget / perItem))
      if (!selection.length) continue
      const itemIds = selection.map(item => item.id)
      itemIds.forEach(id => studied.add(id))
      sessionsBySection[section] += 1
      addTask({ kind: 'study', section, level, title: `${SECTION_LABELS[section]} ${level}`, minutes: selection.length * perItem, itemIds })
    }

    if (remaining > 0 && inventory.length > 0 && !tasks.length) {
      const completed = inventory.filter(item => item.id in data.completed).slice(0, 5).map(item => item.id)
      if (completed.length) addTask({ kind: 'review', title: 'Củng cố kiến thức đã học', minutes: Math.min(remaining, 10), itemIds: completed })
    }
    days.push({ date, tasks })
  }
  return { mode, daysLeft, days, weakSections }
}
