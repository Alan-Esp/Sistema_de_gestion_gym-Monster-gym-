import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Users, UserPlus, CreditCard, DollarSign,
  AlertTriangle, Clock, CheckCircle, XCircle
} from 'lucide-react'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { empleado } = useAuth()
  const navigate = useNavigate()
  const [alertas, setAlertas] = useState([])
  const [visitasHoy, setVisitasHoy] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [alts, visitas] = await Promise.all([
        window.api.socios.getAlertasVencimiento(),
        window.api.visitas.getContadorDia()
      ])
      setAlertas(alts || [])
      setVisitasHoy(visitas || 0)
    } finally {
      setLoading(false)
    }
  }

  const vencidosHoy = alertas.filter(a => a.dias_restantes <= 0)
  const porVencer = alertas.filter(a => a.dias_restantes > 0 && a.dias_restantes <= 3)

  const accesosRapidos = [
    { icon: CreditCard, label: 'Registrar Pago', desc: 'Cobrar membresía', color: 'var(--verde)', to: '/socios' },
    { icon: UserPlus,   label: 'Nuevo Socio',    desc: 'Registrar socio', color: '#3b82f6',     to: '/socios/nuevo' },
    { icon: Users,      label: 'Buscar Socio',   desc: 'Buscar por nombre/ID', color: '#8b5cf6', to: '/socios' },
    { icon: DollarSign, label: 'Corte de Caja',  desc: 'Cerrar turno',   color: '#f59e0b',     to: '/corte' },
  ]

  return (
    <div className={styles.page}>
      {/* Saludo */}
      <div className={styles.saludo}>
        <h1 className="font-gym" style={{ fontSize: 32, color: 'var(--verde)' }}>
          BIENVENIDO, {empleado?.nombre?.toUpperCase()}
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        <div className="card" style={{ borderColor: 'var(--verde)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: '#16a34a20', borderRadius: 10, padding: 10 }}>
              <Clock size={24} color="var(--verde)" />
            </div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--verde)' }}>{visitasHoy}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Visitas hoy</div>
            </div>
          </div>
        </div>

        <div className="card" style={{ borderColor: vencidosHoy.length > 0 ? 'var(--rojo)' : 'var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: '#ef444420', borderRadius: 10, padding: 10 }}>
              <XCircle size={24} color="var(--rojo)" />
            </div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--rojo)' }}>{vencidosHoy.length}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Vencidos hoy</div>
            </div>
          </div>
        </div>

        <div className="card" style={{ borderColor: porVencer.length > 0 ? 'var(--amarillo)' : 'var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: '#eab30820', borderRadius: 10, padding: 10 }}>
              <AlertTriangle size={24} color="var(--amarillo)" />
            </div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--amarillo)' }}>{porVencer.length}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Por vencer (3 días)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
          Accesos Rápidos
        </h2>
        <div className={styles.accesos}>
          {accesosRapidos.map(({ icon: Icon, label, desc, color, to }) => (
            <button key={label} className={styles.accesoBtn} onClick={() => navigate(to)}>
              <div style={{ background: color + '20', borderRadius: 12, padding: 14, marginBottom: 8 }}>
                <Icon size={28} color={color} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Panel de alertas */}
      {alertas.length > 0 && (
        <div>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
            Alertas de Vencimiento
          </h2>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="tabla">
              <thead>
                <tr>
                  <th>Socio</th>
                  <th>Vence</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {alertas.map(a => {
                  const vencido = a.dias_restantes <= 0
                  const hoy = a.dias_restantes === 0
                  return (
                    <tr key={a.id_socio}>
                      <td style={{ fontWeight: 600 }}>{a.nombre_completo}</td>
                      <td>{new Date(a.fecha_vencimiento + 'T00:00:00').toLocaleDateString('es-MX')}</td>
                      <td>
                        {vencido ? (
                          <span className="badge badge-vencida">Vencida</span>
                        ) : (
                          <span className="badge badge-amarillo">
                            {a.dias_restantes === 0 ? 'Vence hoy' : `${Math.ceil(a.dias_restantes)} día(s)`}
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '4px 12px', fontSize: 12 }}
                          onClick={() => navigate(`/socios/${a.id_socio}/pago`)}
                        >
                          Renovar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
