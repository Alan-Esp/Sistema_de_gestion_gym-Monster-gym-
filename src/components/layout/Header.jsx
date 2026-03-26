import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { User, LogOut, Fingerprint } from 'lucide-react'
import styles from './Header.module.css'

export default function Header() {
  const { empleado, logout } = useAuth()
  const [hora, setHora] = useState(new Date())
  const [huellaConectada, setHuellaConectada] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setHora(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const checkHuella = async () => {
      if (window.api) {
        const connected = await window.api.huella.isConnected()
        setHuellaConectada(connected)
      }
    }
    checkHuella()
    const interval = setInterval(checkHuella, 10000)
    return () => clearInterval(interval)
  }, [])

  const horaStr = hora.toLocaleTimeString('es-MX', {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  })
  const fechaStr = hora.toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.tiempo}>
          <span className={styles.hora}>{horaStr}</span>
          <span className={styles.fecha}>{fechaStr}</span>
        </div>
      </div>

      <div className={styles.right}>
        {/* Indicador lector de huella */}
        <div className={`${styles.huellaIndicator} ${huellaConectada ? styles.conectado : styles.desconectado}`}>
          <Fingerprint size={14} />
          <span>{huellaConectada ? 'Huella conectada' : 'Sin huella'}</span>
        </div>

        {/* Info del empleado */}
        <div className={styles.empleado}>
          <User size={14} />
          <span className={styles.nombre}>{empleado?.nombre}</span>
          {empleado?.rol === 'admin' && (
            <span className={styles.rolBadge}>ADMIN</span>
          )}
        </div>

        <button className="btn btn-ghost" onClick={logout} title="Cerrar sesión">
          <LogOut size={16} />
        </button>
      </div>
    </header>
  )
}
