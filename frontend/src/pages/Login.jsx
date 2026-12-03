import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { Spinner } from '../components/ui'
import { PwaBanner } from '../pwa/PwaBanner'
import toast from 'react-hot-toast'
import { Lock, User } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().min(1, 'El correo es requerido').email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

export default function Login() {
  const { login } = useAuth()
  const { company } = useCompany()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await login(data.email, data.password)
      toast.success('Bienvenido al sistema')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Credenciales incorrectas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: '#111' }}>
      <PwaBanner />

      {/* Franja roja superior */}
      <div style={{ height: 6, background: 'var(--accent)' }} />

      {/* Header */}
      <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            borderRadius: 12,
            overflow: 'hidden',
            width: 64,
            height: 64,
            flexShrink: 0,
            border: '2px solid rgba(255,255,255,.18)',
          }}
        >
          <img
            src={company?.logoUrl || '/fotocarro.jpeg'}
            alt={`Logo ${company?.businessName || 'RL Sistemas'}`}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div>
          <div style={{ fontWeight: 900, fontSize: 'clamp(18px, 4.5vw, 22px)', color: '#fff', letterSpacing: '.02em' }}>
            {(company?.ownerName || company?.businessName || 'RAFAEL JÁCOME').toUpperCase()}
          </div>
          <div style={{ fontSize: 12, color: 'var(--accent-light)', fontWeight: 700, letterSpacing: '.09em' }}>
            {(company?.tagline || 'CÁMARAS DE SEGURIDAD').toUpperCase()}
            {company?.businessName ? ` · ${company.businessName.toUpperCase()}` : ''}
          </div>
        </div>
      </div>

      {/* Card central */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 16px 36px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Banner rojo */}
          <div
            style={{
              background: 'var(--accent)',
              borderRadius: '16px 16px 0 0',
              padding: '26px 24px 22px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                background: 'rgba(0,0,0,.25)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px',
              }}
            >
              <Lock size={28} color="#fff" />
            </div>
            <p style={{ color: '#fff', fontWeight: 900, fontSize: 21, letterSpacing: '.02em' }}>
              ACCESO AL SISTEMA
            </p>
            <p style={{ color: 'rgba(255,255,255,.85)', fontSize: 15, marginTop: 4 }}>
              Panel de gestión y cotizaciones
            </p>
          </div>

          {/* Formulario */}
          <div
            style={{
              background: '#fff',
              borderRadius: '0 0 16px 16px',
              padding: '26px 24px',
              boxShadow: '0 8px 32px rgba(0,0,0,.4)',
            }}
          >
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label
                  htmlFor="login-email"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#444',
                    display: 'block',
                    marginBottom: 7,
                    textTransform: 'uppercase',
                    letterSpacing: '.05em',
                  }}
                >
                  Usuario (Correo)
                </label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={18}
                    style={{
                      position: 'absolute',
                      left: 13,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#888',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    {...register('email')}
                    style={{
                      paddingLeft: 42,
                      borderColor: errors.email ? '#CC0000' : undefined,
                    }}
                  />
                </div>
                {errors.email && (
                  <span style={{ color: '#CC0000', fontSize: 13, fontWeight: 600, marginTop: 5, display: 'block' }}>
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#444',
                    display: 'block',
                    marginBottom: 7,
                    textTransform: 'uppercase',
                    letterSpacing: '.05em',
                  }}
                >
                  Contraseña
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={18}
                    style={{
                      position: 'absolute',
                      left: 13,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#888',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    {...register('password')}
                    style={{
                      paddingLeft: 42,
                      borderColor: errors.password ? '#CC0000' : undefined,
                    }}
                  />
                </div>
                {errors.password && (
                  <span style={{ color: '#CC0000', fontSize: 13, fontWeight: 600, marginTop: 5, display: 'block' }}>
                    {errors.password.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background: loading ? '#aaa' : 'var(--accent)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '15px',
                  fontWeight: 800,
                  fontSize: 16,
                  cursor: loading ? 'default' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  letterSpacing: '.04em',
                  marginTop: 6,
                  minHeight: 52,
                }}
              >
                {loading ? <Spinner size={20} /> : 'INGRESAR'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Info de contacto */}
      <div
        style={{
          background: 'var(--accent)',
          padding: '12px 18px',
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
          flexWrap: 'wrap',
          textAlign: 'center',
        }}
      >
        <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>
          📍 {[company?.address, company?.city].filter(Boolean).join(', ') || 'Calle 5 # 3-76 Local 1, Aguachica'}
        </span>
        {company?.phones && (
          <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>
            📞 {company.phones}
          </span>
        )}
      </div>
    </div>
  )
}
