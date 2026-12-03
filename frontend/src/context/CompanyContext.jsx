import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const STORAGE_KEY = 'rl_company_settings'

export const DEFAULT_COMPANY = {
  id: 1,
  businessName: 'RL Sistemas',
  ownerName: 'Rafael Jácome',
  tagline: 'Cámaras de Seguridad',
  nit: '1065885701',
  address: 'Calle 5 # 3-76 Local 1',
  city: 'Aguachica · Cesar (Colombia)',
  phones: '318 815 6992 · 314 797 3129',
  logoUrl: null,
  quoteValidityDays: 2,
  quoteNotes: 'Los precios incluyen equipos de alta calidad con garantía directa del fabricante.',
}

const CompanyContext = createContext(null)

function readCachedCompany() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return { ...DEFAULT_COMPANY, ...JSON.parse(raw) }
    }
  } catch {
    // ignore corrupted cache
  }
  return DEFAULT_COMPANY
}

export function CompanyProvider({ children }) {
  const [company, setCompany] = useState(readCachedCompany)
  const [loading, setLoading] = useState(true)

  const persist = useCallback((next) => {
    const merged = { ...DEFAULT_COMPANY, ...(next || {}) }
    setCompany(merged)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
    } catch {
      // ignore storage quota errors
    }
    return merged
  }, [])

  const refreshCompany = useCallback(async () => {
    try {
      const { data } = await api.get('/company')
      persist(data)
      return data
    } catch {
      return null
    } finally {
      setLoading(false)
    }
  }, [persist])

  useEffect(() => {
    refreshCompany()
  }, [refreshCompany])

  useEffect(() => {
    if (company?.businessName) {
      document.title = `${company.businessName} — Gestión de Inventario y Cotizaciones`
    }
  }, [company?.businessName])

  const updateCompany = async (payload) => {
    const { data } = await api.put('/company', payload)
    return persist(data)
  }

  const uploadLogo = async (file) => {
    const fd = new FormData()
    fd.append('logo', file, file.name)
    const { data } = await api.post('/company/logo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return persist(data)
  }

  const removeLogo = async () => {
    const { data } = await api.delete('/company/logo')
    return persist(data)
  }

  return (
    <CompanyContext.Provider
      value={{
        company,
        loading,
        refreshCompany,
        updateCompany,
        uploadLogo,
        removeLogo,
      }}
    >
      {children}
    </CompanyContext.Provider>
  )
}

export const useCompany = () => useContext(CompanyContext)
