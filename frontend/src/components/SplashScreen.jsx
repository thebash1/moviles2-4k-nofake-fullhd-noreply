import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { ShieldCheck } from 'lucide-react'

const MIN_DISPLAY_MS = 1450
const FADE_OUT_MS = 420

export default function SplashScreen() {
  const { loading: authLoading } = useAuth()
  const { company, loading: companyLoading } = useCompany()
  const [minElapsed, setMinElapsed] = useState(false)
  const [exiting, setExiting] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), MIN_DISPLAY_MS)
    return () => clearTimeout(timer)
  }, [])

  const ready = minElapsed && !authLoading && !companyLoading

  useEffect(() => {
    if (!ready || exiting) return
    setExiting(true)
    const hideTimer = setTimeout(() => setGone(true), FADE_OUT_MS)
    return () => clearTimeout(hideTimer)
  }, [ready, exiting])

  if (gone) return null

  const title = (company?.ownerName || company?.businessName || 'RAFAEL JÁCOME').toUpperCase()
  const brand = (company?.businessName || 'RL SISTEMAS').toUpperCase()
  const tagline = (company?.tagline || 'CÁMARAS DE SEGURIDAD').toUpperCase()
  const logoSrc = company?.logoUrl || '/fotocarro.jpeg'

  return (
    <div
      className={`splash-overlay${exiting ? ' splash-exit' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Cargando aplicación"
    >
      {/* Franja roja superior */}
      <div className="splash-top-bar" />

      {/* Resplandor rojo ambiental */}
      <div className="splash-glow" aria-hidden="true" />

      {/* Contenido central */}
      <div className="splash-content">
        <div className="splash-logo-wrap">
          <div className="splash-ring" aria-hidden="true" />
          <div className="splash-logo-frame">
            <img src={logoSrc} alt={`Logo ${brand}`} className="splash-logo-img" />
          </div>
        </div>

        <div className="splash-brand-block">
          <span className="splash-badge">
            <ShieldCheck size={14} /> {brand}
          </span>
          <h1 className="splash-title">{title}</h1>
          <p className="splash-tagline">{tagline}</p>
        </div>

        {/* Barra de carga animada */}
        <div className="splash-loader-wrap">
          <div className="splash-progress-track">
            <div className="splash-progress-fill" />
          </div>
          <p className="splash-status">
            {ready ? '¡Todo listo!' : 'Iniciando sistema de gestión...'}
          </p>
        </div>
      </div>

      {/* Pie discreto */}
      <div className="splash-footer">
        <span>{company?.city || 'Aguachica · Cesar (Colombia)'}</span>
      </div>
    </div>
  )
}
