import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { useNetworkStatus } from '../hooks/useNetworkStatus'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { Modal, Btn, Badge, Spinner } from '../components/ui'
import { formatCurrency } from '../utils/formatters'
import { generatePDF } from '../utils/pdfGenerator'
import { LOGO_BASE64 } from '../assets/logoBase64'
import api from '../services/api'
import toast from 'react-hot-toast'
import {
  User,
  Mail,
  ShieldCheck,
  KeyRound,
  LogOut,
  Building2,
  MapPin,
  Phone,
  Wifi,
  WifiOff,
  Download,
  CheckCircle2,
  Pencil,
  Camera,
  Trash2,
  FileBadge2,
  Tag,
  Globe,
  CalendarClock,
  FileText,
  Package,
  AlertTriangle,
  TrendingUp,
  Eye,
  Sparkles,
} from 'lucide-react'

function FieldLabel({ children }) {
  return (
    <label
      style={{
        fontSize: 13,
        fontWeight: 700,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '.04em',
        display: 'block',
        marginBottom: 6,
      }}
    >
      {children}
    </label>
  )
}

function InfoRow({ icon: Icon, iconBg, iconColor, label, value, muted = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          background: iconBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={20} color={iconColor} />
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <p style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>{label}</p>
        <p
          style={{
            fontSize: 15,
            fontWeight: muted ? 500 : 800,
            color: muted ? 'var(--muted2)' : '#111',
            wordBreak: 'break-word',
          }}
        >
          {value}
        </p>
      </div>
    </div>
  )
}

