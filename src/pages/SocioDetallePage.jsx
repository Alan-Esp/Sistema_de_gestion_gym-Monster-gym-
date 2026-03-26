import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  ArrowLeft, CreditCard, Clock, User,
  Phone, Calendar, Lock, Unlock, XCircle, UserX
} from 'lucide-react'

function EstadoBadge({ estado, fechaVenc }) {
  if (!estado) return <span className="badge" style={{ background: '#1c1c1c', color: '#6b7280', fontSize: 14, padding: '6px 14px' }}>Sin membresía</span>
  const dias = fechaVenc
    ? (new Date(fechaVenc + 'T00:00:00') - new Date()) / 86400000
    : 999
  if (estado === 'activa' && dias > 3)
    return <span className="badge badge-activa" style={{ fontSize: 14, padding: '6px 14px' }}>ACTIVA</span>
  if (estado === 'activa' && dias >= 0 && dias <= 3)
    return <span className="badge badge-amarillo" style={{ fontSize: 14, padding: '6px 14px' }}>POR VENCER</span>
  if (estado === 'activa' && dias < 0)
    return <span className="badge badge-vencida" style={{ fontSize: 14, padding: '6px 14px' }}>VENCIDA</span>
  if (estado === 'vencida')
    return <span className="badge badge-vencida" style={{ fontSize: 14, padding: '6px 14px' }}>VENCIDA</span>
  if (estado === 'congelada')
    return <span className="badge badge-congelada" style={{ fontSize: 14, padding: '6px 14px' }}>CONGELADA</span>
  if (estado === 'cancelada')
    return <span className="badge badge-cancelada" style={{ fontSize: 14, padding: '6px 14px' }}>CANCELADA</span>
  return null
}

