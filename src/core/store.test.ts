import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createExamSession } from './exam'
import type { ExamQuestion } from './exam'
import type { AnswerRecord } from './review'
import { learningDay } from './time'

const questions: ExamQuestion[] = [
  {
    id: 'kanji-yama', section: 'kanji', level: 'N5', prompt: '山の読み方は？',
    options: ['やま', 'かわ', 'むら', 'まち'], answer: 0, explanation: '山 đọc là やま (núi).',
  },
  {
    id: 'writing-sport', section: 'writing', level: 'N5', prompt: 'どんなスポーツが好きですか。',
    explanation: '～が好きです diễn tả điều mình thích.', models: ['サッカーが好きです。'], checklist: ['Nêu môn thể thao'],
  },
]

const answer: AnswerRecord = {
  id: 'kanji-yama', section: 'kanji', level: 'N5', prompt: '山の読み方は？',
  selected: 'かわ', expected: 'やま', explanation: '山 đọc là やま (núi).', correct: false,
}

beforeEach(async () => {
  const { useStudyStore } = await import('./store')
  await useStudyStore.getState().reset()
})

describe('IndexedDB study state', () => {
  it('restores progress, ruby preference, bookmarks and real activity after a fresh module loads', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    await Promise.all([
      study.reviewCard(answer, 'good'),
      study.updateSettings({ furigana: 'tap', name: 'Lan' }),
      study.toggleBookmark(answer.id),
      study.addStudyTime(42),
    ])
    vi.resetModules()
    const { useStudyStore: reloaded, hydrateStudyStore } = await import('./store')
    expect(reloaded.getState().ready).toBe(false)
    await hydrateStudyStore()
    const { ready, data, error } = reloaded.getState()
    expect(ready).toBe(true)
    expect(error).toBeNull()
    expect(data).toMatchObject({
      settings: { name: 'Lan', furigana: 'tap' }, bookmarks: [answer.id],
      progress: { [answer.id]: { rating: 'good', repetitions: 1 } },
      daily: { [learningDay()]: { reviewed: 1, seconds: 42, xp: 5 } }, xp: 5,
    })
  })

  it('deduplicates repeated XP grants and an idempotent review event in concurrent transactions', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    const now = Date.now()
    await Promise.all([
      study.reviewCard(answer, 'hard', now, 'same-click'),
      study.reviewCard(answer, 'hard', now, 'same-click'),
      study.reviewCard(answer, 'good', now),
      study.recordAnswer({ ...answer, correct: true }, now),
      study.recordAnswer({ ...answer, correct: true }, now),
    ])
    const { data } = useStudyStore.getState()
    expect(data.xp).toBe(8)
    expect(data.daily[learningDay(now)]).toMatchObject({ reviewed: 2, answered: 2, correct: 2, xp: 8 })
    expect(data.reviewHistory).toHaveLength(2)
  })

  it('saves each new error and resolves it after real practice', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    await study.recordAnswer(answer)
    await study.recordAnswer(answer)
    expect(useStudyStore.getState().data.mistakes[answer.id]).toMatchObject({
      wrongCount: 2, selected: 'かわ', expected: 'やま', resolved: false,
    })
    await study.recordAnswer({ ...answer, selected: 'やま', correct: true })
    await study.recordAnswer({ ...answer, selected: 'やま', correct: true })
    expect(useStudyStore.getState().data.mistakes[answer.id]).toMatchObject({ wrongCount: 2, resolved: true })
  })

  it('persists answer, flag and position independently then saves a single result for duplicate submissions', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    const session = createExamSession(questions, { id: 'persisted-exam' })
    await study.startExam(session)
    await Promise.all([
      study.saveExamProgress(session.id, { answer: { id: questions[0].id, value: 1 } }),
      study.saveExamProgress(session.id, { flag: { id: questions[0].id, value: true } }),
      study.saveExamProgress(session.id, { index: 1 }),
      study.saveExamProgress(session.id, { answer: { id: questions[1].id, value: 'サッカーが好きです。' } }),
    ])
    vi.resetModules()
    const { useStudyStore: reloaded, hydrateStudyStore } = await import('./store')
    await hydrateStudyStore()
    const saved = reloaded.getState().data.activeExam
    expect(saved).toMatchObject({
      index: 1, deadline: session.deadline, flagged: [questions[0].id],
      answers: { [questions[0].id]: 1, [questions[1].id]: 'サッカーが好きです。' },
    })
    const active = reloaded.getState()
    const [first, second] = await Promise.all([active.submitExam(session.id), active.submitExam(session.id)])
    expect(first).toEqual(second)
    expect(first?.score).toMatchObject({ objective: 0, incorrect: 1, total: null })
    const result = await active.gradeExam(session.id, { [questions[1].id]: 1 })
    expect(result?.score.total).toBe(15)
    expect(reloaded.getState().data).toMatchObject({
      xp: 30, activeExam: null, mistakes: { [questions[0].id]: { wrongCount: 1 } },
      daily: { [learningDay()]: { examCount: 1, answered: 2, correct: 0 } },
    })
    expect(reloaded.getState().data.exams).toHaveLength(1)
  })

  it('submits at the absolute deadline and refuses post-deadline answer edits', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    const session = createExamSession(questions, { id: 'expired-exam', minutes: 1 })
    await study.startExam(session)
    await study.saveExamProgress(session.id, { answer: { id: questions[0].id, value: 0 } }, session.deadline)
    const result = useStudyStore.getState().data.exams[0]
    expect(result).toMatchObject({
      submittedAt: session.deadline, elapsedMs: 60_000, session: { answers: {} },
      score: { objective: 0, unanswered: 2 },
    })
  })

  it('automatically submits an expired exam during reload', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    const now = Date.now() - 120_000
    const session = createExamSession(questions, { id: 'reload-expired', minutes: 1, now })
    await study.startExam(session)
    await study.saveExamProgress(session.id, { answer: { id: questions[0].id, value: 0 } }, now + 1)
    vi.resetModules()
    const { useStudyStore: reloaded, hydrateStudyStore } = await import('./store')
    await hydrateStudyStore()
    const { data } = reloaded.getState()
    expect(data.activeExam).toBeNull()
    expect(data.exams[0]).toMatchObject({ id: session.id, submittedAt: session.deadline, score: { objective: 15 } })
  })

  it('submits when the browser deadline elapses without a mounted exam page', async () => {
    const { useStudyStore } = await import('./store')
    vi.stubGlobal('window', {})
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
    try {
      const session = createExamSession(questions, { id: 'background-expiry', minutes: 1 })
      await useStudyStore.getState().startExam(session)
      const submission = new Promise<void>(resolve => {
        const unsubscribe = useStudyStore.subscribe(state => {
          if (state.data.exams.some(exam => exam.id === session.id)) {
            unsubscribe()
            resolve()
          }
        })
      })
      await vi.advanceTimersByTimeAsync(60_000)
      await submission
      expect(useStudyStore.getState().data.activeExam).toBeNull()
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })

  it('validates before replacing its current snapshot and restores a valid JSON backup', async () => {
    const { useStudyStore } = await import('./store')
    const study = useStudyStore.getState()
    await study.toggleBookmark(answer.id)
    const backup = study.exportBackup()
    await expect(study.importBackup('{"garbled":true}')).rejects.toThrow()
    expect(useStudyStore.getState().data.bookmarks).toEqual([answer.id])
    await study.reset()
    expect(useStudyStore.getState().data.bookmarks).toEqual([])
    await study.importBackup(backup)
    expect(useStudyStore.getState().data.bookmarks).toEqual([answer.id])
  })
})
