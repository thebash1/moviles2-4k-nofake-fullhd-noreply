import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { useNetworkStatus } from '../hooks/useNetworkStatus'
import { PwaBanner } from '../pwa/PwaBanner'
import {
  LayoutDashboard,
  Package,
  FileText,
  UserCircle,
  Camera,
  Wifi,
  WifiOff,
  Phone,
  MapPin,
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Package, label: 'Inventario' },
  { to: '/quotes', icon: FileText, label: 'Cotizaciones' },
  { to: '/profile', icon: UserCircle, label: 'Perfil' },
]

export default function Layout({ children }) {
  const { user } = useAuth()
  const { company } = useCompany()
  const navigate = useNavigate()
  const isOnline = useNetworkStatus()

  const headerTitle = (company?.ownerName || company?.businessName || 'RAFAEL JÁCOME').toUpperCase()
  const headerTagline = (company?.tagline || 'CÁMARAS DE SEGURIDAD').toUpperCase()
  const headerBrand = (company?.businessName || 'RL SISTEMAS').toUpperCase()

  return (
    <div className="app-shell">
      <PwaBanner />

      {/* Header negro con franja roja */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: '#111111',
          borderBottom: '4px solid var(--accent)',
          boxShadow: '0 2px 12px rgba(0,0,0,.4)',
        }}
      >
        <div className="app-header-inner">
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                background: company?.logoUrl ? '#fff' : 'var(--accent)',
                borderRadius: 10,
                padding: company?.logoUrl ? 0 : '8px 9px',
                width: 38,
                height: 38,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {company?.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.businessName || 'Logo'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Camera size={20} color="#fff" />
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 900,
                  fontSize: 'clamp(15px, 3.8vw, 18px)',
                  color: '#fff',
                  lineHeight: 1.15,
                  letterSpacing: '.02em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {headerTitle}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--accent-light)',
                  letterSpacing: '.08em',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {headerTagline}
                <span className="header-brand-extra"> · {headerBrand}</span>
              </div>
            </div>
          </div>

          {/* Estado de red + Acceso rápido a Perfil */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span
              title={isOnline ? 'Conectado al servidor' : 'Sin conexión'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 700,
                background: isOnline ? 'rgba(26,122,60,.25)' : 'rgba(204,0,0,.25)',
                color: isOnline ? '#4ade80' : '#ff8080',
                border: `1px solid ${isOnline ? '#1a7a3c' : '#CC0000'}`,
              }}
            >
              {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
              {isOnline ? 'Online' : 'Offline'}
            </span>

            <button
              onClick={() => navigate('/profile')}
              title="Ir a Mi Perfil"
              aria-label="Ir a Mi Perfil"
              style={{
                background: 'rgba(255,255,255,.1)',
                border: '1px solid #3a3a3a',
                color: '#fff',
                cursor: 'pointer',
                padding: user?.avatarUrl ? '4px 12px 4px 5px' : '6px 12px',
                borderRadius: 99,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'Perfil'}
                  style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <UserCircle size={19} color="var(--accent-light)" />
              )}
              <span
                className="header-user-name"
                style={{
                  maxWidth: 140,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.name || 'Perfil'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="app-body">
        {/* Barra lateral para escritorio (>= 900px) */}
        <aside className="desktop-sidebar">
          <div style={{ padding: '22px 14px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
            <p
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: '#888',
                textTransform: 'uppercase',
                letterSpacing: '.1em',
                padding: '0 10px 8px',
              }}
            >
              Menú Principal
            </p>
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '13px 16px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  color: isActive ? '#ffffff' : '#bbb',
                  background: isActive ? 'var(--accent)' : 'transparent',
                  fontSize: 16,
                  fontWeight: 700,
                  transition: 'all .15s',
                })}
              >
                <Icon size={20} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          <div
            style={{
              padding: '16px 18px',
              borderTop: '1px solid #222',
              fontSize: 13,
              color: '#999',
              lineHeight: 1.7,
            }}
          >
            <div style={{ fontWeight: 800, color: '#ddd', marginBottom: 4, fontSize: 14 }}>
              {headerBrand}
            </div>
            {company?.address && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} color="#CC0000" style={{ flexShrink: 0 }} />
                <span>{company.address}</span>
              </div>
            )}
            {company?.phones && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={14} color="#CC0000" style={{ flexShrink: 0 }} />
                <span>{company.phones}</span>
              </div>
            )}
          </div>
        </aside>

        {/* Contenido principal */}
        <main className="app-main" style={{ flex: 1, overflowY: 'auto', paddingBottom: 92 }}>
          <div className="app-main-container">{children}</div>
        </main>
      </div>

      {/* Bottom nav negro para móvil (< 900px) */}
      <nav
        className="mobile-bottom-nav"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          minHeight: 72,
          justifyContent: 'space-around',
          alignItems: 'center',
          background: '#111',
          borderTop: '3px solid var(--accent)',
          boxShadow: '0 -2px 12px rgba(0,0,0,.35)',
        }}
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '6px 4px',
              borderRadius: 10,
              textDecoration: 'none',
              color: isActive ? '#ff4d4d' : '#aaa',
              fontSize: 12,
              fontWeight: 700,
              transition: 'color .15s',
              minWidth: 0,
            })}
          >
            {({ isActive }) => (
              <>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 8,
                    background: isActive ? 'rgba(204,0,0,.22)' : 'transparent',
                    transition: 'background .15s',
                  }}
                >
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 1.9} />
                </span>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
