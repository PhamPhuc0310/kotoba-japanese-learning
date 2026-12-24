import type { ExamResult, ExamSession } from './exam'
import type { CardProgress, Mistake, ReviewEntry } from './review'

export const SCHEMA_VERSION = 1

export interface StudyProfile {
  hometown: string
  residence: string
  university: string
  major: string
  interests: string
  goals: string
}

export interface StudySettings {
  name: string
  examDate: string
  dailyMinutes: number
  furigana: 'always' | 'tap' | 'off'
  motion: boolean
  theme: 'light' | 'dark' | 'system'
  studyMode: 'sprint' | 'long-term'
  profile: StudyProfile
}

export interface DailyActivity {
  seconds: number
  reviewed: number
  answered: number
  correct: number
  examCount: number
  xp: number
}

export interface StudyData {
  settings: StudySettings
  progress: Record<string, CardProgress>
  completed: Record<string, number>
  reviewHistory: ReviewEntry[]
  bookmarks: string[]
  mistakes: Record<string, Mistake>
  daily: Record<string, DailyActivity>
  exams: ExamResult[]
  activeExam: ExamSession | null
  xp: number
  xpEvents: Record<string, number>
  recentItem: string | null
}

export interface StorageEnvelope {
  schemaVersion: number
  data: StudyData
}

export function createStudyData(): StudyData {
  return {
    settings: {
      name: '',
      examDate: '2026-12-28',
      dailyMinutes: 60,
      furigana: 'always',
      motion: true,
      theme: 'system',
      studyMode: 'sprint',
      profile: { hometown: '', residence: '', university: '', major: '', interests: '', goals: '' },
    },
    progress: {},
    completed: {},
    reviewHistory: [],
    bookmarks: [],
    mistakes: {},
    daily: {},
    exams: [],
    activeExam: null,
    xp: 0,
    xpEvents: {},
    recentItem: null,
  }
}

export function emptyDaily(): DailyActivity {
  return { seconds: 0, reviewed: 0, answered: 0, correct: 0, examCount: 0, xp: 0 }
}
