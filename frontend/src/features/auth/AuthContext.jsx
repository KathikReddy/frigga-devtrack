import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, clearAccessToken, hasAccessToken, setAccessToken } from '../../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => hasAccessToken())

  const logout = useCallback(() => {
    clearAccessToken()
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => setUser(null)
    window.addEventListener('devtrack:unauthorized', handleUnauthorized)

    if (!hasAccessToken()) {
      return () => window.removeEventListener('devtrack:unauthorized', handleUnauthorized)
    }

    authApi.me()
      .then(({ data }) => setUser(data.data.user))
      .catch(() => {
        clearAccessToken()
      })
      .finally(() => setLoading(false))

    return () => window.removeEventListener('devtrack:unauthorized', handleUnauthorized)
  }, [])

  const authenticate = useCallback((response) => {
    const { user: nextUser, token } = response.data.data
    setAccessToken(token)
    setUser(nextUser)
    return nextUser
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    logout,
    authenticate,
    login: async (credentials) => authenticate((await authApi.login(credentials))),
    register: async (details) => authenticate((await authApi.register(details))),
  }), [user, loading, logout, authenticate])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
