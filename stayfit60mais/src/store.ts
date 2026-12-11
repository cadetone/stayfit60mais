import type { Db, Role, Session, User } from './types'
import { hashPassword, uid } from './utils'

export const DB_KEY = 'stayfit60_db_v1'
export const SESSION_KEY = 'stayfit60_session'
export const THEME_KEY = 'stayfit60-theme'
export const FONT_KEY = 'stayfit60-font-size'
export const ADMIN_EMAIL = 'admin@admin.com'
export const TREINO_EMAIL = 'treino@treino.com'

function emptyDb(): Db {
  return {
    users: [],
    lessons: [],
    progress: [],
    program: [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({ dayIndex, lessonId: null })),
    settings: { monthlyPrice: '', quarterlyPrice: '', whatsapp: '' },
  }
}

/** Cria o banco local e a conta de demonstração "treino". Catálogo começa vazio. */
export function seedDb(): Db {
  const db = emptyDb()
  db.users.push({
    id: uid(),
    name: 'Treino',
    email: TREINO_EMAIL,
    passwordHash: hashPassword('treino123'),
    phone: '',
    birthDate: '',
    role: 'treino',
    createdAt: new Date().toISOString(),
  })
  return db
}

export function loadDb(): Db {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) {
      const db = seedDb()
      localStorage.setItem(DB_KEY, JSON.stringify(db))
      return db
    }
    const parsed = JSON.parse(raw) as Db
    if (!parsed.users) return seedDb()
    if (!parsed.program || parsed.program.length !== 7) {
      parsed.program = [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({ dayIndex, lessonId: null }))
    }
    if (!parsed.settings) parsed.settings = { monthlyPrice: '', quarterlyPrice: '', whatsapp: '' }
    // Garante a conta de demonstração treino.
    if (!parsed.users.some((u) => u.email.toLowerCase() === TREINO_EMAIL)) {
      parsed.users.push({
        id: uid(),
        name: 'Treino',
        email: TREINO_EMAIL,
        passwordHash: hashPassword('treino123'),
        phone: '',
        birthDate: '',
        role: 'treino',
        createdAt: new Date().toISOString(),
      })
    }
    return parsed
  } catch {
    return seedDb()
  }
}

export function saveDb(db: Db): void {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // Armazenamento cheio ou indisponível: o app continua em memória.
  }
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Session
    if (new Date(s.expiresAt).getTime() < Date.now()) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return s
  } catch {
    return null
  }
}

export function saveSession(userId: string): void {
  const expires = new Date()
  expires.setDate(expires.getDate() + 30)
  const s: Session = { userId, expiresAt: expires.toISOString() }
  localStorage.setItem(SESSION_KEY, JSON.stringify(s))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

/**
 * Papel efetivo: admin@admin.com é sempre Administrador, pelo e-mail,
 * mesmo que a conta seja recriada ou a senha trocada.
 */
export function effectiveRole(user: User): Role {
  if (user.email.toLowerCase() === ADMIN_EMAIL) return 'admin'
  return user.role
}

export function canTeach(user: User | null): boolean {
  if (!user) return false
  const r = effectiveRole(user)
  return r === 'professor' || r === 'admin'
}

export function roleLabel(role: Role): string {
  if (role === 'admin') return 'Administrador'
  if (role === 'professor') return 'Professor'
  if (role === 'treino') return 'Treino'
  return 'Aluno'
}
