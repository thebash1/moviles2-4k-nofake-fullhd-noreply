import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import { Btn, Badge, Spinner, Modal, EmptyState } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/formatters'
import { generatePDF } from '../utils/pdfGenerator'
import { useCompany } from '../context/CompanyContext'
import toast from 'react-hot-toast'
import { Search, Plus, Minus, Trash2, FileText, ChevronRight, Wrench, X } from 'lucide-react'

function CartItem({ item, onChange, onRemove }) {
  const [val, setVal] = useState(String(item.qty))

  useEffect(() => {
    setVal(String(item.qty))
  }, [item.qty])

  const maxAllowed = item.stock > 0 ? item.stock : 9999

  const handleChange = (e) => {
    const v = e.target.value.replace(/\D/g, '')
    setVal(v)
    const parsed = parseInt(v, 10)
    if (!isNaN(parsed) && parsed > 0) {
      onChange(item.id, Math.min(parsed, maxAllowed))
    }
  }

  const handleBlur = () => {
    const parsed = parseInt(val, 10)
    if (isNaN(parsed) || parsed <= 0) {
      onChange(item.id, 1)
      setVal('1')
    }
  }

  return (
    <div className="cart-item-row">
      <div className="cart-item-info">
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 10,
            overflow: 'hidden',
            flexShrink: 0,
            background: '#f5f5f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {item.image_url ? (
            <img src={item.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: 20 }}>📷</span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            className="clamp-2"
            style={{
              fontWeight: 700,
              fontSize: 16,
              lineHeight: 1.3,
            }}
          >
            {item.name}
          </p>
          <p style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 700 }}>{formatCurrency(item.price)} c/u</p>
        </div>
      </div>

      <div className="cart-item-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={() => onChange(item.id, item.qty - 1)}
            aria-label="Restar cantidad"
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: '#f0f0f0',
              border: '1px solid #ddd',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Minus size={16} />
          </button>
          <input
            value={val}
            onChange={handleChange}
            onBlur={handleBlur}
            inputMode="numeric"
            style={{
              width: 56,
              minHeight: 36,
              height: 36,
              textAlign: 'center',
              fontWeight: 800,
              fontSize: 16,
              border: '1.5px solid #ccc',
              borderRadius: 8,
              padding: '4px',
              outline: 'none',
            }}
          />
          <button
            onClick={() => onChange(item.id, item.qty + 1)}
            disabled={item.qty >= maxAllowed}
            aria-label="Sumar cantidad"
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: '#f0f0f0',
              border: '1px solid #ddd',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: item.qty >= maxAllowed ? 0.35 : 1,
            }}
          >
            <Plus size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              minWidth: 96,
              textAlign: 'right',
              fontWeight: 900,
              fontSize: 16,
              color: 'var(--accent)',
              flexShrink: 0,
            }}
          >
            {formatCurrency(item.price * item.qty)}
          </div>
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Quitar producto"
            style={{
              background: '#fee2e2',
              border: 'none',
              borderRadius: 8,
              color: '#CC0000',
              cursor: 'pointer',
              padding: 8,
              flexShrink: 0,
              display: 'flex',
            }}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}

function LaborItem({ item, onRemove }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        padding: '11px 0',
        borderBottom: '1px solid #eee',
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          background: '#fff0f0',
          border: '1px solid #ffcccc',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Wrench size={18} color="var(--accent)" />
      </div>
      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
        <p
          className="clamp-2"
          style={{
            fontWeight: 700,
            fontSize: 16,
            lineHeight: 1.3,
          }}
        >
          {item.description}
        </p>
        <p style={{ fontSize: 14, color: '#666' }}>
          {formatCurrency(item.unitPrice)} × {item.qty}
        </p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
        <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--accent)', flexShrink: 0 }}>
          {formatCurrency(item.unitPrice * item.qty)}
        </div>
        <button
          onClick={() => onRemove(item.id)}
          aria-label="Quitar servicio"
          style={{
            background: '#fee2e2',
            border: 'none',
            borderRadius: 8,
            color: '#CC0000',
            cursor: 'pointer',
            padding: 8,
            display: 'flex',
          }}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  )
}

