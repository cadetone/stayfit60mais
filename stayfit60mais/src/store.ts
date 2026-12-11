import type { Db, Lesson, Role, Session, User } from './types'
import { hashPassword, startOfWeek, uid } from './utils'

export const DB_KEY = 'stayfit60_db_v1'
export const SESSION_KEY = 'stayfit60_session'
export const THEME_KEY = 'stayfit60-theme'
export const FONT_KEY = 'stayfit60-font-size'
export const ADMIN_EMAIL = 'admin@admin.com'
export const TREINO_EMAIL = 'treino@treino.com'
export const DEMO_EMAIL = 'demo@stayfit60.com'
export const DEMO_PASSWORD = 'demo123'

const DEMO_LESSONS: Omit<Lesson, 'createdAt'>[] = [
  {
    id: 'demo-forca',
    title: 'Força para o dia a dia (demonstração)',
    description: 'Exercícios de força com apoio de cadeira, para subir escadas e carregar as compras com mais segurança.',
    durationMin: 30,
    level: 'Iniciante',
    category: 'Força',
    videoUrl: '',
  },
  {
    id: 'demo-equilibrio',
    title: 'Equilíbrio e estabilidade (demonstração)',
    description: 'Treino de equilíbrio com apoio firme, para andar com mais confiança e menos risco de queda.',
    durationMin: 30,
    level: 'Iniciante',
    category: 'Equilíbrio',
    videoUrl: '',
  },
  {
    id: 'demo-flexibilidade',
    title: 'Flexibilidade leve (demonstração)',
    description: 'Alongamentos suaves para soltar o corpo, ombros e pernas, no seu ritmo.',
    durationMin: 30,
    level: 'Iniciante',
    category: 'Flexibilidade',
    videoUrl: '',
  },
  {
    id: 'demo-mobilidade',
    title: 'Mobilidade e autonomia (demonstração)',
    description: 'Movimentos para as articulações, para se levantar, sentar e se virar com mais facilidade.',
    durationMin: 30,
    level: 'Iniciante',
    category: 'Mobilidade',
    videoUrl: '',
  },
]

/**
 * Garante a conta demonstração de aluno, as 4 aulas de exemplo (uma por
 * categoria), o programa de segunda a sexta e 60 minutos de progresso nesta
 * semana — 2 aulas feitas (segunda e hoje). Idempotente: rodar de novo não
 * duplica nada, porque tudo é procurado por id/e-mail antes de criar.
 */
export function ensureDemo(db: Db): Db {
  const now = new Date()
  let demo = db.users.find((u) => u.email.toLowerCase() === DEMO_EMAIL)
  if (!demo) {
    demo = {
      id: uid(),
      name: 'Aluno demonstração',
      email: DEMO_EMAIL,
      passwordHash: hashPassword(DEMO_PASSWORD),
      phone: '',
      birthDate: '',
      role: 'aluno',
      createdAt: now.toISOString(),
    }
    db.users.push(demo)
  }
  for (const l of DEMO_LESSONS) {
    if (!db.lessons.some((x) => x.id === l.id)) {
      db.lessons.push({ ...l, createdAt: now.toISOString() })
    }
  }
  // Programa de segunda a sexta com as aulas de demonstração, só se o
  // programa ainda estiver vazio (não apaga o programa do professor).
  const programBuilt = db.program.some((p) => p.lessonId)
  if (!programBuilt) {
    const byDay: Record<number, string> = {
      0: 'demo-forca',
      1: 'demo-equilibrio',
      2: 'demo-flexibilidade',
      3: 'demo-mobilidade',
      4: 'demo-forca',
    }
    db.program = [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({
      dayIndex,
      lessonId: byDay[dayIndex] || null,
    }))
  }
  // 60 minutos nesta semana: Força na segunda e Equilíbrio hoje
  // (se hoje for segunda, a segunda aula cai na terça).
  const monday = startOfWeek(now)
  const todayIdx = (now.getDay() + 6) % 7
  const secondDay = new Date(monday)
  secondDay.setDate(monday.getDate() + (todayIdx === 0 ? 1 : todayIdx))
  const marks: { lessonId: string; date: Date }[] = [
    { lessonId: 'demo-forca', date: monday },
    { lessonId: 'demo-equilibrio', date: secondDay },
  ]
  for (const m of marks) {
    const d = new Date(m.date)
    d.setHours(10, 0, 0, 0)
    const stamp = d.toISOString()
    if (!db.progress.some((p) => p.userId === demo!.id && p.lessonId === m.lessonId)) {
      db.progress.push({ userId: demo.id, lessonId: m.lessonId, completedAt: stamp })
    }
  }
  return db
}

function emptyDb(): Db {
  return {
    users: [],
    lessons: [],
    progress: [],
    program: [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({ dayIndex, lessonId: null })),
    settings: { monthlyPrice: '', quarterlyPrice: '', whatsapp: '' },
  }
}

/** Cria o banco local e as contas de demonstração "treino" e "demo". Catálogo começa vazio, fora as aulas de demonstração. */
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
  return ensureDemo(db)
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
    // Garante as contas de demonstração treino e demo (aluno completo).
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
    ensureDemo(parsed)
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
