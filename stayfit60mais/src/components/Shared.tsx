export function SafetyWarning() {
  return (
    <div className="warning" role="note">
      ⚠️ Antes de começar, consulte um médico. Faça os exercícios com uma cadeira
      firme como apoio e pare se sentir dor, tontura ou falta de ar.
    </div>
  )
}

export function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const r = 54
  const c = 2 * Math.PI * r
  const done = Math.max(0, Math.min(100, percent))
  return (
    <svg className="ring" viewBox="0 0 140 140" role="img" aria-label={label}>
      <circle className="track" cx="70" cy="70" r={r} />
      <circle
        className="value"
        cx="70"
        cy="70"
        r={r}
        strokeDasharray={c}
        strokeDashoffset={c - (c * done) / 100}
      />
      <text className="ring-text" x="70" y="68">
        {Math.round(done)}%
      </text>
      <text className="ring-sub" x="70" y="90">
        concluído
      </text>
    </svg>
  )
}
