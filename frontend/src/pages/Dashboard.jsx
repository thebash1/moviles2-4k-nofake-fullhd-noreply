import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { Badge, Spinner, Btn } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/formatters'
import { useAuth } from '../context/AuthContext'
import { Package, AlertTriangle, FileText, TrendingUp, RefreshCw, Plus } from 'lucide-react'

function StatCard({ icon: Icon, label, value, color, bg, sub, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff',
        borderRadius: 14,
        padding: '18px 18px',
        border: '1px solid #e0e0e0',
        borderLeft: `5px solid ${color}`,
        boxShadow: '0 2px 6px rgba(0,0,0,.05)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform .15s',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 8 }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            color: '#666',
            textTransform: 'uppercase',
            letterSpacing: '.06em',
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={20} color={color} />
        </div>
      </div>
      <p
        style={{
          fontSize: 'clamp(24px, 5vw, 32px)',
          fontWeight: 900,
          color,
          lineHeight: 1.15,
          wordBreak: 'break-word',
        }}
      >
        {value}
      </p>
      {sub && <p style={{ fontSize: 13, color: '#666', marginTop: 6, fontWeight: 500 }}>{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const {
    data: stats,
    isLoading: loading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await api.get('/dashboard/stats')
      return res.data
    },
  })

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
        <Spinner size={36} />
      </div>
    )
  }

  if (isError || !stats) {
    return (
      <div
        style={{
          background: '#fff',
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: 32,
          textAlign: 'center',
        }}
      >
        <p style={{ fontWeight: 800, fontSize: 18, color: 'var(--danger)', marginBottom: 8 }}>
          No se pudieron cargar las métricas del Dashboard
        </p>
        <p style={{ fontSize: 15, color: 'var(--muted)', marginBottom: 18 }}>
          Verifica que el servidor backend Java esté en ejecución.
        </p>
        <Btn onClick={() => refetch()}>Reintentar</Btn>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Bienvenida y acciones rápidas */}
      <div className="page-header-bar">
        <div>
          <h1 style={{ fontSize: 'clamp(23px, 5vw, 28px)', fontWeight: 900, color: '#111', lineHeight: 1.2 }}>
            Bienvenido, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: 15, color: 'var(--muted)', marginTop: 4, textTransform: 'capitalize' }}>
            {new Date().toLocaleDateString('es-CO', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="page-header-actions">
          <Btn variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching} title="Actualizar métricas">
            <RefreshCw size={16} /> Actualizar
          </Btn>
          <Btn size="sm" onClick={() => navigate('/quotes')}>
            <Plus size={18} /> Cotizar
          </Btn>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          icon={Package}
          label="Productos"
          value={stats.totalProducts}
          color="#CC0000"
          bg="#ffe0e0"
          sub="Catálogo activo"
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          icon={AlertTriangle}
          label="Stock bajo"
          value={stats.lowStock}
          color="#111111"
          bg="#f0f0f0"
          sub="Requieren atención"
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          icon={FileText}
          label="Cotizaciones"
          value={stats.totalQuotes}
          color="#CC0000"
          bg="#ffe0e0"
          sub={`${stats.demoQuotes} demo · ${stats.realQuotes} real`}
          onClick={() => navigate('/quotes')}
        />
        <StatCard
          icon={TrendingUp}
          label="Ventas"
          value={formatCurrency(stats.totalSales)}
          color="#1a7a3c"
          bg="#d4edda"
          sub="Ventas reales confirmadas"
          onClick={() => navigate('/quotes')}
        />
      </div>

      {/* Alertas stock */}
      {stats.lowStockProducts && stats.lowStockProducts.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 5, height: 22, background: 'var(--accent)', borderRadius: 3 }} />
            <h2 style={{ fontSize: 17, fontWeight: 800, color: '#111' }}>ALERTAS DE STOCK</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stats.lowStockProducts.map((p) => (
              <div
                key={p.id}
                style={{
                  background: '#fff',
                  border: '1px solid #ffd0d0',
                  borderLeft: '5px solid var(--accent)',
                  borderRadius: 12,
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <p style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3 }}>{p.name}</p>
                  <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 2 }}>
                    {p.category_name || 'Sin categoría'} · Mínimo: {p.min_stock} ud.
                  </p>
                </div>
                <Badge color={p.stock === 0 ? 'danger' : 'warning'}>
                  {p.stock === 0 ? 'Sin stock' : `${p.stock} ud.`}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ventas recientes */}
      {stats.recentSales && stats.recentSales.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 5, height: 22, background: 'var(--accent)', borderRadius: 3 }} />
            <h2 style={{ fontSize: 17, fontWeight: 800, color: '#111' }}>VENTAS RECIENTES</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stats.recentSales.map((q) => (
              <div
                key={q.id}
                style={{
                  background: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: 12,
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <p style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3 }}>
                    {q.client_name || 'Cliente sin nombre'}{' '}
                    <span style={{ fontSize: 13, color: '#777', fontWeight: 600 }}>
                      (COT-{String(q.id).padStart(4, '0')})
                    </span>
                  </p>
                  <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 2 }}>{formatDate(q.created_at)}</p>
                </div>
                <span style={{ fontWeight: 900, fontSize: 17, color: 'var(--success)' }}>
                  {formatCurrency(q.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
