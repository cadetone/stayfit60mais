import { useMemo, useState } from 'react'
import type { Category, Db, Lesson, User } from '../types'
import { CATEGORIES, WEEKDAYS, WEEKLY_GOAL_MIN } from '../types'
import { endOfWeek, formatMoney, startOfWeek, toEmbedUrl, whatsappLink, weekdayIndex } from '../utils'
import { ProgressRing, SafetyWarning } from './Shared'

interface Props {
  db: Db
  user: User
  onComplete: (lessonId: string) => void
  onOpenProgram: () => void
}

const PILLARS: { category: Category; text: string }[] = [
  { category: 'Força', text: 'Manter e ganhar músculo para as tarefas do dia a dia.' },
  { category: 'Equilíbrio', text: 'Mais estabilidade e menos risco de queda.' },
  { category: 'Flexibilidade', text: 'Alongar e soltar o corpo com leveza.' },
  { category: 'Mobilidade', text: 'Mover-se melhor, com mais autonomia.' },
]

export default function Student({ db, user, onComplete, onOpenProgram }: Props) {
  const [filter, setFilter] = useState<Category | 'Todas'>('Todas')
  const [openLesson, setOpenLesson] = useState<Lesson | null>(null)

  const myProgress = useMemo(
    () => db.progress.filter((p) => p.userId === user.id),
    [db.progress, user.id],
  )
  const doneIds = new Set(myProgress.map((p) => p.lessonId))
  const total = db.lessons.length
  const doneCount = db.lessons.filter((l) => doneIds.has(l.id)).length
  const percent = total === 0 ? 0 : (doneCount / total) * 100

  const weekStart = startOfWeek(new Date())
  const weekEnd = endOfWeek(new Date())
  const weekMinutes = myProgress
    .filter((p) => {
      const d = new Date(p.completedAt)
      return d >= weekStart && d <= weekEnd
    })
    .reduce((sum, p) => {
      const lesson = db.lessons.find((l) => l.id === p.lessonId)
      return sum + (lesson ? lesson.durationMin : 0)
    }, 0)
  const weekPercent = Math.min(100, (weekMinutes / WEEKLY_GOAL_MIN) * 100)

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const l of db.lessons) c[l.category] = (c[l.category] || 0) + 1
    return c
  }, [db.lessons])

  const filtered = filter === 'Todas' ? db.lessons : db.lessons.filter((l) => l.category === filter)
  const nextLesson = db.lessons.find((l) => !doneIds.has(l.id)) || db.lessons[0] || null

  const todayIdx = weekdayIndex(new Date())
  const todayProgram = db.program.find((p) => p.dayIndex === todayIdx)
  const todayLesson = todayProgram?.lessonId ? db.lessons.find((l) => l.id === todayProgram.lessonId) : null

  if (openLesson) {
    return (
      <LessonDetail
        lesson={openLesson}
        done={doneIds.has(openLesson.id)}
        onBack={() => setOpenLesson(null)}
        onComplete={() => onComplete(openLesson.id)}
      />
    )
  }

  return (
    <div>
      <div className="hero">
        <h1>Olá, {user.name.split(' ')[0]} 👋</h1>
        <p>Vamos treinar hoje? Escolha uma aula abaixo ou continue de onde parou.</p>
      </div>

      <SafetyWarning />

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Seu progresso</h2>
        <div className="ring-wrap">
          <ProgressRing percent={percent} label={`${doneCount} de ${total} aulas concluídas`} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <p>
              <strong>{doneCount} de {total} aulas concluídas</strong>
            </p>
            {nextLesson && (
              <button type="button" className="btn" onClick={() => setOpenLesson(nextLesson)}>
                Assistir agora
              </button>
            )}
            {!nextLesson && <p className="muted">As aulas ainda estão sendo preparadas pelo professor.</p>}
          </div>
        </div>
        <h3>Meta da semana: {WEEKLY_GOAL_MIN} minutos</h3>
        <div className="progress-bar" role="progressbar" aria-valuenow={Math.round(weekPercent)} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: `${weekPercent}%` }} />
        </div>
        <p className="muted">
          {weekMinutes} de {WEEKLY_GOAL_MIN} minutos nesta semana (segunda a domingo).
        </p>
      </div>

      <img
        src="/marca-mulher-halteres.webp"
        className="brand-band brand-band--560"
        alt="Senhora com mais de 60 anos treinando com halteres — Envelheça com saúde, através do movimento!"
        loading="lazy"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />

      <div className="card">
        <div className="row space">
          <h2 style={{ margin: 0 }}>Programa da semana</h2>
          <button type="button" className="btn ghost" onClick={onOpenProgram}>Ver programa</button>
        </div>
        <p>
          Hoje é <strong>{WEEKDAYS[todayIdx]}</strong> —{' '}
          {todayLesson ? (
            <>aula de hoje: <strong>{todayLesson.title}</strong> ({todayLesson.durationMin} min).</>
          ) : (
            'dia de descanso. Aproveite para se alongar levemente.'
          )}
        </p>
      </div>

      <h2>Os 4 tipos de treino</h2>
      <div className="pillars">
        {PILLARS.map((p) => (
          <button key={p.category} type="button" className="pillar" onClick={() => setFilter(p.category)} style={{ textAlign: 'left' }}>
            <strong>{p.category}</strong>
            <span className="muted">{p.text}</span>
            <span style={{ display: 'block', marginTop: 6 }}>{counts[p.category] || 0} aulas</span>
          </button>
        ))}
      </div>

      <h2>Suas aulas</h2>
      <div className="filters" role="group" aria-label="Filtrar por categoria">
        <button type="button" className={`filter-btn ${filter === 'Todas' ? 'active' : ''}`} onClick={() => setFilter('Todas')}>
          Todas ({total})
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className={`filter-btn ${filter === c ? 'active' : ''}`} onClick={() => setFilter(c)}>
            {c} ({counts[c] || 0})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="empty">
          As aulas ainda estão sendo preparadas pelo professor. Assim que a primeira
          for publicada, ela aparece aqui.
        </p>
      ) : (
        filtered.map((lesson) => (
          <div className="card" key={lesson.id} id={`lesson-${lesson.id}`}>
            <div className="lesson">
              <div className="lesson-info">
                <div className="lesson-title">{lesson.title}</div>
                <div>
                  <span className="badge">{lesson.category}</span>
                  <span className="badge">{lesson.durationMin} min</span>
                  <span className="badge">{lesson.level}</span>
                  {doneIds.has(lesson.id) && <span className="badge done">Feita ✓</span>}
                </div>
                <p className="muted">{lesson.description}</p>
              </div>
            </div>
            <button type="button" className="btn" onClick={() => setOpenLesson(lesson)}>
              Assistir aula
            </button>
          </div>
        ))
      )}

      <Subscription db={db} />

      <img
        src="/marca-corpo-ativo.webp"
        className="brand-band brand-band--small"
        alt="Corpo ativo, mente forte, vida melhor!"
        loading="lazy"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
    </div>
  )
}

