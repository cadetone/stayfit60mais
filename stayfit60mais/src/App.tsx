import { useEffect, useState } from 'react'
import Auth from './components/Auth'
import Controls from './components/Controls'
import Program from './components/Program'
import { ProgressRing, SafetyWarning } from './components/Shared'
import Student from './components/Student'
import Teacher from './components/Teacher'
import { canTeach, clearSession, effectiveRole, loadDb, loadSession, roleLabel, saveDb, saveSession, FONT_KEY, THEME_KEY } from './store'
import type { Db, Lesson, User } from './types'
import { toEmbedUrl } from './utils'

type View = 'aulas' | 'programa' | 'professor'

export default function App() {
  const [db, setDb] = useState<Db>(() => loadDb())
  const [user, setUser] = useState<User | null>(() => {
    const s = loadSession()
    if (!s) return null
    const d = loadDb()
    return d.users.find((u) => u.id === s.userId) || null
  })
  const [view, setView] = useState<View>('aulas')
  const [notice, setNotice] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light'
    } catch { return 'light' }
  })
  const [fontLevel, setFontLevel] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem(FONT_KEY))
      return Number.isNaN(v) ? 1 : Math.max(0, Math.min(3, v))
    } catch { return 1 }
  })

  useEffect(() => { saveDb(db) }, [db])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', String(fontLevel))
    try { localStorage.setItem(FONT_KEY, String(fontLevel)) } catch { /* ignore */ }
  }, [fontLevel])

  const role = user ? effectiveRole(user) : null
  const isTreino = role === 'treino'

  function login(u: User) {
    setUser(u)
    saveSession(u.id)
    setView('aulas')
    setNotice('')
  }

  function register(u: User) {
    setDb((prev) => ({ ...prev, users: [...prev.users, u] }))
    login(u)
  }

  function logout() {
    clearSession()
    setUser(null)
    setView('aulas')
  }

  function completeLesson(lessonId: string) {
    if (!user) return
    setDb((prev) => {
      if (prev.progress.some((p) => p.userId === user.id && p.lessonId === lessonId)) return prev
      return { ...prev, progress: [...prev.progress, { userId: user.id, lessonId, completedAt: new Date().toISOString() }] }
    })
  }

  function guardTeach(): boolean {
    if (!canTeach(user)) {
      setNotice('Apenas o professor pode fazer isso.')
      return false
    }
    setNotice('')
    return true
  }

  function saveLesson(lesson: Lesson) {
    if (!guardTeach()) return
    setDb((prev) => {
      const exists = prev.lessons.some((l) => l.id === lesson.id)
      return {
        ...prev,
        lessons: exists ? prev.lessons.map((l) => (l.id === lesson.id ? lesson : l)) : [...prev.lessons, lesson],
      }
    })
  }

  function deleteLesson(lessonId: string) {
    if (!guardTeach()) return
    setDb((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== lessonId),
      progress: prev.progress.filter((p) => p.lessonId !== lessonId),
      program: prev.program.map((p) => (p.lessonId === lessonId ? { ...p, lessonId: null } : p)),
    }))
  }

  function moveLesson(lessonId: string, dir: -1 | 1) {
    if (!guardTeach()) return
    setDb((prev) => {
      const idx = prev.lessons.findIndex((l) => l.id === lessonId)
      const next = idx + dir
      if (idx < 0 || next < 0 || next >= prev.lessons.length) return prev
      const lessons = [...prev.lessons]
      const [item] = lessons.splice(idx, 1)
      lessons.splice(next, 0, item)
      return { ...prev, lessons }
    })
  }

  function saveProgram(dayIndex: number, lessonId: string | null) {
    if (!guardTeach()) return
    setDb((prev) => ({
      ...prev,
      program: prev.program.map((p) => (p.dayIndex === dayIndex ? { ...p, lessonId } : p)),
    }))
  }

  function saveSettings(monthlyPrice: string, quarterlyPrice: string, whatsapp: string) {
    if (!guardTeach()) return
    setDb((prev) => ({ ...prev, settings: { monthlyPrice, quarterlyPrice, whatsapp } }))
  }

  if (!user) {
    return (
      <div className="app">
        <header className="topbar">
          <div className="brand"><img src="/logo-stayfit60.png" className="brand-logo brand-logo--light" alt="StayFit60+ — Mais movimento. Mais vida." /><img src="/logo-stayfit60-dark.png" className="brand-logo brand-logo--dark" alt="" aria-hidden="true" /><small>Treino funcional para 60+</small></div>
          <Controls theme={theme} onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')} fontLevel={fontLevel} onFontChange={setFontLevel} />
        </header>
        <Auth db={db} onLogin={login} onRegister={register} />
      </div>
    )
  }

  if (isTreino) {
    return (
      <div className="app app--treino">
        <header className="topbar">
          <div className="brand"><img src="/logo-stayfit60.png" className="brand-logo brand-logo--light" alt="StayFit60+ — Mais movimento. Mais vida." /><img src="/logo-stayfit60-dark.png" className="brand-logo brand-logo--dark" alt="" aria-hidden="true" /><small>Treino funcional para 60+</small></div>
          <Controls theme={theme} onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')} fontLevel={fontLevel} onFontChange={setFontLevel} />
        </header>
        <div className="row space">
          <p><strong>Olá, {user.name.split(' ')[0]}</strong> <span className="badge">Treino</span></p>
          <button type="button" className="btn secondary" onClick={logout}>Sair</button>
        </div>
        <TreinoScreen db={db} user={user} onComplete={completeLesson} />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><img src="/logo-stayfit60.png" className="brand-logo brand-logo--light" alt="StayFit60+ — Mais movimento. Mais vida." /><img src="/logo-stayfit60-dark.png" className="brand-logo brand-logo--dark" alt="" aria-hidden="true" /><small>Treino funcional para 60+</small></div>
        <Controls theme={theme} onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')} fontLevel={fontLevel} onFontChange={setFontLevel} />
      </header>
      <div className="row space">
        <p>
          <strong>Olá, {user.name.split(' ')[0]}</strong>{' '}
          <span className="badge">{role ? roleLabel(role) : ''}</span>
        </p>
        <button type="button" className="btn secondary" onClick={logout}>Sair</button>
      </div>
      {notice && <p className="error" role="alert">{notice}</p>}

      {view === 'aulas' && (
        <Student db={db} user={user} onComplete={completeLesson} onOpenProgram={() => setView('programa')} />
      )}
      {view === 'programa' && (
        <Program
          db={db}
          user={user}
          onOpenLesson={(lessonId) => {
            // Abre a aula na aba de aulas: rola até ela via âncora simples.
            setView('aulas')
            setTimeout(() => {
              const el = document.getElementById(`lesson-${lessonId}`)
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }, 100)
          }}
        />
      )}
      {view === 'professor' && canTeach(user) && (
        <Teacher
          db={db}
          onSaveLesson={saveLesson}
          onDeleteLesson={deleteLesson}
          onMoveLesson={moveLesson}
          onSaveProgram={saveProgram}
          onSaveSettings={saveSettings}
        />
      )}

      <nav className="bottomnav" aria-label="Menu principal">
        <div className="bottomnav-inner">
          <button type="button" className={view === 'aulas' ? 'active' : ''} onClick={() => setView('aulas')}>
            🏠 Minhas aulas
          </button>
          <button type="button" className={view === 'programa' ? 'active' : ''} onClick={() => setView('programa')}>
            📅 Programa
          </button>
          {canTeach(user) && (
            <button type="button" className={view === 'professor' ? 'active' : ''} onClick={() => setView('professor')}>
              👨‍🏫 Área do professor
            </button>
          )}
        </div>
      </nav>
    </div>
  )
}

