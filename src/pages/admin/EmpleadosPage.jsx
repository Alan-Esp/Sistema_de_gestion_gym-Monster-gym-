import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { UserPlus, Edit, UserX } from 'lucide-react'

function FormEmpleado({ inicial, onSave, onCancel }) {
  const [form, setForm] = useState(inicial || { nombre: '', usuario: '', password: '', rol: 'empleado', activo: true })

  return (
    <div className="card" style={{ marginBottom: 20, border: '1px solid var(--verde)' }}>
      <h3 style={{ fontWeight: 700, marginBottom: 16 }}>{inicial ? 'Editar Empleado' : 'Nuevo Empleado'}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="label">Nombre</label>
            <input className="input" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} />
          </div>
          <div>
            <label className="label">Usuario</label>
            <input className="input" value={form.usuario} onChange={e => setForm(f => ({ ...f, usuario: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="label">{inicial ? 'Nueva contraseña (dejar vacío = sin cambio)' : 'Contraseña'}</label>
            <input className="input" type="password" value={form.password || ''} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>
          <div>
            <label className="label">Rol</label>
            <select className="input" value={form.rol} onChange={e => setForm(f => ({ ...f, rol: e.target.value }))}>
              <option value="empleado">Empleado</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        {inicial && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={!!form.activo} onChange={e => setForm(f => ({ ...f, activo: e.target.checked }))}
              style={{ accentColor: 'var(--verde)' }} />
            <span>Activo</span>
          </label>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

export default function EmpleadosPage() {
  const [empleados, setEmpleados] = useState([])
  const [mostrando, setMostrando] = useState(null) // null | 'nuevo' | {empleado}

  const load = async () => {
    const data = await window.api.empleados.getAll()
    setEmpleados(data || [])
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (form) => {
    if (!form.nombre || !form.usuario || !form.password) { toast.error('Nombre, usuario y contraseña son obligatorios'); return }
    const r = await window.api.empleados.create(form)
    if (r.success) { toast.success('Empleado creado'); load(); setMostrando(null) }
    else toast.error(r.error)
  }

  const handleUpdate = async (form) => {
    const r = await window.api.empleados.update(form)
    if (r.success) { toast.success('Empleado actualizado'); load(); setMostrando(null) }
    else toast.error(r.error || 'Error al actualizar')
  }

  const handleDeactivate = async (emp) => {
    const ok = window.confirm(`¿Desactivar a ${emp.nombre}?`)
    if (!ok) return
    await window.api.empleados.deactivate(emp.id_empleado)
    toast.success('Empleado desactivado')
    load()
  }

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 className="font-gym" style={{ fontSize: 28, color: 'var(--verde)' }}>EMPLEADOS</h1>
        <button className="btn btn-primary" onClick={() => setMostrando('nuevo')}>
          <UserPlus size={15} /> Nuevo Empleado
        </button>
      </div>

      {mostrando === 'nuevo' && (
        <FormEmpleado onSave={handleCreate} onCancel={() => setMostrando(null)} />
      )}

      {mostrando && mostrando !== 'nuevo' && (
        <FormEmpleado
          inicial={mostrando}
          onSave={f => handleUpdate({ ...mostrando, ...f })}
          onCancel={() => setMostrando(null)}
        />
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {empleados.map(e => (
              <tr key={e.id_empleado}>
                <td style={{ fontWeight: 600 }}>{e.nombre}</td>
                <td style={{ color: 'var(--text-muted)' }}>{e.usuario}</td>
                <td>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                    background: e.rol === 'admin' ? 'var(--verde)' : 'var(--bg-elevated)',
                    color: e.rol === 'admin' ? '#000' : 'var(--text-muted)'
                  }}>{e.rol.toUpperCase()}</span>
                </td>
                <td>
                  <span className={`badge ${e.activo ? 'badge-activa' : 'badge-cancelada'}`}>
                    {e.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost" onClick={() => setMostrando(e)}><Edit size={14} /></button>
                  {e.activo && (
                    <button className="btn btn-ghost" style={{ color: 'var(--rojo)' }} onClick={() => handleDeactivate(e)}>
                      <UserX size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
