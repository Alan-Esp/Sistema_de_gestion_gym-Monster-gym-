import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Save, Mail, Database } from 'lucide-react'

export default function ConfigPage() {
  const [config, setConfig] = useState({
    smtp_host: '', smtp_port: '587',
    smtp_user: '', smtp_pass: '', email_admin: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [backingUp, setBackingUp] = useState(false)

  useEffect(() => {
    window.api.email.getConfig().then(data => {
      if (data) setConfig(c => ({ ...c, ...data }))
      setLoading(false)
    })
  }, [])

  const handleBackup = async () => {
    setBackingUp(true)
    const r = await window.api.db.backup()
    setBackingUp(false)
    if (r.canceled) return
    if (r.success) toast.success(`Respaldo guardado correctamente`)
    else toast.error(`Error al guardar respaldo: ${r.error}`)
  }

  const handleSave = async () => {
    setSaving(true)
    const r = await window.api.email.saveConfig(config)
    setSaving(false)
    if (r.success) toast.success('Configuración guardada')
    else toast.error('Error al guardar')
  }

  if (loading) return <div style={{ color: 'var(--text-muted)' }}>Cargando...</div>

  return (
    <div style={{ maxWidth: 560 }}>
      <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)', marginBottom: 24 }}>
        CONFIGURACIÓN
      </h1>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Database size={18} color="var(--verde)" />
          <h3 style={{ fontWeight: 700 }}>Respaldo de Base de Datos</h3>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Guarda una copia del archivo de base de datos en la ubicación que elijas (USB, carpeta, etc.).
        </p>
        <button className="btn btn-primary" onClick={handleBackup} disabled={backingUp}>
          <Database size={15} /> {backingUp ? 'Guardando...' : 'Exportar Respaldo'}
        </button>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Mail size={18} color="var(--verde)" />
          <h3 style={{ fontWeight: 700 }}>Configuración de Correo SMTP</h3>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -8 }}>
          Para enviar los cortes de caja por correo. Si no está configurado, solo se puede imprimir.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
          <div>
            <label className="label">Servidor SMTP</label>
            <input className="input" placeholder="smtp.gmail.com" value={config.smtp_host}
              onChange={e => setConfig(c => ({ ...c, smtp_host: e.target.value }))} />
          </div>
          <div>
            <label className="label">Puerto</label>
            <input className="input" style={{ width: 80 }} placeholder="587" value={config.smtp_port}
              onChange={e => setConfig(c => ({ ...c, smtp_port: e.target.value }))} />
          </div>
        </div>

        <div>
          <label className="label">Usuario / Correo remitente</label>
          <input className="input" type="email" placeholder="tu@correo.com" value={config.smtp_user}
            onChange={e => setConfig(c => ({ ...c, smtp_user: e.target.value }))} />
        </div>

        <div>
          <label className="label">Contraseña SMTP</label>
          <input className="input" type="password" placeholder="••••••••" value={config.smtp_pass}
            onChange={e => setConfig(c => ({ ...c, smtp_pass: e.target.value }))} />
        </div>

        <div>
          <label className="label">Correo del administrador (destino)</label>
          <input className="input" type="email" placeholder="admin@monstergym.mx" value={config.email_admin}
            onChange={e => setConfig(c => ({ ...c, email_admin: e.target.value }))} />
        </div>

        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          <Save size={15} /> {saving ? 'Guardando...' : 'Guardar Configuración'}
        </button>
      </div>
    </div>
  )
}
