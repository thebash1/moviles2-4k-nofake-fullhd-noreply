export function Btn({ children, variant = 'primary', size = 'md', style = {}, ...props }) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontWeight: 700,
    borderRadius: 10,
    border: 'none',
    cursor: props.disabled ? 'not-allowed' : 'pointer',
    transition: 'all .15s',
    fontFamily: 'Inter, sans-serif',
    letterSpacing: '.01em',
    opacity: props.disabled ? 0.65 : 1,
    whiteSpace: 'nowrap',
  }
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff' },
    dark: { background: '#111', color: '#fff' },
    danger: { background: 'var(--accent)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--accent)', border: '2px solid var(--accent)' },
    success: { background: 'var(--success)', color: '#fff' },
    warning: { background: 'var(--warning)', color: '#fff' },
    soft: { background: '#fff0f0', color: 'var(--accent)', border: '1.5px solid #ffcccc' },
  }
  const sizes = {
    xs: { padding: '7px 13px', fontSize: 13, minHeight: 34 },
    sm: { padding: '9px 16px', fontSize: 15, minHeight: 40 },
    md: { padding: '12px 20px', fontSize: 16, minHeight: 46 },
    lg: { padding: '14px 28px', fontSize: 17, minHeight: 52 },
  }
  return (
    <button style={{ ...base, ...(variants[variant] || variants.primary), ...(sizes[size] || sizes.md), ...style }} {...props}>
      {children}
    </button>
  )
}

export function Badge({ children, color = 'default' }) {
  const colors = {
    default: { background: '#f0f0f0', color: '#444' },
    success: { background: '#d4edda', color: '#155724' },
    danger: { background: '#ffe0e0', color: '#CC0000' },
    warning: { background: '#fff3cd', color: '#856404' },
    accent: { background: '#ffe0e0', color: '#CC0000' },
    blue: { background: '#e8f0ff', color: '#1a3a8f' },
    dark: { background: '#111', color: '#fff' },
  }
  return (
    <span
      style={{
        ...(colors[color] || colors.default),
        fontSize: 13,
        fontWeight: 700,
        padding: '4px 11px',
        borderRadius: 99,
        display: 'inline-block',
        letterSpacing: '.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

export function Spinner({ size = 22 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: '3px solid #ddd',
        borderTopColor: 'var(--accent)',
        animation: 'spin 0.7s linear infinite',
      }}
    />
  )
}

export function Card({ children, style = {}, className = '' }) {
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: 18,
        boxShadow: '0 1px 4px rgba(0,0,0,.06)',
        ...style,
      }}
      className={className}
    >
      {children}
    </div>
  )
}

export function Modal({ open, onClose, title, children, maxWidth = 580 }) {
  if (!open) return null
  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
      }}
    >
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.6)' }}
        onClick={onClose}
      />
      <div
        style={{
          position: 'relative',
          background: '#fff',
          width: '100%',
          maxWidth,
          borderRadius: 16,
          maxHeight: '92dvh',
          overflowY: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,.3)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 18px',
            minHeight: 58,
            borderBottom: '3px solid var(--accent)',
            background: '#111',
            borderRadius: '16px 16px 0 0',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>{title}</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar ventana"
            style={{
              background: 'none',
              border: 'none',
              fontSize: 30,
              color: '#ccc',
              cursor: 'pointer',
              lineHeight: 1,
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            &times;
          </button>
        </div>
        <div style={{ padding: 18 }}>{children}</div>
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, subtitle }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '48px 20px',
        textAlign: 'center',
        gap: 10,
      }}
    >
      <span style={{ fontSize: 48 }}>{icon}</span>
      <p style={{ fontWeight: 800, fontSize: 19 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 15, color: 'var(--muted)' }}>{subtitle}</p>}
    </div>
  )
}
