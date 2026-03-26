import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, UserPlus, Eye } from 'lucide-react'
import styles from './SociosPage.module.css'

function getBadge(estado, fechaVenc) {
  if (!estado) return <span className="badge" style={{ background: '#1c1c1c', color: '#6b7280' }}>Sin membresía</span>
  if (estado === 'vencida') return <span className="badge badge-vencida">Vencida</span>
  if (estado === 'cancelada') return <span className="badge badge-cancelada">Cancelada</span>
  if (estado === 'congelada') return <span className="badge badge-congelada">Congelada</span>
  if (estado === 'activa') {
    const dias = fechaVenc
      ? (new Date(fechaVenc + 'T00:00:00') - new Date()) / 86400000
      : 999
    if (dias <= 3) return <span className="badge badge-amarillo">Por vencer</span>
    return <span className="badge badge-activa">Activa</span>
  }
  return null
}

export default function SociosPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [socios, setSocios] = useState([])
  const [loading, setLoading] = useState(false)
  const [initial, setInitial] = useState(true)

  const buscar = useCallback(async (q) => {
    setLoading(true)
    try {
      const res = q.trim().length >= 1
        ? await window.api.socios.search(q)
        : await window.api.socios.getAll()
      setSocios(res || [])
    } finally {
      setLoading(false)
      setInitial(false)
    }
  }, [])

  useEffect(() => {
    buscar('')
  }, [buscar])

  useEffect(() => {
    const timer = setTimeout(() => buscar(query), 300)
    return () => clearTimeout(timer)
  }, [query, buscar])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)' }}>SOCIOS</h1>
        <button className="btn btn-primary" onClick={() => navigate('/socios/nuevo')}>
          <UserPlus size={16} /> Nuevo Socio
        </button>
      </div>

      {/* Búsqueda */}
      <div style={{ position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="input"
          style={{ paddingLeft: 36 }}
          placeholder="Buscar por nombre o ID..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {/* Tabla */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Buscando...</div>
        ) : socios.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            {initial ? 'Cargando...' : 'No se encontraron socios'}
          </div>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Membresía</th>
                <th>Vencimiento</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {socios.map(s => (
                <tr key={s.id_socio} style={{ cursor: 'pointer' }} onClick={() => navigate(`/socios/${s.id_socio}`)}>
                  <td style={{ color: 'var(--verde)', fontWeight: 700 }}>#{s.id_socio}</td>
                  <td style={{ fontWeight: 600 }}>{s.nombre_completo}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.telefono || '—'}</td>
                  <td>{getBadge(s.membresia_estado, s.fecha_vencimiento)}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {s.fecha_vencimiento
                      ? new Date(s.fecha_vencimiento + 'T00:00:00').toLocaleDateString('es-MX')
                      : '—'}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost"
                      onClick={e => { e.stopPropagation(); navigate(`/socios/${s.id_socio}`) }}
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{socios.length} socio(s) encontrado(s)</div>
    </div>
  )
}
