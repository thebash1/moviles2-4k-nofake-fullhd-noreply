import { useEffect, useState, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import { Btn, Badge, Spinner, Modal, EmptyState } from '../components/ui'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'
import { Plus, Search, Edit2, Trash2, Filter, X, Camera, Package, ArrowUpDown } from 'lucide-react'

function StockBadge({ stock, minStock }) {
  if (stock === 0) return <Badge color="danger">Sin stock</Badge>
  if (stock <= minStock) return <Badge color="warning">{stock} ud.</Badge>
  return <Badge color="success">{stock} ud.</Badge>
}

function Label({ children }) {
  return (
    <label
      style={{
        fontSize: 13,
        fontWeight: 700,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '.05em',
        display: 'block',
        marginBottom: 6,
      }}
    >
      {children}
    </label>
  )
}

function ProductForm({ initial, categories, onSave, onClose }) {
  const [form, setForm] = useState(
    initial
      ? {
          name: initial.name || '',
          description: initial.description || '',
          price: initial.price ?? '',
          stock: initial.stock ?? 0,
          min_stock: initial.min_stock ?? 5,
          category_id: initial.category_id || '',
        }
      : { name: '', description: '', price: '', stock: '0', min_stock: '5', category_id: '' }
  )
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(initial?.image_url || null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const pickImage = (e) => {
    const f = e.target.files[0]
    if (f) {
      setImage(f)
      setPreview(URL.createObjectURL(f))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!String(form.name).trim()) {
      toast.error('El nombre del producto es obligatorio')
      return
    }
    if (form.price === '' || Number(form.price) < 0) {
      toast.error('Ingresa un precio válido mayor o igual a 0')
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('name', String(form.name).trim())
      if (form.description) fd.append('description', String(form.description).trim())
      fd.append('price', form.price)
      fd.append('stock', form.stock !== '' ? form.stock : 0)
      fd.append('min_stock', form.min_stock !== '' ? form.min_stock : 5)
      if (form.category_id) fd.append('category_id', form.category_id)
      if (image) fd.append('image', image, image.name)

      const config = { headers: { 'Content-Type': 'multipart/form-data' } }
      const res = initial?.id
        ? await api.put(`/products/${initial.id}`, fd, config)
        : await api.post('/products', fd, config)
      toast.success(initial?.id ? 'Producto actualizado' : 'Producto creado')
      onSave(res.data)
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al guardar el producto')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Foto */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div
          onClick={() => fileRef.current.click()}
          style={{
            width: 100,
            height: 100,
            borderRadius: 14,
            overflow: 'hidden',
            cursor: 'pointer',
            border: '2px dashed var(--border)',
            background: 'var(--surface2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {preview ? (
            <img src={preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Camera size={30} color="var(--muted2)" />
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={pickImage} />
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: 'var(--accent)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {preview ? 'Cambiar foto' : 'Agregar foto'}
        </button>
      </div>

      <div>
        <Label>Nombre del producto *</Label>
        <input
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          required
          placeholder="Ej: Cámara Domo 3K Hikvision"
        />
      </div>
      <div>
        <Label>Descripción</Label>
        <textarea
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          rows={2}
          placeholder="Descripción breve del producto..."
        />
      </div>
      <div className="responsive-grid-2">
        <div>
          <Label>Precio (COP) *</Label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            required
            step="0.01"
            min="0"
            placeholder="0"
          />
        </div>
        <div>
          <Label>Stock actual</Label>
          <input
            type="number"
            value={form.stock}
            onChange={(e) => set('stock', e.target.value)}
            min="0"
            placeholder="0"
          />
        </div>
      </div>
      <div className="responsive-grid-2">
        <div>
          <Label>Stock mínimo</Label>
          <input
            type="number"
            value={form.min_stock}
            onChange={(e) => set('min_stock', e.target.value)}
            min="0"
            placeholder="5"
          />
        </div>
        <div>
          <Label>Categoría</Label>
          <select value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
            <option value="">Sin categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
        <Btn type="button" variant="ghost" onClick={onClose} style={{ flex: 1 }}>
          Cancelar
        </Btn>
        <Btn type="submit" disabled={saving} style={{ flex: 1, background: 'var(--accent)' }}>
          {saving ? <Spinner size={18} /> : initial?.id ? 'Actualizar' : 'Crear producto'}
        </Btn>
      </div>
    </form>
  )
}

function CategoriesManager({ categories, onChange, onClose }) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)

  const handleCreate = async () => {
    if (!newName.trim()) return
    setSaving(true)
    try {
      const { data } = await api.post('/products/categories', { name: newName.trim() })
      onChange([...categories, data].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
      toast.success('Categoría creada')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al crear categoría')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (cat) => {
    setEditingId(cat.id)
    setEditName(cat.name)
  }

  const handleUpdate = async (id) => {
    if (!editName.trim()) return
    setSaving(true)
    try {
      const { data } = await api.put(`/products/categories/${id}`, { name: editName.trim() })
      onChange(categories.map((c) => (c.id === id ? data : c)).sort((a, b) => a.name.localeCompare(b.name)))
      setEditingId(null)
      toast.success('Categoría actualizada')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al actualizar')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta categoría? Los productos que la usan quedarán sin categoría.')) return
    setSaving(true)
    try {
      await api.delete(`/products/categories/${id}`)
      onChange(categories.filter((c) => c.id !== id))
      toast.success('Categoría eliminada')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Error al eliminar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nueva categoría"
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <Btn onClick={handleCreate} disabled={saving} style={{ background: 'var(--accent)', flexShrink: 0 }}>
          {saving ? <Spinner size={16} /> : <Plus size={20} />}
        </Btn>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 340, overflowY: 'auto' }}>
        {categories.length === 0 && (
          <p style={{ fontSize: 15, color: 'var(--muted)', textAlign: 'center', padding: '12px 0' }}>
            Sin categorías todavía
          </p>
        )}
        {categories.map((cat) => (
          <div
            key={cat.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              border: '1px solid var(--border)',
              borderRadius: 10,
            }}
          >
            {editingId === cat.id ? (
              <>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdate(cat.id)}
                  style={{ flex: 1 }}
                  autoFocus
                />
                <button
                  onClick={() => handleUpdate(cat.id)}
                  disabled={saving}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: '#eff6ff',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--accent)',
                    fontSize: 16,
                    fontWeight: 800,
                    display: 'flex',
                  }}
                >
                  {saving ? <Spinner size={15} /> : '✓'}
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: 'var(--surface2)',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <X size={18} />
                </button>
              </>
            ) : (
              <>
                <span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>{cat.name}</span>
                <button
                  onClick={() => startEdit(cat)}
                  title="Editar categoría"
                  style={{
                    padding: 9,
                    borderRadius: 8,
                    background: '#eff6ff',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--accent)',
                    display: 'flex',
                  }}
                >
                  <Edit2 size={17} />
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
                  disabled={saving}
                  title="Eliminar categoría"
                  style={{
                    padding: 9,
                    borderRadius: 8,
                    background: '#fee2e2',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--danger)',
                    display: 'flex',
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>
      <Btn variant="ghost" onClick={onClose}>
        Cerrar
      </Btn>
    </div>
  )
}

export default function Inventory() {
  const queryClient = useQueryClient()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterLow, setFilterLow] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [showFilters, setShowFilters] = useState(false)
  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [showCatManager, setShowCatManager] = useState(false)

  const load = async () => {
    try {
      const params = {}
      if (search) params.search = search
      if (filterCat) params.category = filterCat
      if (filterLow) params.lowStock = 'true'
      const [p, c] = await Promise.all([
        api.get('/products', { params }),
        api.get('/products/categories'),
      ])
      setProducts(p.data)
      setCategories(c.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cargar inventario')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [search, filterCat, filterLow])

  const handleSave = (product) => {
    if (modal?.id) {
      setProducts((ps) => ps.map((p) => (p.id === product.id ? product : p)))
    } else {
      setProducts((ps) => [product, ...ps])
    }
    setModal(null)
    queryClient.invalidateQueries({ queryKey: ['dashboardStats'] })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este producto del catálogo?')) return
    setDeleting(id)
    try {
      await api.delete(`/products/${id}`)
      setProducts((ps) => ps.filter((p) => p.id !== id))
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] })
      toast.success('Producto eliminado')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar')
    } finally {
      setDeleting(null)
    }
  }

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return Number(a.price) - Number(b.price)
    if (sortBy === 'price-desc') return Number(b.price) - Number(a.price)
    if (sortBy === 'stock-asc') return a.stock - b.stock
    return (a.name || '').localeCompare(b.name || '')
  })

  const activeFilters = [filterCat, filterLow].filter(Boolean).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div className="page-header-bar">
        <div>
          <h1 style={{ fontSize: 'clamp(23px, 5vw, 28px)', fontWeight: 900 }}>Inventario</h1>
          <p style={{ fontSize: 15, color: 'var(--muted)', marginTop: 2 }}>{sortedProducts.length} productos</p>
        </div>
        <div className="page-header-actions">
          <Btn variant="ghost" size="sm" onClick={() => setShowCatManager(true)}>
            Categorías
          </Btn>
          <Btn size="sm" onClick={() => setModal('create')} style={{ background: 'var(--accent)', gap: 6 }}>
            <Plus size={18} /> Agregar
          </Btn>
        </div>
      </div>

      {/* Buscador */}
      <div style={{ position: 'relative' }}>
        <Search
          size={19}
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--muted2)',
            pointerEvents: 'none',
          }}
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o descripción..."
          style={{ paddingLeft: 42, paddingRight: search ? 42 : 14 }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--muted)',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filtros y Ordenamiento */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 16px',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              border: `1.5px solid ${activeFilters ? 'var(--accent)' : 'var(--border)'}`,
              background: activeFilters ? '#fff0f0' : '#fff',
              color: activeFilters ? 'var(--accent)' : 'var(--muted)',
              minHeight: 44,
            }}
          >
            <Filter size={16} /> Filtros {activeFilters > 0 && `(${activeFilters})`}
          </button>
          {filterLow && (
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 13px',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                background: '#fee2e2',
                color: 'var(--danger)',
                border: '1.5px solid #fecaca',
              }}
            >
              ⚠ Stock bajo
              <button
                onClick={() => setFilterLow(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--danger)',
                  lineHeight: 1,
                  display: 'flex',
                }}
              >
                <X size={15} />
              </button>
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 200px', justifyContent: 'flex-end' }}>
          <ArrowUpDown size={16} color="var(--muted)" style={{ flexShrink: 0 }} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto', maxWidth: '100%', padding: '8px 12px', fontSize: 15, fontWeight: 600, minHeight: 44 }}
          >
            <option value="name">Ordenar: Nombre (A-Z)</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
            <option value="stock-asc">Stock: Menor disponibilidad</option>
          </select>
        </div>
      </div>

      {showFilters && (
        <div
          style={{
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div>
            <Label>Categoría</Label>
            <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
              <option value="">Todas las categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            <input
              type="checkbox"
              checked={filterLow}
              onChange={(e) => setFilterLow(e.target.checked)}
              style={{ accentColor: 'var(--accent)' }}
            />
            Solo productos con stock bajo / agotado
          </label>
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilterCat('')
              setFilterLow(false)
            }}
          >
            Limpiar filtros
          </Btn>
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Spinner size={32} />
        </div>
      ) : sortedProducts.length === 0 ? (
        <EmptyState icon="📦" title="Sin productos" subtitle="Agrega tu primer producto con el botón de arriba" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sortedProducts.map((product) => (
            <div key={product.id} className="inventory-card">
              {/* Imagen */}
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 12,
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <Package size={26} color="var(--muted2)" />
                )}
              </div>
              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  className="clamp-2"
                  style={{
                    fontWeight: 800,
                    fontSize: 16,
                    lineHeight: 1.3,
                    marginBottom: 2,
                  }}
                >
                  {product.name}
                </p>
                {product.category_name && (
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 5 }}>{product.category_name}</p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: 17, color: 'var(--accent)' }}>
                    {formatCurrency(product.price)}
                  </span>
                  <StockBadge stock={product.stock} minStock={product.min_stock} />
                </div>
              </div>
              {/* Acciones */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                <button
                  onClick={() => setModal(product)}
                  title="Editar producto"
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: '#eff6ff',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  disabled={deleting === product.id}
                  title="Eliminar producto"
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: '#fee2e2',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--danger)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {deleting === product.id ? <Spinner size={16} /> : <Trash2 size={18} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.id ? 'Editar producto' : 'Nuevo producto'}
      >
        {modal !== null && (
          <ProductForm
            initial={modal === 'create' ? null : modal}
            categories={categories}
            onSave={handleSave}
            onClose={() => setModal(null)}
          />
        )}
      </Modal>

      <Modal open={showCatManager} onClose={() => setShowCatManager(false)} title="Gestionar categorías">
        <CategoriesManager
          categories={categories}
          onChange={(newCats) => {
            setCategories(newCats)
            load()
          }}
          onClose={() => setShowCatManager(false)}
        />
      </Modal>
    </div>
  )
}
