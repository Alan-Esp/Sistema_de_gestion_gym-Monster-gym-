import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Save } from 'lucide-react'

export default function PreciosPage() {
  const { empleado } = useAuth()
  const [precios, setPrecios] = useState({ mensual: '', quincenal: '', semanal: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    window.api.membresias.getPrecios().then(data => {
      const p = {}
      data.forEach(d => { p[d.modalidad] = d.precio })
      setPrecios(p)
      setLoading(false)
    })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      for (const [modalidad, precio] of Object.entries(precios)) {
        await window.api.membresias.actualizarPrecio({
          modalidad,
          precio: parseFloat(precio),
          id_empleado: empleado.id_empleado
        })
      }
      toast.success('Precios actualizados')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ color: 'var(--text-muted)' }}>Cargando...</div>

  return (
    <div style={{ maxWidth: 500 }}>
      <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)', marginBottom: 24 }}>
        PRECIOS DE MEMBRESÍA
      </h1>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[
          { key: 'mensual',   label: 'Mensual',   duracion: '30 días' },
          { key: 'quincenal', label: 'Quincenal', duracion: '15 días' },
          { key: 'semanal',   label: 'Semanal',   duracion: '7 días'  }
        ].map(({ key, label, duracion }) => (
          <div key={key}>
            <label className="label">{label} — {duracion}</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--verde)', fontWeight: 700, fontSize: 16 }}>$</span>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={precios[key] || ''}
                onChange={e => setPrecios(p => ({ ...p, [key]: e.target.value }))}
              />
              <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>MXN</span>
            </div>
          </div>
        ))}

        <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop: 8 }}>
          <Save size={15} /> {saving ? 'Guardando...' : 'Guardar Precios'}
        </button>
      </div>
    </div>
  )
}
