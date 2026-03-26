import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { ArrowLeft, CreditCard, Gift, Printer } from 'lucide-react'
import { format, addDays } from 'date-fns'

const DURACION = { mensual: 30, quincenal: 15, semanal: 7 }

export default function PagoPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { empleado } = useAuth()

  const [socio, setSocio] = useState(null)
  const [precios, setPrecios] = useState({})
  const [modalidad, setModalidad] = useState('mensual')
  const [fechaInicio, setFechaInicio] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [descuento, setDescuento] = useState({ aplica: false, monto: 0 })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadData() }, [id])

  useEffect(() => {
    if (socio) checkDescuento()
  }, [modalidad, socio])

  const loadData = async () => {
    const [s, precios] = await Promise.all([
      window.api.socios.getById(parseInt(id)),
      window.api.membresias.getPrecios()
    ])
    setSocio(s)
    const p = {}
    precios.forEach(pr => { p[pr.modalidad] = pr.precio })
    setPrecios(p)
  }

  const checkDescuento = async () => {
    if (modalidad !== 'mensual') { setDescuento({ aplica: false, monto: 0 }); return }
    const d = await window.api.membresias.calcularDescuento(parseInt(id))
    setDescuento(d)
  }

  const precioBase = precios[modalidad] || 0
  const montoFinal = descuento.aplica ? precioBase - descuento.monto : precioBase

  const fechaVencCalc = fechaInicio
    ? format(addDays(new Date(fechaInicio + 'T00:00:00'), DURACION[modalidad]), 'yyyy-MM-dd')
    : ''

  const handlePagar = async () => {
    if (!fechaInicio) { toast.error('Selecciona la fecha de inicio'); return }
    setSaving(true)
    try {
      const result = await window.api.membresias.registrarPago({
        id_socio: parseInt(id),
        modalidad,
        monto_pagado: montoFinal,
        fecha_inicio: fechaInicio,
        id_empleado: empleado.id_empleado
      })

      if (!result.success) { toast.error('Error al registrar el pago'); return }

      // Imprimir ticket
      const socioActual = await window.api.socios.getById(parseInt(id))
      await window.api.impresora.ticketPago({
        socio: socioActual,
        membresia: {
          modalidad,
          monto_pagado: montoFinal,
          fecha_inicio: result.fecha_inicio,
          fecha_vencimiento: result.fecha_vencimiento
        },
        empleado
      })

      toast.success('Pago registrado y ticket impreso')
      navigate(`/socios/${id}`)
    } finally {
      setSaving(false)
    }
  }

  if (!socio) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Cargando...</div>

  return (
    <div style={{ maxWidth: 560 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /></button>
        <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)' }}>REGISTRAR PAGO</h1>
      </div>

      {/* Info socio */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>{socio.nombre_completo}</div>
          <div style={{ color: 'var(--verde)', fontWeight: 700 }}>#{socio.id_socio}</div>
        </div>
        {socio.membresia_estado && (
          <span className={`badge badge-${socio.membresia_estado}`} style={{ marginLeft: 'auto' }}>
            {socio.membresia_estado}
          </span>
        )}
      </div>

      {/* Descuento de lealtad */}
      {descuento.aplica && (
        <div style={{
          background: '#16a34a15', border: '1px solid var(--verde)',
          borderRadius: 10, padding: '12px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <Gift size={20} color="var(--verde)" />
          <div>
            <div style={{ fontWeight: 700, color: 'var(--verde)' }}>¡Descuento de lealtad! −$100</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Este socio completó 6 meses consecutivos</div>
          </div>
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Modalidad */}
        <div>
          <label className="label">Modalidad</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {['mensual', 'quincenal', 'semanal'].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setModalidad(m)}
                style={{
                  padding: '12px 8px',
                  borderRadius: 10,
                  border: `2px solid ${modalidad === m ? 'var(--verde)' : 'var(--border)'}`,
                  background: modalidad === m ? '#16a34a15' : 'var(--bg-elevated)',
                  color: modalidad === m ? 'var(--verde)' : 'var(--text-primary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  textTransform: 'capitalize'
                }}
              >
                <div style={{ fontSize: 14 }}>{m}</div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>${precios[m] || '—'}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{DURACION[m]} días</div>
              </button>
            ))}
          </div>
        </div>

        {/* Fecha inicio */}
        <div>
          <label className="label">Fecha de Inicio</label>
          <input
            className="input"
            type="date"
            value={fechaInicio}
            onChange={e => setFechaInicio(e.target.value)}
          />
        </div>

        {/* Resumen */}
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)' }}>Inicio:</span>
            <span style={{ fontWeight: 600 }}>
              {fechaInicio ? new Date(fechaInicio + 'T00:00:00').toLocaleDateString('es-MX') : '—'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)' }}>Vencimiento:</span>
            <span style={{ fontWeight: 600, color: 'var(--verde)' }}>
              {fechaVencCalc ? new Date(fechaVencCalc + 'T00:00:00').toLocaleDateString('es-MX') : '—'}
            </span>
          </div>
          {descuento.aplica && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Descuento lealtad:</span>
              <span style={{ color: 'var(--verde)', fontWeight: 700 }}>−${descuento.monto}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 10, marginTop: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Total a cobrar:</span>
            <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--verde)' }}>${montoFinal} MXN</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
          <button
            className="btn btn-primary"
            onClick={handlePagar}
            disabled={saving}
            style={{ flex: 1, justifyContent: 'center', fontSize: 15, padding: '12px' }}
          >
            <CreditCard size={16} />
            {saving ? 'Procesando...' : `Confirmar Pago $${montoFinal}`}
          </button>
        </div>
      </div>
    </div>
  )
}