const SectionHeader = ({ color = 'var(--accent)', label, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 5, height: 20, background: color, borderRadius: 3 }} />
      <p
        style={{
          fontSize: 14,
          fontWeight: 800,
          color: '#111',
          textTransform: 'uppercase',
          letterSpacing: '.06em',
        }}
      >
        {label}
      </p>
    </div>
    {children}
  </div>
)

function NewQuote({ onDone, editingQuote, onCancelEdit }) {
  const queryClient = useQueryClient()
  const { company } = useCompany()
  const [allProducts, setAllProducts] = useState([])
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [cart, setCart] = useState([])
  const [laborItems, setLaborItems] = useState([])
  const [mode, setMode] = useState('DEMO')
  const [clientName, setClientName] = useState('')
  const [clientInfo, setClientInfo] = useState('')
  const [clientPhone, setClientPhone] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [loadingProds, setLoadingProds] = useState(true)
  const [laborDesc, setLaborDesc] = useState('')
  const [laborPrice, setLaborPrice] = useState('')
  const [laborQty, setLaborQty] = useState('1')
  const [showLaborForm, setShowLaborForm] = useState(false)
  const [draftLoaded, setDraftLoaded] = useState(false)

  useEffect(() => {
    api
      .get('/products')
      .then((r) => {
        setAllProducts(r.data)
        setResults(r.data)
      })
      .catch(() => toast.error('Error cargando productos'))
      .finally(() => setLoadingProds(false))
  }, [])

  useEffect(() => {
    if (editingQuote) {
      setMode(editingQuote.mode || 'DEMO')
      setClientName(editingQuote.client_name || '')
      setClientInfo(editingQuote.client_info || '')
      setClientPhone(editingQuote.client_phone || '')

      const pItems = (editingQuote.items || []).filter((i) => i.item_type !== 'labor')
      setCart(
        pItems.map((i) => {
          const catalogProd = allProducts.find((p) => p.id === i.product_id)
          const extraReserved = editingQuote.mode === 'REAL' ? i.quantity : 0
          const availableStock = catalogProd ? catalogProd.stock + extraReserved : 9999
          return {
            id: i.product_id,
            name: i.product_name,
            price: Number(i.unit_price),
            qty: i.quantity,
            stock: availableStock,
            image_url: i.image_url || catalogProd?.image_url,
          }
        })
      )

      const lItems = (editingQuote.items || []).filter((i) => i.item_type === 'labor')
      setLaborItems(
        lItems.map((i) => ({
          id: i.id || Date.now() + Math.random(),
          description: i.product_name || i.description,
          unitPrice: Number(i.unit_price),
          qty: i.quantity,
        }))
      )
      setDraftLoaded(true)
    } else {
      const savedDraft = localStorage.getItem('rl_draft_quote')
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft)
          setMode(draft.mode || 'DEMO')
          setClientName(draft.clientName || '')
          setClientInfo(draft.clientInfo || '')
          setClientPhone(draft.clientPhone || '')
          setCart(draft.cart || [])
          setLaborItems(draft.laborItems || [])
        } catch (e) {
          console.error('Failed to parse draft', e)
        }
      }
      setDraftLoaded(true)
    }
  }, [editingQuote, allProducts.length])

  useEffect(() => {
    if (draftLoaded && !editingQuote) {
      localStorage.setItem(
        'rl_draft_quote',
        JSON.stringify({
          mode,
          clientName,
          clientInfo,
          clientPhone,
          cart,
          laborItems,
        })
      )
    }
  }, [mode, clientName, clientInfo, clientPhone, cart, laborItems, draftLoaded, editingQuote])

  const clearFields = () => {
    if (window.confirm('¿Estás seguro de que deseas limpiar la cotización actual? Se perderán los datos ingresados.')) {
      setMode('DEMO')
      setClientName('')
      setClientInfo('')
      setClientPhone('')
      setCart([])
      setLaborItems([])
      if (!editingQuote) {
        localStorage.removeItem('rl_draft_quote')
      } else {
        onCancelEdit()
      }
    }
  }

  useEffect(() => {
    if (!search.trim()) {
      setResults(allProducts)
      return
    }
    const q = search.toLowerCase()
    setResults(
      allProducts.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      )
    )
  }, [search, allProducts])

  const addToCart = (p) => {
    setCart((c) => {
      const ex = c.find((i) => i.id === p.id)
      const limit = p.stock > 0 ? p.stock : 9999
      return ex
        ? c.map((i) => (i.id === p.id ? { ...i, qty: Math.min(i.qty + 1, limit) } : i))
        : [...c, { ...p, qty: 1 }]
    })
    setSearch('')
    toast.success(`${p.name} agregado`)
  }

  const changeQty = (id, qty) => {
    if (qty <= 0) {
      setCart((c) => c.filter((i) => i.id !== id))
      return
    }
    setCart((c) => c.map((i) => (i.id === id ? { ...i, qty } : i)))
  }

  const addLabor = () => {
    if (!laborDesc.trim() || !laborPrice) {
      toast.error('Completa descripción y precio')
      return
    }
    setLaborItems((l) => [
      ...l,
      {
        id: Date.now(),
        description: laborDesc.trim(),
        unitPrice: parseFloat(laborPrice),
        qty: parseInt(laborQty, 10) || 1,
      },
    ])
    setLaborDesc('')
    setLaborPrice('')
    setLaborQty('1')
    setShowLaborForm(false)
    toast.success('Servicio agregado')
  }

  const subtotalProductos = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const subtotalLabor = laborItems.reduce((s, l) => s + l.unitPrice * l.qty, 0)
  const total = subtotalProductos + subtotalLabor

  const handleSubmit = async (action = 'print') => {
    if (cart.length === 0 && laborItems.length === 0) {
      toast.error('Agrega al menos un producto o servicio')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        mode,
        client_name: clientName || null,
        client_info: clientInfo || null,
        client_phone: clientPhone || null,
        items: cart.map((i) => ({
          product_id: i.id,
          quantity: i.qty,
          unit_price: i.price,
        })),
        labor_items: laborItems.map((l) => ({
          description: l.description,
          quantity: l.qty,
          unit_price: l.unitPrice,
        })),
      }

      let data
      if (editingQuote) {
        const response = await api.put(`/quotes/${editingQuote.id}`, payload)
        data = response.data
        toast.success(mode === 'REAL' ? '✅ Venta actualizada' : '📄 Cotización actualizada')
      } else {
        const response = await api.post('/quotes', payload)
        data = response.data
        toast.success(mode === 'REAL' ? '✅ Venta registrada' : '📄 Cotización generada')
      }

      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] })

      const quote = data.quote || data
      const allItems = quote.items || []
      const productItems = allItems.filter((i) => i.item_type !== 'labor')
      const laborForPdf = allItems
        .filter((i) => i.item_type === 'labor')
        .map((i) => ({
          description: i.product_name || i.description,
          unitPrice: Number(i.unit_price),
          qty: i.quantity,
        }))

      generatePDF(
        quote,
        productItems.length
          ? productItems
          : cart.map((i) => ({
              product_name: i.name,
              quantity: i.qty,
              unit_price: i.price,
              subtotal: i.qty * i.price,
              image_url: i.image_url,
            })),
        laborForPdf.length ? laborForPdf : laborItems,
        action,
        company
      )

      if (!editingQuote) {
        localStorage.removeItem('rl_draft_quote')
      }
      onDone()
    } catch (err) {
      const data = err.response?.data
      if (data?.errors && Array.isArray(data.errors)) {
        toast.error(data.errors.map((e) => e.message).join(', ') || 'Error de validación')
      } else {
        toast.error(data?.message || data?.error || err.message || 'Error al procesar la cotización')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Cliente */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e0e0e0',
          borderRadius: 14,
          padding: 18,
          borderTop: '4px solid var(--accent)',
        }}
      >
        <SectionHeader label="👤 Datos del cliente" />
        <div className="responsive-grid-2">
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Nombre del cliente"
          />
          <input value={clientInfo} onChange={(e) => setClientInfo(e.target.value)} placeholder="C.C / NIT" />
          <input
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="Teléfono"
            style={{ gridColumn: '1 / -1' }}
          />
        </div>
      </div>

      {/* Productos */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e0e0e0',
          borderRadius: 14,
          padding: 18,
          borderTop: '4px solid #111',
        }}
      >
        <SectionHeader color="#111" label="📷 Equipos y productos" />
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cámara, DVR, cable..."
            style={{ paddingLeft: 42 }}
          />
        </div>
        {loadingProds ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 18 }}>
            <Spinner />
          </div>
        ) : (
          <div
            style={{
              maxHeight: cart.length > 0 ? 220 : 320,
              overflowY: 'auto',
              border: '1px solid #e0e0e0',
              borderRadius: 10,
            }}
          >
            {results.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#888', padding: 18, fontSize: 15 }}>Sin resultados</p>
            ) : (
              results.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 14px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid #f0f0f0',
                    cursor: 'pointer',
                    transition: 'background .12s',
                    color: 'var(--text)',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = '#fff8f8')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 8,
                      overflow: 'hidden',
                      flexShrink: 0,
                      background: '#f5f5f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {p.image_url ? (
                      <img src={p.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: 18 }}>📷</span>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      className="clamp-2"
                      style={{
                        fontWeight: 700,
                        fontSize: 15,
                        lineHeight: 1.3,
                      }}
                    >
                      {p.name}
                    </p>
                    <p style={{ fontSize: 13, color: '#666', marginTop: 2 }}>Stock: {p.stock} ud.</p>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--accent)', flexShrink: 0 }}>
                    {formatCurrency(p.price)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
        {cart.length > 0 && (
          <div style={{ marginTop: 12 }}>
            {cart.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onChange={changeQty}
                onRemove={(id) => setCart((c) => c.filter((i) => i.id !== id))}
              />
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 12,
                fontSize: 15,
                fontWeight: 800,
                color: '#555',
              }}
            >
              <span>Subtotal equipos</span>
              <span style={{ color: 'var(--accent)', fontSize: 17 }}>{formatCurrency(subtotalProductos)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Mano de obra */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e0e0e0',
          borderRadius: 14,
          padding: 18,
          borderTop: '4px solid var(--accent)',
        }}
      >
        <SectionHeader label="🔧 Mano de obra / Servicios">
          <button
            onClick={() => setShowLaborForm(!showLaborForm)}
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: 'var(--accent)',
              background: '#fff0f0',
              border: '1.5px solid #ffcccc',
              borderRadius: 8,
              padding: '7px 14px',
              cursor: 'pointer',
            }}
          >
            + Agregar
          </button>
        </SectionHeader>
        {showLaborForm && (
          <div
            style={{
              background: '#fff8f8',
              border: '1px solid #ffcccc',
              borderRadius: 12,
              padding: 14,
              marginBottom: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <input
              value={laborDesc}
              onChange={(e) => setLaborDesc(e.target.value)}
              placeholder="Ej: Instalación cámara domo exterior"
            />
            <div className="responsive-grid-2">
              <input
                type="number"
                value={laborPrice}
                onChange={(e) => setLaborPrice(e.target.value)}
                placeholder="Precio unitario"
                min="0"
              />
              <input
                type="number"
                value={laborQty}
                onChange={(e) => setLaborQty(e.target.value)}
                placeholder="Cantidad"
                min="1"
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Btn variant="ghost" size="sm" onClick={() => setShowLaborForm(false)} style={{ flex: 1 }}>
                Cancelar
              </Btn>
              <Btn size="sm" onClick={addLabor} style={{ flex: 1 }}>
                Agregar servicio
              </Btn>
            </div>
          </div>
        )}
        {laborItems.length === 0 ? (
          <p style={{ fontSize: 15, color: '#999', textAlign: 'center', padding: '12px 0' }}>
            Sin servicios agregados
          </p>
        ) : (
          <>
            {laborItems.map((item) => (
              <LaborItem
                key={item.id}
                item={item}
                onRemove={(id) => setLaborItems((l) => l.filter((i) => i.id !== id))}
              />
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 12,
                fontSize: 15,
                fontWeight: 800,
                color: '#555',
              }}
            >
              <span>Subtotal servicios</span>
              <span style={{ color: 'var(--accent)', fontSize: 17 }}>{formatCurrency(subtotalLabor)}</span>
            </div>
          </>
        )}
      </div>

      {/* Modo + Total + Enviar */}
      {(cart.length > 0 || laborItems.length > 0) && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: 14,
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* Modo */}
          <div>
            <p
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: '#666',
                textTransform: 'uppercase',
                letterSpacing: '.06em',
                marginBottom: 10,
              }}
            >
              Tipo de cotización
            </p>
            <div className="responsive-grid-2">
              {[
                ['DEMO', '◎ Demo', 'Solo PDF, sin afectar stock'],
                ['REAL', '✓ Real', 'Descuenta stock + guarda venta'],
              ].map(([m, label, sub]) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    padding: '14px 12px',
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: 16,
                    cursor: 'pointer',
                    transition: 'all .15s',
                    textAlign: 'center',
                    border: `2px solid ${
                      mode === m ? (m === 'REAL' ? 'var(--success)' : 'var(--accent)') : '#e0e0e0'
                    }`,
                    background: mode === m ? (m === 'REAL' ? '#d4edda' : '#fff0f0') : '#fafafa',
                    color: mode === m ? (m === 'REAL' ? 'var(--success)' : 'var(--accent)') : '#777',
                  }}
                >
                  {label}
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 500, marginTop: 3, opacity: 0.9 }}>
                    {sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Total */}
          <div
            style={{
              background: '#111',
              borderRadius: 12,
              padding: '16px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              borderLeft: '5px solid var(--accent)',
            }}
          >
            <span
              style={{
                color: '#bbb',
                fontWeight: 700,
                fontSize: 14,
                textTransform: 'uppercase',
                letterSpacing: '.06em',
              }}
            >
              Total Cotización
            </span>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 'clamp(24px, 6vw, 30px)' }}>
              {formatCurrency(total)}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              onClick={clearFields}
              disabled={submitting}
              style={{
                flex: '1 1 140px',
                padding: '14px',
                borderRadius: 10,
                border: '2px solid #d5d5d5',
                cursor: submitting ? 'default' : 'pointer',
                background: '#fff',
                color: '#111',
                fontWeight: 800,
                fontSize: 15,
                letterSpacing: '.02em',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 50,
                opacity: submitting ? 0.7 : 1,
              }}
            >
              Limpiar campos
            </button>
            <button
              onClick={() => handleSubmit('print')}
              disabled={submitting}
              style={{
                flex: '1.3 1 190px',
                padding: '14px',
                borderRadius: 10,
                border: 'none',
                cursor: submitting ? 'default' : 'pointer',
                background: mode === 'REAL' ? 'var(--success)' : 'var(--accent)',
                color: '#fff',
                fontWeight: 900,
                fontSize: 15,
                letterSpacing: '.03em',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 50,
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? (
                <Spinner size={20} />
              ) : editingQuote ? (
                'ACTUALIZAR E IMPRIMIR'
              ) : mode === 'REAL' ? (
                '✓ IMPRIMIR VENTA'
              ) : (
                '🖨️ IMPRIMIR PDF'
              )}
            </button>
            <button
              onClick={() => handleSubmit('share')}
              disabled={submitting}
              style={{
                flex: '1.3 1 190px',
                padding: '14px',
                borderRadius: 10,
                border: 'none',
                cursor: submitting ? 'default' : 'pointer',
                background: '#25D366',
                color: '#fff',
                fontWeight: 900,
                fontSize: 15,
                letterSpacing: '.03em',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 50,
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? <Spinner size={20} /> : editingQuote ? 'ACTUALIZAR Y COMPARTIR' : '📲 COMPARTIR'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function QuoteHistory({ onEditQuote }) {
  const queryClient = useQueryClient()
  const { company } = useCompany()
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterMode, setFilterMode] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadQuotes = () => {
    setLoading(true)
    const params = {}
    if (filterMode) params.mode = filterMode
    if (search.trim()) params.search = search.trim()
    api
      .get('/quotes', { params })
      .then((r) => setQuotes(r.data))
      .catch(() => toast.error('Error al cargar el historial'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadQuotes()
  }, [filterMode, search])

  const openDetail = async (q) => {
    setSelected(q)
    setDetail(null)
    try {
      const { data } = await api.get(`/quotes/${q.id}`)
      setDetail(data)
    } catch {
      toast.error('No se pudo cargar el detalle de la cotización')
    }
  }

  const handleDeleteQuote = async (id) => {
    if (
      !window.confirm(
        '¿Eliminar esta cotización? Si era una venta REAL, las unidades se restituirán al inventario.'
      )
    )
      return
    setDeleting(true)
    try {
      await api.delete(`/quotes/${id}`)
      toast.success('Cotización eliminada')
      setSelected(null)
      setDetail(null)
      loadQuotes()
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar cotización')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Filtros de Historial */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente, NIT o COT-0001..."
            style={{ paddingLeft: 42, paddingRight: search ? 38 : 14 }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#888',
                padding: 4,
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <select
          value={filterMode}
          onChange={(e) => setFilterMode(e.target.value)}
          style={{ flex: '0 1 220px', minWidth: 180, fontWeight: 700, fontSize: 15 }}
        >
          <option value="">Todos los modos</option>
          <option value="REAL">Solo Ventas (REAL)</option>
          <option value="DEMO">Solo Demos (DEMO)</option>
        </select>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Spinner size={32} />
        </div>
      ) : quotes.length === 0 ? (
        <EmptyState icon="📋" title="Sin cotizaciones" subtitle="Las cotizaciones aparecerán aquí" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {quotes.map((q) => (
            <button
              key={q.id}
              onClick={() => openDetail(q)}
              style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
            >
              <div
                style={{
                  background: '#fff',
                  border: '1px solid #e0e0e0',
                  borderLeft: `5px solid ${q.mode === 'REAL' ? 'var(--success)' : 'var(--accent)'}`,
                  borderRadius: 12,
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  boxShadow: '0 1px 4px rgba(0,0,0,.05)',
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: q.mode === 'REAL' ? '#d4edda' : '#fff0f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FileText size={20} color={q.mode === 'REAL' ? 'var(--success)' : 'var(--accent)'} />
                </div>
                <div style={{ flex: '1 1 170px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: 16, color: '#111' }}>
                      COT-{String(q.id).padStart(4, '0')}
                    </span>
                    <Badge color={q.mode === 'REAL' ? 'success' : 'danger'}>{q.mode}</Badge>
                  </div>
                  <p
                    className="clamp-2"
                    style={{
                      fontSize: 14,
                      color: '#666',
                      lineHeight: 1.35,
                    }}
                  >
                    {q.client_name || 'Sin nombre'} · {formatDate(q.created_at)}
                  </p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 'auto' }}>
                  <p
                    style={{
                      fontWeight: 900,
                      fontSize: 17,
                      color: q.mode === 'REAL' ? 'var(--success)' : 'var(--accent)',
                    }}
                  >
                    {formatCurrency(q.total)}
                  </p>
                  <ChevronRight size={16} style={{ color: '#aaa', marginTop: 4 }} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal
        open={!!selected}
        onClose={() => {
          setSelected(null)
          setDetail(null)
        }}
        title={selected ? `Cotización COT-${String(selected.id).padStart(4, '0')}` : ''}
      >
        {!detail ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
            <Spinner />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <Badge color={detail.mode === 'REAL' ? 'success' : 'danger'}>{detail.mode}</Badge>
                <span style={{ fontSize: 14, color: '#666' }}>{formatDate(detail.created_at)}</span>
              </div>
              <button
                onClick={() => handleDeleteQuote(detail.id)}
                disabled={deleting}
                title="Eliminar cotización"
                style={{
                  background: '#fee2e2',
                  color: 'var(--danger)',
                  border: 'none',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 14,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Trash2 size={15} /> Eliminar
              </button>
            </div>
            {(detail.client_name || detail.client_info || detail.client_phone) && (
              <div
                style={{
                  background: '#f9f9f9',
                  border: '1px solid #e0e0e0',
                  borderRadius: 12,
                  padding: '14px 16px',
                }}
              >
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#777',
                    marginBottom: 4,
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                  }}
                >
                  Cliente
                </p>
                <p style={{ fontWeight: 800, fontSize: 16 }}>{detail.client_name || 'Sin nombre'}</p>
                {detail.client_info && <p style={{ fontSize: 15, color: '#555' }}>C.C / NIT: {detail.client_info}</p>}
                {detail.client_phone && <p style={{ fontSize: 15, color: '#555' }}>Tel: {detail.client_phone}</p>}
              </div>
            )}
            {(() => {
              const productItems = (detail.items || []).filter((i) => i.item_type !== 'labor')
              const laborForPdf = (detail.items || [])
                .filter((i) => i.item_type === 'labor')
                .map((i) => ({
                  description: i.product_name || i.description,
                  unitPrice: Number(i.unit_price),
                  qty: i.quantity,
                }))
              return (
                <>
                  <div>
                    {productItems.map((i) => (
                      <div
                        key={i.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '11px 0',
                          borderBottom: '1px solid #f0f0f0',
                          fontSize: 15,
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontWeight: 700, fontSize: 16 }}>{i.product_name}</p>
                          <p style={{ color: '#666', fontSize: 14 }}>
                            {i.quantity} × {formatCurrency(i.unit_price)}
                          </p>
                        </div>
                        <p style={{ fontWeight: 800, fontSize: 16, flexShrink: 0 }}>{formatCurrency(i.subtotal)}</p>
                      </div>
                    ))}
                    {laborForPdf.length > 0 && (
                      <>
                        <p
                          style={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: 'var(--accent)',
                            textTransform: 'uppercase',
                            letterSpacing: '.06em',
                            marginTop: 12,
                            marginBottom: 4,
                          }}
                        >
                          Mano de obra / Servicios
                        </p>
                        {laborForPdf.map((l, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: 10,
                              padding: '11px 0',
                              borderBottom: '1px solid #f0f0f0',
                              fontSize: 15,
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <p style={{ fontWeight: 700, fontSize: 16 }}>{l.description}</p>
                              <p style={{ color: '#666', fontSize: 14 }}>
                                {l.qty} × {formatCurrency(l.unitPrice)}
                              </p>
                            </div>
                            <p style={{ fontWeight: 800, fontSize: 16, flexShrink: 0 }}>
                              {formatCurrency(l.unitPrice * l.qty)}
                            </p>
                          </div>
                        ))}
                      </>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14 }}>
                      <span style={{ fontWeight: 800, fontSize: 17 }}>TOTAL</span>
                      <span style={{ fontSize: 24, fontWeight: 900, color: 'var(--accent)' }}>
                        {formatCurrency(detail.total)}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                    <Btn
                      onClick={() => {
                        setSelected(null)
                        onEditQuote(detail)
                      }}
                      variant="ghost"
                      style={{ flex: '1 1 130px' }}
                    >
                      ✏️ Modificar
                    </Btn>
                    <Btn
                      onClick={() => generatePDF(detail, productItems, laborForPdf, 'print', company)}
                      variant="ghost"
                      style={{ flex: '1 1 130px' }}
                    >
                      <FileText size={17} /> Imprimir
                    </Btn>
                    <Btn
                      onClick={() => generatePDF(detail, productItems, laborForPdf, 'share', company)}
                      style={{
                        flex: '1 1 130px',
                        background: '#25D366',
                        color: '#fff',
                        border: 'none',
                      }}
                    >
                      📲 Enviar
                    </Btn>
                  </div>
                </>
              )
            })()}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default function Quotes() {
  const [tab, setTab] = useState('new')
  const [editingQuote, setEditingQuote] = useState(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <h1 style={{ fontSize: 'clamp(23px, 5vw, 28px)', fontWeight: 900, color: '#111' }}>Cotizaciones</h1>
      <div style={{ display: 'flex', gap: 0, borderRadius: 12, overflow: 'hidden', border: '2px solid #111' }}>
        {[
          ['new', editingQuote ? `✏️ Editando COT-${String(editingQuote.id).padStart(4, '0')}` : '+ Nueva cotización'],
          ['history', 'Historial'],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => {
              if (v === 'new' && !editingQuote && tab === 'new') return
              setTab(v)
              if (v === 'history') setEditingQuote(null)
            }}
            style={{
              flex: 1,
              padding: '13px 14px',
              fontSize: 16,
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              transition: 'all .15s',
              background: tab === v ? '#111' : '#fff',
              color: tab === v ? '#fff' : '#666',
              borderRight: v === 'new' ? '2px solid #111' : 'none',
              letterSpacing: '.02em',
            }}
          >
            {l}
          </button>
        ))}
      </div>
      {tab === 'new' ? (
        <NewQuote
          onDone={() => {
            setTab('history')
            setEditingQuote(null)
          }}
          editingQuote={editingQuote}
          onCancelEdit={() => setEditingQuote(null)}
        />
      ) : (
        <QuoteHistory
          onEditQuote={(q) => {
            setEditingQuote(q)
            setTab('new')
          }}
        />
      )}
    </div>
  )
}
