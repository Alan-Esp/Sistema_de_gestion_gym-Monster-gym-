import { useState, useEffect } from 'react'
import { Clock, RefreshCw } from 'lucide-react'

export default function VisitasPage() {
  const [visitas, setVisitas] = useState([])
  const [contador, setContador] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const [v, c] = await Promise.all([
      window.api.visitas.getDelDia(),
      window.api.visitas.getContadorDia()
    ])
    setVisitas(v || [])
    setContador(c || 0)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)' }}>VISITAS DE HOY</h1>
        <button className="btn btn-secondary" onClick={load}>
          <RefreshCw size={15} /> Actualizar
        </button>
      </div>

      {/* Contador */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, borderColor: 'var(--verde)' }}>
        <div style={{ background: '#16a34a20', borderRadius: 12, padding: 14 }}>
          <Clock size={32} color="var(--verde)" />
        </div>
        <div>
          <div style={{ fontSize: 48, fontWeight: 900, color: 'var(--verde)', lineHeight: 1 }}>{contador}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            Visitas registradas hoy — {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Cargando...</div>
        ) : visitas.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Sin visitas registradas hoy</div>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>#</th>
                <th>Hora</th>
                <th>Socio</th>
                <th>Método</th>
              </tr>
            </thead>
            <tbody>
              {visitas.map((v, i) => (
                <tr key={v.id_visita}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{visitas.length - i}</td>
                  <td style={{ fontWeight: 600, color: 'var(--verde)' }}>
                    {new Date(v.fecha_hora).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ fontWeight: 600 }}>{v.nombre_completo}</td>
                  <td>
                    <span style={{
                      fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                      padding: '2px 8px', borderRadius: 99,
                      background: v.metodo_acceso === 'huella' ? '#16a34a20' : '#1e3a5f',
                      color: v.metodo_acceso === 'huella' ? 'var(--verde)' : '#93c5fd'
                    }}>
                      {v.metodo_acceso}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
