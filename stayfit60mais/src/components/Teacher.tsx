import { useState } from 'react'
import type { Category, Db, Lesson, Level } from '../types'
import { CATEGORIES, LEVELS, WEEKDAYS } from '../types'
import { formatPhone, uid } from '../utils'

interface Props {
  db: Db
  onSaveLesson: (lesson: Lesson) => void
  onDeleteLesson: (lessonId: string) => void
  onMoveLesson: (lessonId: string, dir: -1 | 1) => void
  onSaveProgram: (dayIndex: number, lessonId: string | null) => void
  onSaveSettings: (monthlyPrice: string, quarterlyPrice: string, whatsapp: string) => void
}

export default function Teacher({ db, onSaveLesson, onDeleteLesson, onMoveLesson, onSaveProgram, onSaveSettings }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('30')
  const [level, setLevel] = useState<Level>('Iniciante')
  const [category, setCategory] = useState<Category>('Força')
  const [videoUrl, setVideoUrl] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [monthly, setMonthly] = useState(db.settings.monthlyPrice)
  const [quarterly, setQuarterly] = useState(db.settings.quarterlyPrice)
  const [whatsapp, setWhatsapp] = useState(db.settings.whatsapp)

  function resetForm() {
    setTitle('')
    setDescription('')
    setDuration('30')
    setLevel('Iniciante')
    setCategory('Força')
    setVideoUrl('')
    setEditingId(null)
  }

  function submitLesson(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setOk('')
    if (!title.trim()) { setError('Digite o título da aula.'); return }
    const mins = Number(duration)
    if (!mins || mins <= 0) { setError('Digite a duração em minutos, ex.: 30.'); return }
    const lesson: Lesson = {
      id: editingId || uid(),
      title: title.trim(),
      description: description.trim(),
      durationMin: mins,
      level,
      category,
      videoUrl: videoUrl.trim(),
      createdAt: new Date().toISOString(),
    }
    onSaveLesson(lesson)
    setOk(editingId ? 'Aula atualizada.' : 'Aula cadastrada.')
    resetForm()
  }

  function edit(lesson: Lesson) {
    setEditingId(lesson.id)
    setTitle(lesson.title)
    setDescription(lesson.description)
    setDuration(String(lesson.durationMin))
    setLevel(lesson.level)
    setCategory(lesson.category)
    setVideoUrl(lesson.videoUrl)
    setError('')
    setOk('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <h1>Área do professor</h1>
      <p className="muted">Cadastre as aulas, monte o programa da semana e defina os planos.</p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>{editingId ? 'Editar aula' : 'Cadastrar aula'}</h2>
        <form onSubmit={submitLesson}>
          <div className="field">
            <label htmlFor="lesson-title">Título</label>
            <input id="lesson-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Força com cadeira" />
          </div>
          <div className="field">
            <label htmlFor="lesson-desc">Descrição</label>
            <textarea id="lesson-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="O que o aluno vai treinar nesta aula?" />
          </div>
          <div className="field">
            <label htmlFor="lesson-duration">Duração (minutos)</label>
            <input id="lesson-duration" type="number" min={1} value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="lesson-category">Categoria</label>
            <select id="lesson-category" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="lesson-level">Nível</label>
            <select id="lesson-level" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="lesson-video">Link do vídeo (YouTube ou Vimeo)</label>
            <input id="lesson-video" type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {ok && <p role="status"><strong>{ok}</strong></p>}
          <button type="submit" className="btn block">{editingId ? 'Salvar alterações' : 'Cadastrar aula'}</button>
          {editingId && <button type="button" className="btn secondary block" onClick={resetForm}>Cancelar edição</button>}
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Aulas cadastradas ({db.lessons.length})</h2>
        {db.lessons.length === 0 && <p className="empty">Nenhuma aula cadastrada ainda.</p>}
        {db.lessons.map((lesson, i) => (
          <div key={lesson.id} style={{ borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
            <strong>{lesson.title}</strong>{' '}
            <span className="badge">{lesson.category}</span>
            <span className="badge">{lesson.durationMin} min</span>
            <span className="badge">{lesson.level}</span>
            <div className="row" style={{ marginTop: 8 }}>
              <button type="button" className="btn secondary" onClick={() => edit(lesson)}>Editar</button>
              <button type="button" className="btn secondary" onClick={() => onMoveLesson(lesson.id, -1)} disabled={i === 0}>↑ Subir</button>
              <button type="button" className="btn secondary" onClick={() => onMoveLesson(lesson.id, 1)} disabled={i === db.lessons.length - 1}>↓ Descer</button>
              <button type="button" className="btn danger" onClick={() => { if (window.confirm(`Excluir a aula "${lesson.title}"?`)) onDeleteLesson(lesson.id) }}>Excluir</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Programa de treino da semana</h2>
        <p className="muted">Escolha a aula de cada dia. O programa se repete toda semana.</p>
        {WEEKDAYS.map((day, i) => {
          const current = db.program.find((p) => p.dayIndex === i)
          return (
            <div className="field" key={day}>
              <label htmlFor={`prog-${i}`}>{day}</label>
              <select
                id={`prog-${i}`}
                value={current?.lessonId || ''}
                onChange={(e) => onSaveProgram(i, e.target.value || null)}
              >
                <option value="">Descanso</option>
                {db.lessons.map((l) => (
                  <option key={l.id} value={l.id}>{l.title} ({l.durationMin} min)</option>
                ))}
              </select>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Planos e contato</h2>
        <form onSubmit={(e) => { e.preventDefault(); onSaveSettings(monthly, quarterly, whatsapp); setOk('Planos e contato salvos.') }}>
          <div className="field">
            <label htmlFor="price-monthly">Plano mensal (R$)</label>
            <input id="price-monthly" inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} placeholder="Ex.: 49,90" />
          </div>
          <div className="field">
            <label htmlFor="price-quarterly">Plano trimestral (R$)</label>
            <input id="price-quarterly" inputMode="decimal" value={quarterly} onChange={(e) => setQuarterly(e.target.value)} placeholder="Ex.: 119,90" />
          </div>
          <div className="field">
            <label htmlFor="settings-whatsapp">WhatsApp do professor</label>
            <input id="settings-whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(formatPhone(e.target.value))} placeholder="(11) 99999-9999" />
          </div>
          <button type="submit" className="btn block">Salvar planos e contato</button>
        </form>
      </div>
    </div>
  )
}
