import { WifiOff, Download } from 'lucide-react'
import { useNetworkStatus } from '../hooks/useNetworkStatus'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { useCompany } from '../context/CompanyContext'

export function PwaBanner() {
  const isOnline = useNetworkStatus()
  const { canInstall, promptInstall } = usePwaInstall()
  const { company } = useCompany()

  return (
    <>
      {!isOnline && (
        <div
          role="alert"
          style={{
            background: '#990000',
            color: '#ffffff',
            padding: '10px 16px',
            fontSize: 14,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            textAlign: 'center',
            flexWrap: 'wrap',
          }}
        >
          <WifiOff size={18} />
          <span>
            Estás sin conexión a Internet. Puedes consultar borradores locales, pero guardar cambios requiere conexión.
          </span>
        </div>
      )}

      {canInstall && (
        <div
          style={{
            background: '#1a1a1a',
            color: '#ffffff',
            padding: '10px 16px',
            fontSize: 14,
            borderBottom: '1px solid #333',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontWeight: 600, flex: '1 1 220px' }}>
            📲 Instala <strong>{company?.businessName || 'RL Sistemas'}</strong> como aplicación en tu dispositivo.
          </span>
          <button
            onClick={promptInstall}
            style={{
              background: 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '8px 16px',
              fontSize: 14,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexShrink: 0,
            }}
          >
            <Download size={16} /> Instalar App
          </button>
        </div>
      )}
    </>
  )
}
