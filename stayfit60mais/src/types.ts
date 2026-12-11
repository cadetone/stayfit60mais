export type Role = 'aluno' | 'professor' | 'admin' | 'treino'
export type Category = 'Força' | 'Equilíbrio' | 'Flexibilidade' | 'Mobilidade'
export type Level = 'Iniciante' | 'Intermediário' | 'Avançado'

export interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  phone: string
  birthDate: string
  role: Role
  createdAt: string
}

export interface Lesson {
  id: string
  title: string
  description: string
  durationMin: number
  level: Level
  category: Category
  videoUrl: string
  createdAt: string
}

export interface ProgressEntry {
  userId: string
  lessonId: string
  completedAt: string
}

export interface ProgramDay {
  /** 0 = segunda, 6 = domingo */
  dayIndex: number
  lessonId: string | null
}

export interface Settings {
  monthlyPrice: string
  quarterlyPrice: string
  whatsapp: string
}

export interface Db {
  users: User[]
  lessons: Lesson[]
  progress: ProgressEntry[]
  program: ProgramDay[]
  settings: Settings
}

export interface Session {
  userId: string
  expiresAt: string
}

export const CATEGORIES: Category[] = ['Força', 'Equilíbrio', 'Flexibilidade', 'Mobilidade']
export const LEVELS: Level[] = ['Iniciante', 'Intermediário', 'Avançado']
export const WEEKDAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
export const WEEKDAYS_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
export const WEEKLY_GOAL_MIN = 150
