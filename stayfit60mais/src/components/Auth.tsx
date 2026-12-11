import { useState } from 'react'
import type { Db, Role, User } from '../types'
import { digitsOnly, formatPhone, hashPassword, uid } from '../utils'
import { SafetyWarning } from './Shared'

interface Props {
  db: Db
  onLogin: (user: User) => void
  onRegister: (user: User) => void
}

type Mode = 'login' | 'register'

export default function Auth({ db, onLogin, onRegister }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<Role>('aluno')
  const [error, setError] = useState('')

  const whatsapp = db.settings.whatsapp

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const cleanEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Digite um e-mail válido.')
      return
    }
    if (password.length < 6) {
      setError('A senha precisa ter pelo menos 6 caracteres.')
      return
    }
    if (mode === 'login') {
      const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail)
      if (!user || user.passwordHash !== hashPassword(password)) {
        setError('E-mail ou senha incorretos.')
        return
      }
      onLogin(user)
      return
    }
    // Criar conta
    if (!name.trim()) {
      setError('Digite o seu nome.')
      return
    }
    const digits = digitsOnly(phone)
    if (digits.length < 10 || digits.length > 13) {
      setError('Digite seu telefone/WhatsApp com DDD, ex.: 11 99999-9999.')
      return
    }
    if (!birthDate) {
      setError('Digite a sua data de nascimento.')
      return
    }
    const born = new Date(birthDate + 'T00:00:00')
    const today = new Date()
    if (Number.isNaN(born.getTime()) || born.getFullYear() < 1900 || born > today) {
      setError('Digite uma data de nascimento válida.')
      return
    }
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setError('Este e-mail já tem uma conta. Toque em Entrar.')
      return
    }
    const user: User = {
      id: uid(),
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password),
      phone: formatPhone(digits),
      birthDate,
      role,
      createdAt: new Date().toISOString(),
    }
    onRegister(user)
  }

  return (
    <div>
      <div className="hero">
        <h1>Treino funcional em casa, no seu ritmo</h1>
        <p>
          Aulas em vídeo para pessoas com mais de 60 anos: força, equilíbrio,
          flexibilidade e mobilidade, com acompanhamento do professor.
        </p>
      </div>

      <SafetyWarning />

      <div className="card">
        <div className="tabs" role="tablist">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>
            Entrar
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>
            Criar conta
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <div className="field">
                <label htmlFor="auth-name">Nome completo</label>
                <input id="auth-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
              <div className="field">
                <label htmlFor="auth-phone">Telefone / WhatsApp</label>
                <input
                  id="auth-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  autoComplete="tel"
                />
                <div className="hint">Com DDD, para o professor falar com você no WhatsApp.</div>
              </div>
              <div className="field">
                <label htmlFor="auth-birth">Data de nascimento</label>
                <input
                  id="auth-birth"
                  type="date"
                  value={birthDate}
                  max={new Date().toISOString().slice(0, 10)}
                  min="1900-01-01"
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="auth-role">Você é</label>
                <select id="auth-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                  <option value="aluno">Aluno</option>
                  <option value="professor">Professor</option>
                </select>
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="auth-email">E-mail</label>
            <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Senha</label>
            <div className="password-row">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button type="button" className="btn secondary" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Esconder' : 'Mostrar'}
              </button>
            </div>
          </div>

          {error && (
            <p className="error" role="alert">{error}</p>
          )}

          <button type="submit" className="btn block">
            {mode === 'login' ? 'Entrar' : 'Criar minha conta'}
          </button>
        </form>

        {whatsapp && (
          <p style={{ marginTop: 16 }}>
            Esqueceu como entrar?{' '}
            <a href={`https://wa.me/55${digitsOnly(whatsapp)}?text=${encodeURIComponent('Olá! Preciso de ajuda para entrar no StayFit60+.')}`} target="_blank" rel="noreferrer">
              Falar com o professor no WhatsApp
            </a>
          </p>
        )}

        <p className="muted small" style={{ marginTop: 16 }}>
          Conta de demonstração: treino@treino.com / treino123 — vê só a tela de treino.
        </p>

        <div className="demo-box">
          <strong>Quer só conhecer o app?</strong>
          <p className="muted small" style={{ margin: '6px 0 12px' }}>
            Entre com a conta de demonstração de aluno e veja as aulas, o programa e os planos.
          </p>
          <button
            type="button"
            className="btn block"
            onClick={() => {
              const demo = db.users.find((u) => u.email.toLowerCase() === 'demo@stayfit60.com')
              if (demo) onLogin(demo)
            }}
          >
            Entrar na demonstração
          </button>
          <p className="muted small" style={{ margin: '10px 0 0', textAlign: 'center' }}>
            demo@stayfit60.com / demo123
          </p>
        </div>
      </div>

      <img
        src="/marca-casal.webp"
        className="brand-band"
        alt="Casal com mais de 60 anos treinando em casa — Treino funcional online para você se manter ativo, saudável e feliz!"
        loading="lazy"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
    </div>
  )
}