export default function Profile() {
  const { user, logout, changePassword, updateProfile, uploadAvatar, removeAvatar } = useAuth()
  const { company, updateCompany, uploadLogo, removeLogo } = useCompany()
  const navigate = useNavigate()
  const isOnline = useNetworkStatus()
  const { canInstall, isInstalled, promptInstall } = usePwaInstall()

  const avatarInputRef = useRef(null)
  const logoInputRef = useRef(null)

  const { data: stats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await api.get('/dashboard/stats')
      return res.data
    },
  })

  // Estados de modales
  const [showUserModal, setShowUserModal] = useState(false)
  const [showCompanyModal, setShowCompanyModal] = useState(false)
  const [companyTab, setCompanyTab] = useState('general')
  const [showPwdModal, setShowPwdModal] = useState(false)

  // Formularios
  const [userForm, setUserForm] = useState({ name: '', email: '', phone: '' })
  const [companyForm, setCompanyForm] = useState({
    businessName: '',
    ownerName: '',
    tagline: '',
    nit: '',
    address: '',
    city: '',
    phones: '',
    quoteValidityDays: 2,
    quoteNotes: '',
  })

  // Contraseña
  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')

  // Loaders
  const [savingUser, setSavingUser] = useState(false)
  const [savingCompany, setSavingCompany] = useState(false)
  const [savingPwd, setSavingPwd] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)

  const initials = (user?.name || 'AD')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')

  const roleLabel =
    user?.role?.toLowerCase() === 'admin' ? 'Administrador' : user?.role || 'Usuario'

  const openUserModal = () => {
    setUserForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    })
    setShowUserModal(true)
  }

  const openCompanyModal = (initialTab = 'general') => {
    setCompanyForm({
      businessName: company?.businessName || '',
      ownerName: company?.ownerName || '',
      tagline: company?.tagline || '',
      nit: company?.nit || '',
      address: company?.address || '',
      city: company?.city || '',
      phones: company?.phones || '',
      quoteValidityDays: company?.quoteValidityDays ?? 2,
      quoteNotes: company?.quoteNotes || '',
    })
    setCompanyTab(initialTab)
    setShowCompanyModal(true)
  }

  const handleSaveUser = async (e) => {
    e.preventDefault()
    if (!userForm.name.trim()) {
      toast.error('El nombre no puede estar vacío')
      return
    }
    if (!userForm.email.trim()) {
      toast.error('El correo electrónico es obligatorio')
      return
    }
    setSavingUser(true)
    try {
      await updateProfile({
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        phone: userForm.phone.trim(),
      })
      toast.success('Datos de tu cuenta actualizados')
      setShowUserModal(false)
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al actualizar el perfil')
    } finally {
      setSavingUser(false)
    }
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingAvatar(true)
    try {
      await uploadAvatar(file)
      toast.success('Foto de perfil actualizada')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al subir la foto')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleRemoveAvatar = async () => {
    if (!window.confirm('¿Quitar tu foto de perfil y volver a usar iniciales?')) return
    setUploadingAvatar(true)
    try {
      await removeAvatar()
      toast.success('Foto de perfil eliminada')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al quitar la foto')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSaveCompany = async (e) => {
    e.preventDefault()
    if (!companyForm.businessName.trim()) {
      toast.error('El nombre de la empresa es obligatorio')
      return
    }
    if (!companyForm.ownerName.trim()) {
      toast.error('El nombre del propietario / asesor es obligatorio')
      return
    }
    setSavingCompany(true)
    try {
      await updateCompany({
        businessName: companyForm.businessName.trim(),
        ownerName: companyForm.ownerName.trim(),
        tagline: companyForm.tagline.trim(),
        nit: companyForm.nit.trim(),
        address: companyForm.address.trim(),
        city: companyForm.city.trim(),
        phones: companyForm.phones.trim(),
        quoteValidityDays: Number(companyForm.quoteValidityDays) || 2,
        quoteNotes: companyForm.quoteNotes.trim(),
      })
      toast.success('Identidad de la empresa actualizada en todo el sistema')
      setShowCompanyModal(false)
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al actualizar la empresa')
    } finally {
      setSavingCompany(false)
    }
  }

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingLogo(true)
    try {
      await uploadLogo(file)
      toast.success('Logotipo de la empresa actualizado')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al subir el logo')
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleRemoveLogo = async () => {
    if (!window.confirm('¿Restablecer el logotipo original por defecto?')) return
    setUploadingLogo(true)
    try {
      await removeLogo()
      toast.success('Logotipo restablecido')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al restablecer el logo')
    } finally {
      setUploadingLogo(false)
    }
  }

  const handlePreviewSamplePdf = () => {
    generatePDF(
      {
        id: 1,
        mode: 'DEMO',
        client_name: 'Cliente de Ejemplo',
        client_info: '900.000.000-1',
        client_phone: '300 000 0000',
        created_at: new Date().toISOString(),
      },
      [
        {
          product_name: 'Cámara Domo Full Color 3K (Ejemplo de vista previa)',
          quantity: 2,
          unit_price: 145000,
          subtotal: 290000,
          image_url: null,
        },
      ],
      [
        {
          description: 'Instalación y configuración básica',
          qty: 1,
          unitPrice: 120000,
        },
      ],
      'print',
      company
    )
  }

  const handleLogout = () => {
    if (!window.confirm('¿Deseas cerrar tu sesión en el sistema?')) return
    logout()
    toast.success('Sesión cerrada correctamente')
    navigate('/login')
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!currentPwd || !newPwd || newPwd.length < 6) {
      toast.error('La nueva contraseña debe tener mínimo 6 caracteres')
      return
    }
    if (newPwd !== confirmPwd) {
      toast.error('Las contraseñas nuevas no coinciden')
      return
    }
    setSavingPwd(true)
    try {
      await changePassword(currentPwd, newPwd)
      toast.success('Contraseña actualizada correctamente')
      setShowPwdModal(false)
      setCurrentPwd('')
      setNewPwd('')
      setConfirmPwd('')
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Error al cambiar la contraseña'
      )
    } finally {
      setSavingPwd(false)
    }
  }

  const validityDays = Number(company?.quoteValidityDays) || 2
  const previewLogo = company?.logoUrl || LOGO_BASE64

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Inputs ocultos de archivos */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleAvatarChange}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleLogoChange}
      />

      {/* Título y acción rápida */}
      <div className="page-header-bar">
        <div>
          <h1 style={{ fontSize: 'clamp(23px, 5vw, 28px)', fontWeight: 900, color: '#111', lineHeight: 1.2 }}>
            Mi Perfil y Empresa
          </h1>
          <p style={{ fontSize: 15, color: 'var(--muted)', marginTop: 3 }}>
            Personaliza tu cuenta, identidad corporativa y encabezado de cotizaciones PDF
          </p>
        </div>
        <div className="page-header-actions">
          <Btn variant="ghost" size="sm" onClick={openUserModal}>
            <Pencil size={15} /> Editar cuenta
          </Btn>
          <Btn size="sm" onClick={() => openCompanyModal('general')}>
            <Building2 size={15} /> Editar empresa
          </Btn>
        </div>
      </div>

      {/* Tarjeta principal Hero del usuario */}
      <div
        style={{
          background: 'linear-gradient(135deg, #111111 0%, #1f1f1f 100%)',
          borderRadius: 16,
          overflow: 'hidden',
          borderBottom: '5px solid var(--accent)',
          boxShadow: '0 6px 20px rgba(0,0,0,.18)',
        }}
      >
        <div
          style={{
            padding: '24px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
          }}
        >
          {/* Avatar interactivo */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div
              onClick={() => !uploadingAvatar && avatarInputRef.current?.click()}
              title="Cambiar foto de perfil"
              style={{
                width: 82,
                height: 82,
                borderRadius: '50%',
                background: 'var(--accent)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 28,
                letterSpacing: '.03em',
                border: '3px solid rgba(255,255,255,.25)',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              {uploadingAvatar ? (
                <Spinner size={24} />
              ) : user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'Perfil'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                initials || <User size={32} />
              )}
            </div>
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadingAvatar}
              title="Subir foto de perfil"
              aria-label="Subir foto de perfil"
              style={{
                position: 'absolute',
                right: -2,
                bottom: -2,
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: '#fff',
                color: '#111',
                border: '2px solid #111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Camera size={15} />
            </button>
          </div>

          <div style={{ flex: '1 1 220px', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2
                style={{
                  fontSize: 'clamp(20px, 4.8vw, 25px)',
                  fontWeight: 900,
                  color: '#fff',
                  lineHeight: 1.2,
                  wordBreak: 'break-word',
                }}
              >
                {user?.name || 'Administrador'}
              </h2>
              <Badge color="accent">{roleLabel}</Badge>
            </div>
            <p style={{ fontSize: 15, color: '#d4d4d4', marginTop: 4, wordBreak: 'break-all' }}>
              {user?.email || 'admin@sistema.com'}
              {user?.phone ? ` · ${user.phone}` : ''}
            </p>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 99,
                  fontSize: 13,
                  fontWeight: 700,
                  background: isOnline ? 'rgba(26,122,60,.28)' : 'rgba(204,0,0,.3)',
                  color: isOnline ? '#4ade80' : '#ff8080',
                  border: `1px solid ${isOnline ? '#1a7a3c' : '#CC0000'}`,
                }}
              >
                {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
                {isOnline ? 'Conectado al servidor' : 'Sin conexión'}
              </span>
              {isInstalled && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    borderRadius: 99,
                    fontSize: 13,
                    fontWeight: 700,
                    background: 'rgba(255,255,255,.12)',
                    color: '#fff',
                  }}
                >
                  <CheckCircle2 size={14} color="#4ade80" /> App instalada
                </span>
              )}
              {user?.avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={uploadingAvatar}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 11px',
                    borderRadius: 99,
                    fontSize: 12,
                    fontWeight: 700,
                    background: 'rgba(255,255,255,.08)',
                    color: '#fca5a5',
                    border: '1px solid rgba(255,255,255,.16)',
                  }}
                >
                  <Trash2 size={13} /> Quitar foto
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mini resumen de actividad de la cuenta */}
      {stats && (
        <div className="stats-grid">
          {[
            {
              icon: Package,
              label: 'Productos activos',
              value: stats.totalProducts,
              color: '#CC0000',
              bg: '#ffe0e0',
              to: '/inventory',
            },
            {
              icon: AlertTriangle,
              label: 'Stock bajo',
              value: stats.lowStock,
              color: '#111111',
              bg: '#f0f0f0',
              to: '/inventory',
            },
            {
              icon: FileText,
              label: 'Cotizaciones',
              value: `${stats.totalQuotes} (${stats.realQuotes} real)`,
              color: '#CC0000',
              bg: '#ffe0e0',
              to: '/quotes',
            },
            {
              icon: TrendingUp,
              label: 'Ventas totales',
              value: formatCurrency(stats.totalSales),
              color: '#1a7a3c',
              bg: '#d4edda',
              to: '/quotes',
            },
          ].map(({ icon: Icon, label, value, color, bg, to }) => (
            <button
              key={label}
              type="button"
              onClick={() => navigate(to)}
              style={{
                textAlign: 'left',
                background: '#fff',
                border: '1px solid var(--border)',
                borderLeft: `4px solid ${color}`,
                borderRadius: 12,
                padding: '14px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={18} color={color} />
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                  {label}
                </p>
                <p style={{ fontSize: 17, fontWeight: 900, color, lineHeight: 1.2, wordBreak: 'break-word' }}>
                  {value}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Datos de la cuenta y empresa */}
      <div className="responsive-grid-2">
        {/* Tarjeta Datos del Usuario */}
        <div
          style={{
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 5, height: 20, background: 'var(--accent)', borderRadius: 3 }} />
              <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                Datos del Usuario
              </h3>
            </div>
            <Btn variant="soft" size="xs" onClick={openUserModal}>
              <Pencil size={14} /> Editar
            </Btn>
          </div>

          <InfoRow
            icon={User}
            iconBg="#fff0f0"
            iconColor="var(--accent)"
            label="Nombre"
            value={user?.name || 'Administrador'}
          />
          <InfoRow
            icon={Mail}
            iconBg="#fff0f0"
            iconColor="var(--accent)"
            label="Correo electrónico"
            value={user?.email || 'admin@sistema.com'}
          />
          <InfoRow
            icon={Phone}
            iconBg="#fff0f0"
            iconColor="var(--accent)"
            label="Teléfono personal"
            value={user?.phone || 'Sin registrar (pulsa Editar para agregar)'}
            muted={!user?.phone}
          />
          <InfoRow
            icon={ShieldCheck}
            iconBg="#d4edda"
            iconColor="var(--success)"
            label="Rol / Permisos"
            value={roleLabel}
          />
        </div>

        {/* Tarjeta Datos de la Empresa */}
        <div
          style={{
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 5, height: 20, background: '#111', borderRadius: 3 }} />
              <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                Identidad de la Empresa
              </h3>
            </div>
            <Btn variant="dark" size="xs" onClick={() => openCompanyModal('general')}>
              <Pencil size={14} /> Editar
            </Btn>
          </div>

          {/* Logotipo editable */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              borderRadius: 12,
              background: '#fafafa',
              border: '1px dashed var(--border)',
              flexWrap: 'wrap',
            }}
          >
            <div
              onClick={() => !uploadingLogo && logoInputRef.current?.click()}
              title="Cambiar logotipo de empresa"
              style={{
                width: 60,
                height: 60,
                borderRadius: 10,
                background: '#fff',
                border: '1px solid var(--border)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {uploadingLogo ? (
                <Spinner size={20} />
              ) : (
                <img
                  src={previewLogo}
                  alt="Logo de la empresa"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 3 }}
                />
              )}
            </div>
            <div style={{ flex: '1 1 160px', minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: '#111' }}>Logotipo Corporativo</p>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                Se muestra en el encabezado, login y cotizaciones PDF
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                <Btn
                  type="button"
                  variant="soft"
                  size="xs"
                  disabled={uploadingLogo}
                  onClick={() => logoInputRef.current?.click()}
                >
                  <Camera size={13} /> Cambiar logo
                </Btn>
                {company?.logoUrl && (
                  <Btn
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={uploadingLogo}
                    onClick={handleRemoveLogo}
                  >
                    Restablecer
                  </Btn>
                )}
              </div>
            </div>
          </div>

          <InfoRow
            icon={Building2}
            iconBg="#f2f2f2"
            iconColor="#111"
            label="Nombre / Razón social"
            value={`${company?.businessName || 'RL Sistemas'} · ${company?.ownerName || 'Rafael Jácome'}`}
          />
          <InfoRow
            icon={Tag}
            iconBg="#f2f2f2"
            iconColor="var(--accent)"
            label="Actividad / Eslogan"
            value={company?.tagline || 'Sin eslogan'}
            muted={!company?.tagline}
          />
          <InfoRow
            icon={FileBadge2}
            iconBg="#f2f2f2"
            iconColor="#111"
            label="NIT / Identificación"
            value={company?.nit || 'Sin registrar'}
            muted={!company?.nit}
          />
          <InfoRow
            icon={MapPin}
            iconBg="#f2f2f2"
            iconColor="var(--accent)"
            label="Ubicación"
            value={[company?.address, company?.city].filter(Boolean).join(', ') || 'Sin dirección'}
            muted={!company?.address && !company?.city}
          />
          <InfoRow
            icon={Phone}
            iconBg="#f2f2f2"
            iconColor="var(--accent)"
            label="Teléfonos de contacto"
            value={company?.phones || 'Sin teléfonos'}
            muted={!company?.phones}
          />
        </div>
      </div>

      {/* Vista previa en vivo del encabezado de Cotización PDF */}
      <div
        style={{
          background: '#fff',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 5, height: 22, background: 'var(--accent)', borderRadius: 3 }} />
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111', textTransform: 'uppercase', letterSpacing: '.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} color="var(--accent)" /> Vista previa en Cotizaciones PDF
              </h3>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                Así aparecerá tu marca en las cotizaciones que imprimas o envíes por WhatsApp
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Btn variant="soft" size="xs" onClick={() => openCompanyModal('pdf')}>
              <CalendarClock size={14} /> Editar textos del PDF
            </Btn>
            <Btn variant="dark" size="xs" onClick={handlePreviewSamplePdf}>
              <Eye size={14} /> Probar PDF de ejemplo
            </Btn>
          </div>
        </div>

        {/* Réplica en vivo del encabezado y pie del PDF */}
        <div
          style={{
            border: '2px solid #222',
            borderRadius: 10,
            overflow: 'hidden',
            background: '#fff',
          }}
        >
          <div style={{ height: 5, background: 'linear-gradient(135deg, #CC0000, #990000)' }} />
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              borderBottom: '1px solid #ddd',
            }}
          >
            <div
              style={{
                flex: '1 1 280px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 16px',
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 8,
                  border: '1px solid #e5e5e5',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  background: '#fff',
                }}
              >
                <img
                  src={previewLogo}
                  alt="Vista previa logo"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 900, fontSize: 18, color: '#111', textTransform: 'uppercase', lineHeight: 1.15 }}>
                  {company?.ownerName || company?.businessName}
                </p>
                {company?.nit && (
                  <p style={{ fontSize: 12, color: '#444', marginTop: 2 }}>NIT {company.nit}</p>
                )}
                {company?.phones && (
                  <p style={{ fontSize: 12, color: '#444', marginTop: 1 }}>📞 {company.phones}</p>
                )}
                {company?.city && (
                  <p style={{ fontSize: 12, fontWeight: 800, color: '#111', marginTop: 2, textTransform: 'uppercase' }}>
                    {company.city}
                  </p>
                )}
              </div>
            </div>
            <div
              style={{
                background: '#CC0000',
                color: '#fff',
                padding: '12px 22px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 165,
                flex: '0 1 180px',
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 900, letterSpacing: 2 }}>COTIZACIÓN</span>
              <span style={{ fontSize: 30, fontWeight: 900, lineHeight: 1.05 }}>0001</span>
            </div>
          </div>

          <div
            style={{
              padding: '10px 14px',
              background: '#fafafa',
              fontSize: 12,
              color: '#444',
              lineHeight: 1.5,
              borderBottom: '1px solid #e0e0e0',
            }}
          >
            <strong style={{ color: '#111' }}>OBSERVACIONES (Vigencia {validityDays} {validityDays === 1 ? 'día' : 'días'}):</strong>{' '}
            {company?.quoteNotes || 'Los precios incluyen equipos de alta calidad con garantía directa del fabricante.'}
          </div>

          <div
            style={{
              background: 'linear-gradient(135deg, #CC0000, #990000)',
              color: '#fff',
              padding: '8px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              fontSize: 11,
            }}
          >
            <span>
              📍 {[company?.address, company?.city].filter(Boolean).join(' · ') || 'Dirección de la empresa'}
            </span>
            <span>
              <strong>{(company?.businessName || 'RL SISTEMAS').toUpperCase()}</strong>
              {company?.tagline ? ` · ${company.tagline}` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Acciones grandes de Seguridad y Sesión */}
      <div
        style={{
          background: '#fff',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 5, height: 22, background: 'var(--accent)', borderRadius: 3 }} />
          <h3 style={{ fontSize: 17, fontWeight: 800, color: '#111', textTransform: 'uppercase', letterSpacing: '.04em' }}>
            Seguridad y Sesión
          </h3>
        </div>

        {canInstall && (
          <button
            onClick={promptInstall}
            style={{
              width: '100%',
              minHeight: 60,
              padding: '16px 20px',
              borderRadius: 12,
              border: '2px solid #1a7a3c',
              background: '#d4edda',
              color: '#145a2c',
              fontSize: 18,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              cursor: 'pointer',
            }}
          >
            <Download size={24} />
            Instalar Aplicación en este Dispositivo
          </button>
        )}

        <div className="responsive-grid-2" style={{ gap: 14 }}>
          <button
            onClick={() => setShowPwdModal(true)}
            style={{
              width: '100%',
              minHeight: 64,
              padding: '18px 22px',
              borderRadius: 14,
              border: '2px solid #111',
              background: '#111',
              color: '#fff',
              fontSize: 18,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,.15)',
            }}
          >
            <KeyRound size={24} />
            Cambiar Contraseña
          </button>

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              minHeight: 64,
              padding: '18px 22px',
              borderRadius: 14,
              border: '2px solid var(--accent)',
              background: 'var(--accent)',
              color: '#fff',
              fontSize: 18,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(204,0,0,.25)',
            }}
          >
            <LogOut size={24} />
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Modal: Editar Datos del Usuario */}
      <Modal
        open={showUserModal}
        onClose={() => setShowUserModal(false)}
        title="Editar datos del usuario"
        maxWidth={480}
      >
        <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <FieldLabel>Nombre completo *</FieldLabel>
            <input
              value={userForm.name}
              onChange={(e) => setUserForm((f) => ({ ...f, name: e.target.value }))}
              required
              placeholder="Ej: Rafael Jácome"
            />
          </div>
          <div>
            <FieldLabel>Correo electrónico (inicio de sesión) *</FieldLabel>
            <input
              type="email"
              value={userForm.email}
              onChange={(e) => setUserForm((f) => ({ ...f, email: e.target.value }))}
              required
              placeholder="admin@sistema.com"
            />
          </div>
          <div>
            <FieldLabel>Teléfono personal</FieldLabel>
            <input
              value={userForm.phone}
              onChange={(e) => setUserForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="Ej: 318 815 6992"
            />
          </div>
          <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
            <Btn type="button" variant="ghost" onClick={() => setShowUserModal(false)} style={{ flex: 1 }}>
              Cancelar
            </Btn>
            <Btn type="submit" disabled={savingUser} style={{ flex: 1 }}>
              {savingUser ? <Spinner size={18} /> : 'Guardar cambios'}
            </Btn>
          </div>
        </form>
      </Modal>

      {/* Modal: Editar Datos de la Empresa */}
      <Modal
        open={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        title="Editar identidad de la empresa"
        maxWidth={560}
      >
        <form onSubmit={handleSaveCompany} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Selector de pestañas dentro del modal */}
          <div style={{ display: 'flex', borderRadius: 10, overflow: 'hidden', border: '2px solid #111' }}>
            {[
              ['general', '🏢 Empresa y Contacto'],
              ['pdf', '📄 Cotizaciones PDF'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCompanyTab(key)}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  fontSize: 14,
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                  background: companyTab === key ? '#111' : '#fff',
                  color: companyTab === key ? '#fff' : '#555',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {companyTab === 'general' ? (
            <>
              <div className="responsive-grid-2">
                <div>
                  <FieldLabel>Nombre / Razón social *</FieldLabel>
                  <input
                    value={companyForm.businessName}
                    onChange={(e) => setCompanyForm((f) => ({ ...f, businessName: e.target.value }))}
                    required
                    placeholder="Ej: RL Sistemas"
                  />
                </div>
                <div>
                  <FieldLabel>Propietario / Asesor *</FieldLabel>
                  <input
                    value={companyForm.ownerName}
                    onChange={(e) => setCompanyForm((f) => ({ ...f, ownerName: e.target.value }))}
                    required
                    placeholder="Ej: Rafael Jácome"
                  />
                </div>
              </div>

              <div className="responsive-grid-2">
                <div>
                  <FieldLabel>Eslogan / Actividad</FieldLabel>
                  <input
                    value={companyForm.tagline}
                    onChange={(e) => setCompanyForm((f) => ({ ...f, tagline: e.target.value }))}
                    placeholder="Ej: Cámaras de Seguridad"
                  />
                </div>
                <div>
                  <FieldLabel>NIT / Documento</FieldLabel>
                  <input
                    value={companyForm.nit}
                    onChange={(e) => setCompanyForm((f) => ({ ...f, nit: e.target.value }))}
                    placeholder="Ej: 1065885701"
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Dirección física</FieldLabel>
                <input
                  value={companyForm.address}
                  onChange={(e) => setCompanyForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Ej: Calle 5 # 3-76 Local 1"
                />
              </div>

              <div className="responsive-grid-2">
                <div>
                  <FieldLabel>Ciudad / Departamento</FieldLabel>
                  <input
                    value={companyForm.city}
                    onChange={(e) => setCompanyForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="Ej: Aguachica · Cesar (Colombia)"
                  />
                </div>
                <div>
                  <FieldLabel>Teléfonos de contacto</FieldLabel>
                  <input
                    value={companyForm.phones}
                    onChange={(e) => setCompanyForm((f) => ({ ...f, phones: e.target.value }))}
                    placeholder="Ej: 318 815 6992 · 314 797 3129"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <FieldLabel>Vigencia de cotizaciones (en días)</FieldLabel>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={companyForm.quoteValidityDays}
                  onChange={(e) => setCompanyForm((f) => ({ ...f, quoteValidityDays: e.target.value }))}
                  placeholder="2"
                />
              </div>
              <div>
                <FieldLabel>Texto de observaciones / garantía en PDF</FieldLabel>
                <textarea
                  rows={4}
                  value={companyForm.quoteNotes}
                  onChange={(e) => setCompanyForm((f) => ({ ...f, quoteNotes: e.target.value }))}
                  placeholder="Los precios incluyen equipos de alta calidad con garantía directa del fabricante."
                />
              </div>
              <div
                style={{
                  background: '#fff8f8',
                  border: '1px solid #ffcccc',
                  borderRadius: 10,
                  padding: 12,
                  fontSize: 13,
                  color: '#444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Globe size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
                <span>
                  Todos los cambios se aplican de inmediato al encabezado, pantalla de acceso y futuras cotizaciones PDF.
                </span>
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
            <Btn type="button" variant="ghost" onClick={() => setShowCompanyModal(false)} style={{ flex: 1 }}>
              Cancelar
            </Btn>
            <Btn type="submit" disabled={savingCompany} style={{ flex: 1 }}>
              {savingCompany ? <Spinner size={18} /> : 'Guardar empresa'}
            </Btn>
          </div>
        </form>
      </Modal>

      {/* Modal de cambio de contraseña */}
      <Modal
        open={showPwdModal}
        onClose={() => setShowPwdModal(false)}
        title="Cambiar contraseña"
        maxWidth={460}
      >
        <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <FieldLabel>Contraseña actual *</FieldLabel>
            <input
              type="password"
              required
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div>
            <FieldLabel>Nueva contraseña (mín. 6 caracteres) *</FieldLabel>
            <input
              type="password"
              required
              minLength={6}
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div>
            <FieldLabel>Confirmar nueva contraseña *</FieldLabel>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
            <Btn
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => setShowPwdModal(false)}
              style={{ flex: 1 }}
            >
              Cancelar
            </Btn>
            <Btn type="submit" size="lg" disabled={savingPwd} style={{ flex: 1 }}>
              {savingPwd ? <Spinner size={20} /> : 'Guardar'}
            </Btn>
          </div>
        </form>
      </Modal>
    </div>
  )
}
