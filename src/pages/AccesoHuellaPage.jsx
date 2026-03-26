import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Fingerprint, CheckCircle, XCircle, AlertTriangle, Search } from 'lucide-react'

const ESTADOS = {
  idle: null,
  scanning: 'scanning',
  ok: 'ok',
  vencida: 'vencida',
  porVencer: 'porVencer',
  noEncontrado: 'noEncontrado'
}

export default function AccesoHuellaPage() {
  const { empleado } = useAuth()
  const navigate = useNavigate()
  const [estado, setEstado] = useState(ESTADOS.idle)
  const [socio, setSocio] = useState(null)
  const [loading, setLoading] = useState(false)
  const [busquedaManual, setBusquedaManual] = useState('')
  const [resultadosBusqueda, setResultadosBusqueda] = useState([])

  const resetEstado = () => {
    setTimeout(() => {
      setEstado(ESTADOS.idle)
      setSocio(null)
    }, 4000)
  }

  const procesarSocio = async (s) => {
    setSocio(s)
    const estado = s.membresia_estado
    const diasRestantes = s.fecha_vencimiento
      ? (new Date(s.fecha_vencimiento + 'T00:00:00') - new Date()) / 86400000
      : -1

    if (estado === 'activa' && diasRestantes > 3) {
      setEstado(ESTADOS.ok)
      await window.api.visitas.registrar({
        id_socio: s.id_socio,
        metodo_acceso: 'huella',
        id_empleado: empleado?.id_empleado
      })
    } else if (estado === 'activa' && diasRestantes >= 0 && diasRestantes <= 3) {
      setEstado(ESTADOS.porVencer)
      await window.api.visitas.registrar({
        id_socio: s.id_socio,
        metodo_acceso: 'huella',
        id_empleado: empleado?.id_empleado
      })
    } else {
      setEstado(ESTADOS.vencida)
    }
    resetEstado()
  }

  const handleEscanear = async () => {
    setLoading(true)
    setEstado(ESTADOS.scanning)
    setSocio(null)
    try {
      const capture = await window.api.huella.capturar()
      if (!capture.success) {
        toast.error('Error al leer huella')
        setEstado(ESTADOS.idle)
        return
      }

      const match = await window.api.huella.verificar({ templateCapturado: capture.template })
      if (!match.encontrado) {
        setEstado(ESTADOS.noEncontrado)
        resetEstado()
        return
      }

      const s = await window.api.socios.getById(match.id_socio)
      await procesarSocio(s)
    } finally {
      setLoading(false)
    }
  }

  const handleBusquedaManual = async (q) => {
    setBusquedaManual(q)
    if (q.trim().length < 2) { setResultadosBusqueda([]); return }
    const res = await window.api.socios.search(q)
    setResultadosBusqueda(res || [])
  }

  const handleAccesoManual = async (s) => {
    setBusquedaManual('')
    setResultadosBusqueda([])
    const completo = await window.api.socios.getById(s.id_socio)
    const estadoActual = completo.membresia_estado
    const diasRestantes = completo.fecha_vencimiento
      ? (new Date(completo.fecha_vencimiento + 'T00:00:00') - new Date()) / 86400000
      : -1

    setSocio(completo)

    if (estadoActual === 'activa' && diasRestantes >= 0) {
      setEstado(diasRestantes <= 3 ? ESTADOS.porVencer : ESTADOS.ok)
      await window.api.visitas.registrar({
        id_socio: completo.id_socio,
        metodo_acceso: 'manual',
        id_empleado: empleado?.id_empleado
      })
    } else {
      setEstado(ESTADOS.vencida)
    }
    resetEstado()
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h1 className="font-gym" style={{ fontSize: 32, color: 'var(--verde)', marginBottom: 24 }}>
        CONTROL DE ACCESO
      </h1>

      {/* Panel principal de estado */}
      <div className="card" style={{ marginBottom: 20, minHeight: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {estado === ESTADOS.idle && (
          <div style={{ textAlign: 'center' }}>
            <Fingerprint size={80} color="var(--border)" />
            <div style={{ color: 'var(--text-muted)', marginTop: 12, fontSize: 15 }}>
              Esperando huella digital
            </div>
          </div>
        )}

        {estado === ESTADOS.scanning && (
          <div style={{ textAlign: 'center' }}>
            <Fingerprint size={80} color="var(--verde)" style={{ animation: 'pulse 1s infinite' }} />
            <div style={{ color: 'var(--verde)', marginTop: 12, fontWeight: 700, fontSize: 16 }}>Escaneando...</div>
          </div>
        )}

        {estado === ESTADOS.ok && socio && (
          <div style={{ textAlign: 'center' }}>
            <CheckCircle size={80} color="var(--verde)" />
            <div style={{ color: 'var(--verde)', fontSize: 22, fontWeight: 800, marginTop: 12 }}>
              ✓ ACCESO PERMITIDO
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>{socio.nombre_completo}</div>
            <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>¡Bienvenido!</div>
          </div>
        )}

        {estado === ESTADOS.porVencer && socio && (
          <div style={{ textAlign: 'center' }}>
            <AlertTriangle size={80} color="var(--amarillo)" />
            <div style={{ color: 'var(--verde)', fontSize: 20, fontWeight: 800, marginTop: 12 }}>
              ✓ ACCESO PERMITIDO
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6 }}>{socio.nombre_completo}</div>
            <div style={{ color: 'var(--amarillo)', fontWeight: 600, marginTop: 6 }}>
              ⚠ Tu membresía vence el {socio.fecha_vencimiento
                ? new Date(socio.fecha_vencimiento + 'T00:00:00').toLocaleDateString('es-MX')
                : ''}
            </div>
          </div>
        )}

        {estado === ESTADOS.vencida && socio && (
          <div style={{ textAlign: 'center' }}>
            <XCircle size={80} color="var(--rojo)" />
            <div style={{ color: 'var(--rojo)', fontSize: 22, fontWeight: 800, marginTop: 12 }}>
              ✗ MEMBRESÍA VENCIDA
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6 }}>{socio.nombre_completo}</div>
            <div style={{ color: 'var(--text-muted)', marginTop: 6 }}>Favor de pasar a caja</div>
            <button
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={() => navigate(`/socios/${socio.id_socio}/pago`)}
            >
              Registrar Pago
            </button>
          </div>
        )}

        {estado === ESTADOS.noEncontrado && (
          <div style={{ textAlign: 'center' }}>
            <XCircle size={80} color="var(--text-muted)" />
            <div style={{ color: 'var(--text-muted)', fontSize: 18, fontWeight: 700, marginTop: 12 }}>
              Huella no reconocida
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
              Busca al socio manualmente
            </div>
          </div>
        )}
      </div>

      {/* Botón escanear */}
      <button
        className="btn btn-primary w-full"
        style={{ justifyContent: 'center', padding: '16px', fontSize: 16, marginBottom: 24 }}
        onClick={handleEscanear}
        disabled={loading || estado === ESTADOS.scanning}
      >
        <Fingerprint size={20} />
        {loading ? 'Escaneando...' : 'Escanear Huella'}
      </button>

      {/* Acceso manual */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={16} /> Acceso Manual (sin huella)
        </h3>
        <input
          className="input"
          placeholder="Buscar socio por nombre o ID..."
          value={busquedaManual}
          onChange={e => handleBusquedaManual(e.target.value)}
        />
        {resultadosBusqueda.length > 0 && (
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: 8, marginTop: 8, overflow: 'hidden'
          }}>
            {resultadosBusqueda.slice(0, 6).map(s => (
              <button
                key={s.id_socio}
                onClick={() => handleAccesoManual(s)}
                style={{
                  width: '100%', padding: '10px 14px', background: 'none', border: 'none',
                  borderBottom: '1px solid var(--border)', color: 'var(--text-primary)',
                  cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10
                }}
              >
                <span style={{ color: 'var(--verde)', fontWeight: 700, minWidth: 36 }}>#{s.id_socio}</span>
                <span style={{ fontWeight: 600 }}>{s.nombre_completo}</span>
                {s.membresia_estado && (
                  <span className={`badge badge-${s.membresia_estado}`} style={{ marginLeft: 'auto' }}>
                    {s.membresia_estado}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