function LessonDetail({ lesson, done, onBack, onComplete }: { lesson: Lesson; done: boolean; onBack: () => void; onComplete: () => void }) {
  const embed = toEmbedUrl(lesson.videoUrl)
  return (
    <div>
      <button type="button" className="btn ghost" onClick={onBack}>← Voltar para as aulas</button>
      <h1>{lesson.title}</h1>
      <div>
        <span className="badge">{lesson.category}</span>
        <span className="badge">{lesson.durationMin} min</span>
        <span className="badge">{lesson.level}</span>
        {done && <span className="badge done">Feita ✓</span>}
      </div>
      <p>{lesson.description}</p>
      <SafetyWarning />
      {embed ? (
        <div className="video-wrap">
          <iframe src={embed} title={lesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      ) : (
        <p className="muted">O vídeo desta aula ainda não foi publicado pelo professor.</p>
      )}
      {!done && (
        <button type="button" className="btn block" onClick={onComplete}>
          Terminei esta aula
        </button>
      )}
      {done && <p className="muted">Você já concluiu esta aula. Parabéns! 🎉</p>}
      <img
        src="/marca-treino-saude.webp"
        className="brand-band brand-band--small"
        alt="Treino Funcional, Aulas Online, Mais Saúde"
        loading="lazy"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
    </div>
  )
}

export function Subscription({ db }: { db: Db }) {
  const { monthlyPrice, quarterlyPrice, whatsapp } = db.settings
  return (
    <div className="card">
      <img
        src="/marca-bem-estar.webp"
        className="brand-band brand-band--420"
        alt="StayFit60+ — Seu bem-estar em primeiro lugar"
        loading="lazy"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
      <h2 style={{ marginTop: 0 }}>Assinatura</h2>
      <p className="muted">Assine para liberar todas as aulas e o programa da semana.</p>
      <div className="plan-grid">
        <div className="plan">
          <strong>Mensal</strong>
          <div className="price">{monthlyPrice ? formatMoney(monthlyPrice) : 'A definir'}</div>
          <p className="muted small">por mês</p>
        </div>
        <div className="plan">
          <strong>Trimestral</strong>
          <div className="price">{quarterlyPrice ? formatMoney(quarterlyPrice) : 'A definir'}</div>
          <p className="muted small">por trimestre</p>
        </div>
      </div>
      {whatsapp ? (
        <a className="btn block" href={whatsappLink(whatsapp, 'Olá! Quero assinar o StayFit60+.')} target="_blank" rel="noreferrer">
          Assinar pelo WhatsApp
        </a>
      ) : (
        <p className="muted">O professor ainda vai informar o WhatsApp para assinar.</p>
      )}
    </div>
  )
}
