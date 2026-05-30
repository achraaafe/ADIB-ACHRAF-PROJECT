import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      setAuth: (user, token) => {
        set({ user, token, isAuthenticated: true })
      },

      setUser: (user) => {
        set({ user })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false })
      },

      hasRole: (role) => {
        const { user } = get()
        if (!user || !user.role) return false
        return user.role.toUpperCase() === role.toUpperCase()
      },

      hasAnyRole: (roles) => {
        const { user } = get()
        if (!user || !user.role) return false
        return roles.some(r => user.role.toUpperCase() === r.toUpperCase())
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
)
