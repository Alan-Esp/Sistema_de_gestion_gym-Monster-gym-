import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [empleado, setEmpleado] = useState(null)
  const [logoutCount, setLogoutCount] = useState(0)

  const login = (emp) => setEmpleado(emp)
  const logout = () => {
    setEmpleado(null)
    setLogoutCount(c => c + 1)  // fuerza remonte del LoginPage
  }

  return (
    <AuthContext.Provider value={{ empleado, login, logout, logoutCount }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
