import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { ArrowLeft, UserPlus, Fingerprint, Camera } from 'lucide-react'

export default function NuevoSocioPage() {
  const navigate = useNavigate()
  const { empleado } = useAuth()
  const [form, setForm] = useState({ nombre_completo: '', telefono: '' })
  const [huella, setHuella] = useState(null)
  const [captureLoading, setCaptureLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [registrarMembresia, setRegistrarMembresia] = useState(true)

  const handleCapturarHuella = async () => {
    setCaptureLoading(true)
    try {
      const result = await window.api.huella.capturar()
      if (result.success) {
        setHuella(result.template)
        toast.success(result.simulado ? 'Huella simulada (SDK no conectado)' : 'Huella capturada correctamente')
      } else {
        toast.error('Error al capturar huella: ' + result.error)
      }
    } finally {
      setCaptureLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.nombre_completo.trim()) {
      toast.error('El nombre es obligatorio')
      return
    }
    setSaving(true)
    try {
      const result = await window.api.socios.create(form)
      if (!result.success) {
        toast.error('Error al registrar socio')
        return
      }

      const id_socio = result.id_socio

      // Guardar huella si se capturó
      if (huella) {
        await window.api.socios.saveHuella({ id_socio, template: huella })
      }

      toast.success(`Socio #${id_socio} registrado correctamente`)

      if (registrarMembresia) {
        navigate(`/socios/${id_socio}/pago`)
      } else {
        navigate(`/socios/${id_socio}`)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /></button>
        <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)' }}>NUEVO SOCIO</h1>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
            Datos Personales
          </h3>

          <div>
            <label className="label">Nombre Completo *</label>
            <input
              className="input"
              placeholder="Nombre del socio"
              value={form.nombre_completo}
              onChange={e => setForm(f => ({ ...f, nombre_completo: e.target.value }))}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label">Teléfono</label>
            <input
              className="input"
              placeholder="Opcional"
              value={form.telefono}
              onChange={e => setForm(f => ({ ...f, telefono: e.target.value }))}
            />
          </div>
        </div>

        {/* Captura de huella */}
        <div className="card">
          <h3 style={{ fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: 12, marginBottom: 16 }}>
            Huella Digital
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 80, height: 80, borderRadius: 12,
              background: huella ? '#16a34a20' : 'var(--bg-elevated)',
              border: `2px dashed ${huella ? 'var(--verde)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Fingerprint size={36} color={huella ? 'var(--verde)' : 'var(--text-muted)'} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {huella ? '✓ Huella capturada' : 'Sin huella registrada'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                Pide al socio que coloque su dedo en el lector
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCapturarHuella}
                disabled={captureLoading}
              >
                <Fingerprint size={15} />
                {captureLoading ? 'Capturando...' : huella ? 'Volver a capturar' : 'Capturar huella'}
              </button>
            </div>
          </div>
        </div>

        {/* Opción membresía */}
        <div className="card">
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={registrarMembresia}
              onChange={e => setRegistrarMembresia(e.target.checked)}
              style={{ accentColor: 'var(--verde)', width: 16, height: 16 }}
            />
            <div>
              <div style={{ fontWeight: 600 }}>Registrar membresía al guardar</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Se abrirá la pantalla de pago automáticamente
              </div>
            </div>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
            <UserPlus size={16} />
            {saving ? 'Guardando...' : 'Registrar Socio'}
          </button>
        </div>
      </form>
    </div>
  )
}
