import { useState, useEffect } from 'react'
import { format, subDays } from 'date-fns'
import { Search } from 'lucide-react'

export default function ReportesPage() {
  const [tab, setTab] = useState('cortes')
  const [cortes, setCortes] = useState([])
  const [visitasFiltro, setVisitasFiltro] = useState({
    fecha_inicio: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    fecha_fin: format(new Date(), 'yyyy-MM-dd')
  })
  const [visitasData, setVisitasData] = useState([])

  useEffect(() => {
    window.api.corte.getHistorico().then(data => setCortes(data || []))
  }, [])

  const buscarVisitas = async () => {
    const data = await window.api.visitas.getReportePorFechas(visitasFiltro)
    setVisitasData(data || [])
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)', marginBottom: 24 }}>REPORTES</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[{ key: 'cortes', label: 'Cortes de Caja' }, { key: 'visitas', label: 'Visitas por Fecha' }].map(t => (
          <button
            key={t.key}
            className="btn"
            style={{
              background: tab === t.key ? 'var(--verde)' : 'var(--bg-elevated)',
              color: tab === t.key ? '#000' : 'var(--text-muted)',
              border: `1px solid ${tab === t.key ? 'var(--verde)' : 'var(--border)'}`
            }}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'cortes' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {cortes.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Sin cortes registrados</div>
          ) : (
            <table className="tabla">
              <thead>
                <tr><th>Fecha</th><th>Empleado</th><th>Pagos</th><th>Total</th><th>Hora cierre</th></tr>
              </thead>
              <tbody>
                {cortes.map(c => (
                  <tr key={c.id_corte}>
                    <td>{new Date(c.fecha + 'T00:00:00').toLocaleDateString('es-MX')}</td>
                    <td style={{ fontWeight: 600 }}>{c.nombre_empleado}</td>
                    <td>{c.num_pagos}</td>
                    <td style={{ color: 'var(--verde)', fontWeight: 700 }}>${c.total_cobrado}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      {new Date(c.hora_cierre).toLocaleTimeString('es-MX')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'visitas' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
            <div>
              <label className="label">Desde</label>
              <input className="input" type="date" value={visitasFiltro.fecha_inicio}
                onChange={e => setVisitasFiltro(f => ({ ...f, fecha_inicio: e.target.value }))} />
            </div>
            <div>
              <label className="label">Hasta</label>
              <input className="input" type="date" value={visitasFiltro.fecha_fin}
                onChange={e => setVisitasFiltro(f => ({ ...f, fecha_fin: e.target.value }))} />
            </div>
            <button className="btn btn-primary" onClick={buscarVisitas}>
              <Search size={15} /> Buscar
            </button>
          </div>

          {visitasData.length > 0 && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 13, color: 'var(--text-muted)' }}>
                {visitasData.length} visitas encontradas
              </div>
              <table className="tabla">
                <thead>
                  <tr><th>Fecha/Hora</th><th>Socio</th><th>Método</th></tr>
                </thead>
                <tbody>
                  {visitasData.map(v => (
                    <tr key={v.id_visita}>
                      <td style={{ fontSize: 12 }}>{new Date(v.fecha_hora).toLocaleString('es-MX')}</td>
                      <td style={{ fontWeight: 600 }}>{v.nombre_completo}</td>
                      <td style={{ textTransform: 'capitalize', color: v.metodo_acceso === 'huella' ? 'var(--verde)' : 'var(--text-muted)' }}>
                        {v.metodo_acceso}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