export default function SocioDetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { empleado } = useAuth()
  const [socio, setSocio] = useState(null)
  const [historial, setHistorial] = useState([])
  const [visitas, setVisitas] = useState({ historial: [], mes: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [id])

  const loadData = async () => {
    setLoading(true)
    try {
      const [s, h, hist, mes] = await Promise.all([
        window.api.socios.getById(parseInt(id)),
        window.api.membresias.historialPagos(parseInt(id)),
        window.api.visitas.getHistorialSocio({ id_socio: parseInt(id), limite: 30 }),
        window.api.visitas.getContadorMesSocio(parseInt(id))
      ])
      setSocio(s)
      setHistorial(h || [])
      setVisitas({ historial: hist || [], mes: mes || 0 })
    } finally {
      setLoading(false)
    }
  }

  const handleCongelar = async () => {
    if (!socio?.id_membresia) return
    const ok = window.confirm('¿Congelar esta membresía? El socio no podrá acceder hasta descongelarla.')
    if (!ok) return
    const r = await window.api.membresias.congelar({ id_membresia: socio.id_membresia })
    if (r.success) {
      toast.success(`Membresía congelada. Máximo hasta: ${r.fecha_max_descongelar}`)
      loadData()
    }
  }

  const handleDescongelar = async () => {
    if (!socio?.id_membresia) return
    const r = await window.api.membresias.descongelar(socio.id_membresia)
    if (r.success) {
      toast.success(`Membresía descongelada. Nuevo vencimiento: ${r.nueva_fecha_vencimiento}`)
      loadData()
    }
  }

  const handleCancelar = async () => {
    if (!socio?.id_membresia) return
    const ok = window.confirm('¿Cancelar esta membresía? Esta acción no se puede deshacer.')
    if (!ok) return
    const r = await window.api.membresias.cancelar({ id_membresia: socio.id_membresia })
    if (r.success) { toast.success('Membresía cancelada'); loadData() }
  }

  const handleDarDeBaja = async () => {
    const ok = window.confirm(`¿Dar de baja a ${socio.nombre_completo}?\n\nEl socio dejará de aparecer en las listas pero su historial de pagos y visitas se conserva.`)
    if (!ok) return
    const r = await window.api.socios.deactivate(socio.id_socio)
    if (r.success) {
      toast.success('Socio dado de baja')
      navigate('/socios')
    }
  }

  if (loading) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Cargando...</div>
  if (!socio) return <div style={{ padding: 40, color: 'var(--rojo)' }}>Socio no encontrado</div>

  const esAdmin = empleado?.rol === 'admin'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /></button>
        <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)' }}>DETALLE DEL SOCIO</h1>
      </div>

      {/* Perfil */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{
            width: 80, height: 80, borderRadius: 12, background: 'var(--bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--verde)', flexShrink: 0
          }}>
            {socio.foto_perfil
              ? <img src={socio.foto_perfil} alt="" style={{ width: '100%', height: '100%', borderRadius: 10, objectFit: 'cover' }} />
              : <User size={32} color="var(--verde)" />
            }
          </div>

          {/* Info */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>{socio.nombre_completo}</h2>
              <span style={{ color: 'var(--verde)', fontWeight: 700, fontSize: 14 }}>#{socio.id_socio}</span>
              <EstadoBadge estado={socio.membresia_estado} fechaVenc={socio.fecha_vencimiento} />
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-muted)' }}>
              {socio.telefono && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={13} /> {socio.telefono}
                </span>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={13} />
                Registrado: {new Date(socio.fecha_registro + 'T00:00:00').toLocaleDateString('es-MX')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Clock size={13} />
                Visitas este mes: <strong style={{ color: 'var(--verde)' }}>{visitas.mes}</strong>
              </span>
            </div>

            {socio.membresia_estado === 'activa' && socio.fecha_vencimiento && (
              <div style={{ fontSize: 13 }}>
                Vence: <strong>{new Date(socio.fecha_vencimiento + 'T00:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
                {' · '}Modalidad: <strong style={{ color: 'var(--verde)' }}>{socio.membresia_modalidad}</strong>
              </div>
            )}
          </div>

          {/* Acciones */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button className="btn btn-primary" onClick={() => navigate(`/socios/${id}/pago`)}>
              <CreditCard size={15} /> Registrar Pago
            </button>

            {esAdmin && socio.id_membresia && (
              <>
                {socio.membresia_estado === 'activa' && (
                  <button className="btn btn-secondary" onClick={handleCongelar}>
                    <Lock size={15} /> Congelar
                  </button>
                )}
                {socio.membresia_estado === 'congelada' && (
                  <button className="btn btn-secondary" onClick={handleDescongelar}>
                    <Unlock size={15} /> Descongelar
                  </button>
                )}
                {['activa', 'congelada'].includes(socio.membresia_estado) && (
                  <button className="btn btn-danger" onClick={handleCancelar}>
                    <XCircle size={15} /> Cancelar
                  </button>
                )}
              </>
            )}

            {esAdmin && (
              <button
                className="btn btn-danger"
                style={{ marginTop: 8, opacity: 0.7 }}
                onClick={handleDarDeBaja}
              >
                <UserX size={15} /> Dar de baja
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Historial pagos */}
      <div>
        <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
          Historial de Pagos
        </h3>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {historial.length === 0 ? (
            <div style={{ padding: 24, color: 'var(--text-muted)', textAlign: 'center' }}>Sin pagos registrados</div>
          ) : (
            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Modalidad</th>
                  <th>Monto</th>
                  <th>Vencimiento</th>
                  <th>Estado</th>
                  <th>Empleado</th>
                </tr>
              </thead>
              <tbody>
                {historial.map(m => (
                  <tr key={m.id_membresia}>
                    <td style={{ fontSize: 12 }}>{new Date(m.fecha_inicio + 'T00:00:00').toLocaleDateString('es-MX')}</td>
                    <td style={{ textTransform: 'capitalize' }}>{m.modalidad}</td>
                    <td style={{ color: 'var(--verde)', fontWeight: 700 }}>${m.monto_pagado}</td>
                    <td style={{ fontSize: 12 }}>{new Date(m.fecha_vencimiento + 'T00:00:00').toLocaleDateString('es-MX')}</td>
                    <td>
                      <span className={`badge badge-${m.estado}`}>{m.estado}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{m.nombre_empleado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Últimas visitas */}
      <div>
        <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
          Últimas 30 Visitas
        </h3>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {visitas.historial.length === 0 ? (
            <div style={{ padding: 24, color: 'var(--text-muted)', textAlign: 'center' }}>Sin visitas registradas</div>
          ) : (
            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha y Hora</th>
                  <th>Método</th>
                </tr>
              </thead>
              <tbody>
                {visitas.historial.map(v => (
                  <tr key={v.id_visita}>
                    <td>{new Date(v.fecha_hora).toLocaleString('es-MX')}</td>
                    <td style={{ textTransform: 'capitalize', color: v.metodo_acceso === 'huella' ? 'var(--verde)' : 'var(--text-muted)' }}>
                      {v.metodo_acceso}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
