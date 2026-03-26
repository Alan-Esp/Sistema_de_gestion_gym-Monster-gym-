import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, UserPlus, Fingerprint,
  CreditCard, Clock, DollarSign, Settings, ChevronRight
} from 'lucide-react'
import logo from '../../assets/logo_monster.jpeg'
import styles from './Sidebar.module.css'

const navItems = [
  { to: '/',        icon: LayoutDashboard, label: 'Dashboard',      exact: true },
  { to: '/acceso',  icon: Fingerprint,     label: 'Control Acceso'  },
  { to: '/socios',  icon: Users,           label: 'Socios'          },
  { to: '/socios/nuevo', icon: UserPlus,   label: 'Nuevo Socio'     },
  { to: '/visitas', icon: Clock,           label: 'Visitas'         },
  { to: '/corte',   icon: DollarSign,      label: 'Corte de Caja'   },
]

const adminItems = [
  { to: '/admin',           icon: Settings, label: 'Administración' },
  { to: '/admin/empleados', icon: Users,    label: 'Empleados'      },
  { to: '/admin/precios',   icon: CreditCard, label: 'Precios'      },
  { to: '/admin/reportes',  icon: Clock,    label: 'Reportes'       },
  { to: '/admin/config',    icon: Settings, label: 'Configuración'  },
]

export default function Sidebar() {
  const { empleado } = useAuth()

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logoWrap}>
        <img src={logo} alt="Monster Gym" className={styles.logo} />
        <div className={styles.logoText}>
          <span className="font-gym">MONSTER</span>
          <span className="font-gym">GYM</span>
        </div>
      </div>

      {/* Navegación principal */}
      <nav className={styles.nav}>
        {navItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
            <ChevronRight size={14} className={styles.chevron} />
          </NavLink>
        ))}
      </nav>

      {/* Sección Admin */}
      {empleado?.rol === 'admin' && (
        <nav className={styles.nav}>
          <div className={styles.sectionLabel}>Administración</div>
          {adminItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={14} className={styles.chevron} />
            </NavLink>
          ))}
        </nav>
      )}

      <div className={styles.footer}>
        <span>Monster Gym © 2025</span>
      </div>
    </aside>
  )
}
