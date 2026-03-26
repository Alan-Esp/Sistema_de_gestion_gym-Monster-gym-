import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { DollarSign, Printer, Mail, CheckCircle, ShieldAlert } from 'lucide-react'

export default function CorteCajaPage() {
  const { empleado } = useAuth()
  const [resumen, setResumen] = useState(null)
  const [yaHizoCorte, setYaHizoCorte] = useState(false)
  const [loading, setLoading] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [corteRealizado, setCorteRealizado] = useState(null)
  const [modalAdmin, setModalAdmin] = useState(false)
  const [adminCreds, setAdminCreds] = useState({ usuario: '', password: '' })
  const [verificando, setVerificando] = useState(false)

  useEffect(() => { loadData() }, [empleado])

  const loadData = async () => {
    if (!empleado) return
    setLoading(true)
    const [existe, res] = await Promise.all([
      window.api.corte.existeHoy(empleado.id_empleado),
      window.api.corte.calcularResumen(empleado.id_empleado)
    ])
    setYaHizoCorte(existe)
    setResumen(res)
    setLoading(false)
  }

  const ejecutarCorte = async (forzar = false) => {
    setProcesando(true)
    try {
      const result = await window.api.corte.realizar({ id_empleado: empleado.id_empleado, forzar })
      if (!result.success) { toast.error(result.error); return }
      setCorteRealizado(result)
      setYaHizoCorte(true)
      toast.success('Corte realizado correctamente')
    } finally {
      setProcesando(false)
    }
  }

  const handleCorte = async () => {
    const ok = window.confirm('¿Confirmar el corte de caja del día? Una vez realizado no se puede modificar.')
    if (!ok) return
    await ejecutarCorte(false)
  }

  const handleSegundoCorte = () => {
    setAdminCreds({ usuario: '', password: '' })
    setModalAdmin(true)
  }

  const handleAutorizarAdmin = async () => {
    if (!adminCreds.usuario || !adminCreds.password) {
      toast.error('Ingresa usuario y contraseña del administrador')
      return
    }
    setVerificando(true)
    try {
      const admin = await window.api.empleados.login({ usuario: adminCreds.usuario, password: adminCreds.password })
      if (!admin || admin.rol !== 'admin') {
        toast.error('Credenciales incorrectas o no es administrador')
        return
      }
      setModalAdmin(false)
      await ejecutarCorte(true)
    } finally {
      setVerificando(false)
    }
  }

  const handleImprimir = async () => {
    const data = corteRealizado || resumen
    await window.api.impresora.ticketCorte({
      corte: { ...data, desglose: data.desglose },
      empleado
    })
    toast.success('Ticket impreso')
  }

  const handleEnviarEmail = async () => {
    const data = corteRealizado || resumen
    const result = await window.api.email.enviarCorte({
      corte: { ...data, desglose: data.desglose },
      empleado
    })
    if (result.success) {
      toast.success('Resumen enviado por correo')
    } else {
      toast.error('No se pudo enviar por correo (sin internet). El corte queda guardado.')
    }
  }

  if (loading) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Cargando...</div>

  const datos = corteRealizado || resumen

  return (
    <div style={{ maxWidth: 600 }}>
      <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)', marginBottom: 24 }}>
        CORTE DE CAJA
      </h1>

      {yaHizoCorte && !corteRealizado && (
        <div style={{
          background: '#16a34a15', border: '1px solid var(--verde)',
          borderRadius: 10, padding: '12px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--verde)' }}>
            <CheckCircle size={18} />
            <span style={{ fontWeight: 700 }}>Ya realizaste tu corte de caja hoy</span>
          </div>
          <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={handleSegundoCorte}>
            <ShieldAlert size={14} /> Segundo corte (requiere admin)
          </button>
        </div>
      )}

      {/* Resumen del día */}
      {datos && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
            Resumen del Turno — {empleado?.nombre}
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'Mensual', val: datos.desglose?.mensual || 0, color: 'var(--verde)' },
              { label: 'Quincenal', val: datos.desglose?.quincenal || 0, color: '#3b82f6' },
              { label: 'Semanal', val: datos.desglose?.semanal || 0, color: '#f59e0b' }
            ].map(({ label, val, color }) => (
              <div key={label} style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color }}>{val}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)' }}>Total de pagos:</span>
              <span style={{ fontWeight: 700 }}>{datos.num_pagos}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>Total cobrado:</span>
              <span style={{ fontWeight: 900, fontSize: 24, color: 'var(--verde)' }}>
                ${datos.total_cobrado} MXN
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Acciones */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!yaHizoCorte && (
          <button
            className="btn btn-primary"
            style={{ justifyContent: 'center', padding: '14px', fontSize: 15 }}
            onClick={handleCorte}
            disabled={procesando}
          >
            <DollarSign size={18} />
            {procesando ? 'Procesando...' : 'Realizar Corte del Día'}
          </button>
        )}

        {(yaHizoCorte || corteRealizado) && (
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleImprimir}>
              <Printer size={15} /> Imprimir Corte
            </button>
            <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleEnviarEmail}>
              <Mail size={15} /> Enviar por Correo
            </button>
          </div>
        )}
      </div>

      {/* Modal autorización admin */}
      {modalAdmin && (
        <div style={{
          position: 'fixed', inset: 0, background: '#000000aa',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: 360, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldAlert size={22} color="var(--amarillo)" />
              <h3 style={{ fontWeight: 800, fontSize: 16 }}>Autorización de Administrador</h3>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -8 }}>
              Solo se permite un corte por día. Para realizar un segundo corte ingresa las credenciales del administrador.
            </p>
            <div>
              <label className="label">Usuario admin</label>
              <input
                className="input"
                placeholder="Usuario"
                value={adminCreds.usuario}
                onChange={e => setAdminCreds(c => ({ ...c, usuario: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Contraseña admin</label>
              <input
                className="input"
                type="password"
                placeholder="Contraseña"
                value={adminCreds.password}
                onChange={e => setAdminCreds(c => ({ ...c, password: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleAutorizarAdmin()}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setModalAdmin(false)}>
                Cancelar
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAutorizarAdmin} disabled={verificando}>
                {verificando ? 'Verificando...' : 'Autorizar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
