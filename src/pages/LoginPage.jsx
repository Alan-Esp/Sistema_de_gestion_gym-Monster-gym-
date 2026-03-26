import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LogIn, Eye, EyeOff } from 'lucide-react'
import logo from '../assets/logo_monster.jpeg'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ usuario: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const usuarioRef = useRef(null)

  // Resetear form y forzar foco cada vez que se monta (incluso al volver del logout)
  useEffect(() => {
    setForm({ usuario: '', password: '' })
    setShowPass(false)
    // pequeño delay para que Electron termine la transición de ruta
    const t = setTimeout(() => usuarioRef.current?.focus(), 100)
    return () => clearTimeout(t)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.usuario || !form.password) {
      toast.error('Ingresa usuario y contraseña')
      return
    }
    setLoading(true)
    try {
      const result = await window.api.empleados.login(form)
      if (result.success) {
        login(result.empleado)
        toast.success(`Bienvenido, ${result.empleado.nombre}`)
        navigate('/')
      } else {
        toast.error(result.error || 'Credenciales incorrectas')
      }
    } catch (err) {
      toast.error('Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logoWrap}>
          <img src={logo} alt="Monster Gym" className={styles.logo} />
          <h1 className="font-gym" style={{ fontSize: 40, color: 'var(--verde)' }}>MONSTER GYM</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Sistema de Gestión</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div>
            <label className="label">Usuario</label>
            <input
              className="input"
              type="text"
              ref={usuarioRef}
              placeholder="Ingresa tu usuario"
              value={form.usuario}
              onChange={e => setForm(f => ({ ...f, usuario: e.target.value }))}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <label className="label">Contraseña</label>
            <input
              className="input"
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              style={{ paddingRight: 40 }}
            />
            <button
              type="button"
              onClick={() => setShowPass(v => !v)}
              style={{
                position: 'absolute', right: 10, bottom: 8,
                background: 'none', border: 'none',
                color: 'var(--text-muted)', cursor: 'pointer'
              }}
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            className="btn btn-primary w-full"
            type="submit"
            disabled={loading}
            style={{ justifyContent: 'center', padding: '12px' }}
          >
            <LogIn size={16} />
            {loading ? 'Verificando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  )
}
