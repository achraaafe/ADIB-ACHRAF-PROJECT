import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      // Verify token and get user info
      axios.get('/api/auth/verify')
        .then(response => {
          setUser(response.data.user)
        })
        .catch(() => {
          localStorage.removeItem('token')
          setToken(null)
          delete axios.defaults.headers.common['Authorization']
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (username, password) => {
    const response = await axios.post('/api/auth/login', { username, password })
    localStorage.setItem('token', response.data.token)
    setToken(response.data.token)
    setUser(response.data.user)
    axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`
    return response.data
  }

  const register = async (username, email, password) => {
    const response = await axios.post('/api/auth/register', { username, email, password })
    localStorage.setItem('token', response.data.token)
    setToken(response.data.token)
    setUser(response.data.user)
    axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`
    return response.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    delete axios.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
