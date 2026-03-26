import { useNavigate } from 'react-router-dom'
import { Users, CreditCard, BarChart2, Settings } from 'lucide-react'

const cards = [
  { to: '/admin/empleados', icon: Users,     label: 'Empleados',     desc: 'Crear y gestionar empleados' },
  { to: '/admin/precios',   icon: CreditCard, label: 'Precios',       desc: 'Modificar tarifas de membresía' },
  { to: '/admin/reportes',  icon: BarChart2,  label: 'Reportes',      desc: 'Cortes y visitas por fechas' },
  { to: '/admin/config',    icon: Settings,   label: 'Configuración', desc: 'SMTP y ajustes del sistema' }
]

export default function AdminPage() {
  const navigate = useNavigate()
  return (
    <div style={{ maxWidth: 800 }}>
      <h1 className="font-gym" style={{ fontSize: 32, color: 'var(--verde)', marginBottom: 24 }}>
        PANEL DE ADMINISTRACIÓN
      </h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
        {cards.map(({ to, icon: Icon, label, desc }) => (
          <button
            key={to}
            className="card"
            style={{
              display: 'flex', alignItems: 'center', gap: 16,
              cursor: 'pointer', border: '1px solid var(--border)',
              background: 'var(--bg-card)', textAlign: 'left'
            }}
            onClick={() => navigate(to)}
          >
            <div style={{ background: '#16a34a20', borderRadius: 12, padding: 14 }}>
              <Icon size={28} color="var(--verde)" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{label}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
