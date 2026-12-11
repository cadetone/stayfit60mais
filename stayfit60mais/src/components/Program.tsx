import { useMemo, useState } from 'react'
import type { Db, User } from '../types'
import { WEEKDAYS, WEEKDAYS_SHORT } from '../types'
import { dateKey, sameDay, weekdayIndex } from '../utils'
import { SafetyWarning } from './Shared'

interface Props {
  db: Db
  user: User
  onOpenLesson: (lessonId: string) => void
}

export default function Program({ db, user, onOpenLesson }: Props) {
  const today = new Date()
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState<Date>(today)

  const myProgress = useMemo(() => db.progress.filter((p) => p.userId === user.id), [db.progress, user.id])
  const doneByDay = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const p of myProgress) {
      const key = p.completedAt.slice(0, 10)
      const list = map.get(key) || []
      list.push(p.lessonId)
      map.set(key, list)
    }
    return map
  }, [myProgress])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const first = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const leadBlanks = (first.getDay() + 6) % 7 // grade começa na segunda
  const cells: (Date | null)[] = []
  for (let i = 0; i < leadBlanks; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))

  const monthName = first.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  function programLessonFor(date: Date) {
    const day = db.program.find((p) => p.dayIndex === weekdayIndex(date))
    if (!day || !day.lessonId) return null
    return db.lessons.find((l) => l.id === day.lessonId) || null
  }

  const selectedKey = dateKey(selected)
  const selectedProgram = programLessonFor(selected)
  const selectedDone = doneByDay.get(selectedKey) || []
  const selectedDoneLessons = selectedDone
    .map((id) => db.lessons.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))

  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - weekdayIndex(today))

  const programBuilt = db.program.some((p) => p.lessonId)

  return (
    <div>
      <div className="program-title">
        <h1 style={{ margin: 0 }}>Seu programa de treino</h1>
        <img
          src="/marca-60-movimento.webp"
          className="brand-seal"
          alt="60+ em movimento"
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
      </div>
      <p className="muted">
        Um roteiro semanal que se repete. Toque num dia do calendário para ver o treino dele.
      </p>
      {!programBuilt && (
        <img
          src="/marca-movimente-se.webp"
          className="brand-band brand-band--small"
          alt="Movimente-se em qualquer lugar!"
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
      )}
      <SafetyWarning />

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Esta semana</h2>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const date = new Date(weekStart)
          date.setDate(weekStart.getDate() + i)
          const lesson = programLessonFor(date)
          const isToday = sameDay(date, today)
          const done = (doneByDay.get(dateKey(date)) || []).length > 0
          return (
            <div key={i} className="row space" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span>
                <strong>{WEEKDAYS[i]}</strong>
                {isToday && <span className="badge">Hoje</span>}
                {done && <span className="badge done">Feito ✓</span>}
              </span>
              <span>{lesson ? lesson.title : 'Descanso'}</span>
              {lesson && (
                <button type="button" className="btn" onClick={() => onOpenLesson(lesson.id)}>
                  Assistir
                </button>
              )}
            </div>
          )
        })}
      </div>

      <div className="card calendar">
        <div className="cal-head">
          <button
            type="button"
            className="btn secondary"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Mês anterior"
          >
            ←
          </button>
          <strong style={{ textTransform: 'capitalize' }}>{monthName}</strong>
          <button
            type="button"
            className="btn secondary"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Próximo mês"
          >
            →
          </button>
        </div>
        <div className="cal-head">
          <span />
          <button
            type="button"
            className="btn ghost"
            onClick={() => { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today) }}
          >
            Hoje
          </button>
          <span />
        </div>
        <div className="cal-grid" role="grid">
          {WEEKDAYS_SHORT.map((d) => (
            <div key={d} className="muted small" style={{ fontWeight: 700 }}>{d}</div>
          ))}
          {cells.map((date, idx) => {
            if (!date) return <div key={`blank-${idx}`} className="cal-cell empty" />
            const lesson = programLessonFor(date)
            const done = (doneByDay.get(dateKey(date)) || []).length > 0
            const isToday = sameDay(date, today)
            const isSelected = sameDay(date, selected)
            return (
              <button
                key={dateKey(date)}
                type="button"
                className={`cal-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelected(date)}
              >
                {date.getDate()}
                {lesson && <span className="dot" title={lesson.title} />}
                {done && <span className="check">✓</span>}
              </button>
            )
          })}
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>
          ● azul = dia com aula no programa &nbsp;·&nbsp; ✓ = você concluiu aula nesse dia
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>
          {selected.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </h2>
        {selectedProgram ? (
          <>
            <p>
              Aula do programa: <strong>{selectedProgram.title}</strong> ({selectedProgram.durationMin} min — {selectedProgram.category})
            </p>
            <button type="button" className="btn" onClick={() => onOpenLesson(selectedProgram.id)}>
              Assistir aula
            </button>
          </>
        ) : (
          <p className="muted">Dia de descanso — sem aula no programa.</p>
        )}
        {selectedDoneLessons.length > 0 && (
          <>
            <h3>Feito neste dia:</h3>
            <ul>
              {selectedDoneLessons.map((l) => (
                <li key={l.id}>{l.title} ✓</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