/** Tela exclusiva do usuário "treino": só treino, sem menu, programa ou assinatura. */
function TreinoScreen({ db, user, onComplete }: { db: Db; user: User; onComplete: (lessonId: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const doneIds = new Set(db.progress.filter((p) => p.userId === user.id).map((p) => p.lessonId))
  const doneCount = db.lessons.filter((l) => doneIds.has(l.id)).length
  const percent = db.lessons.length === 0 ? 0 : (doneCount / db.lessons.length) * 100
  const openLesson = openId ? db.lessons.find((l) => l.id === openId) || null : null

  if (openLesson) {
    const embed = toEmbedUrl(openLesson.videoUrl)
    return (
      <div>
        <button type="button" className="btn ghost" onClick={() => setOpenId(null)}>← Voltar para os treinos</button>
        <h1>{openLesson.title}</h1>
        <div>
          <span className="badge">{openLesson.category}</span>
          <span className="badge">{openLesson.durationMin} min</span>
          <span className="badge">{openLesson.level}</span>
          {doneIds.has(openLesson.id) && <span className="badge done">Feito ✓</span>}
        </div>
        <p>{openLesson.description}</p>
        <SafetyWarning />
        {embed ? (
          <div className="video-wrap">
            <iframe src={embed} title={openLesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : (
          <p className="muted">O vídeo desta aula ainda não foi publicado pelo professor.</p>
        )}
        {!doneIds.has(openLesson.id) && (
          <button type="button" className="btn block" onClick={() => onComplete(openLesson.id)}>
            Terminei esta aula
          </button>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="hero">
        <h1>Seu treino de hoje</h1>
        <p>Escolha uma aula e treine no seu ritmo, em casa.</p>
      </div>
      <SafetyWarning />
      <div className="card">
        <div className="ring-wrap">
          <ProgressRing percent={percent} label={`${doneCount} de ${db.lessons.length} aulas concluídas`} />
          <p><strong>{doneCount} de {db.lessons.length} aulas concluídas</strong></p>
        </div>
      </div>
      <h2>Treinos</h2>
      {db.lessons.length === 0 ? (
        <p className="empty">As aulas ainda estão sendo preparadas pelo professor.</p>
      ) : (
        db.lessons.map((lesson) => (
          <div className="card" key={lesson.id}>
            <div className="lesson-title">{lesson.title}</div>
            <div>
              <span className="badge">{lesson.category}</span>
              <span className="badge">{lesson.durationMin} min</span>
              <span className="badge">{lesson.level}</span>
              {doneIds.has(lesson.id) && <span className="badge done">Feito ✓</span>}
            </div>
            <p className="muted">{lesson.description}</p>
            <button type="button" className="btn" onClick={() => setOpenId(lesson.id)}>Assistir aula</button>
          </div>
        ))
      )}
    </div>
  )
}
