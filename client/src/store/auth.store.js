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
        // Clean user object to remove sensitive fields
        const cleanedUser = user ? {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          full_name: user.full_name || user.fullName || ''
        } : null;
        
        // Clear any existing auth data before setting new auth
        set({ user: null, token: null, isAuthenticated: false })
        
        // Set new auth data
        set({ user: cleanedUser, token, isAuthenticated: true })
      },

      setUser: (user) => {
        // Only update user if it matches current user ID to prevent user switching
        const currentUser = get().user
        if (user && currentUser && user.id !== currentUser.id) {
          console.warn('Attempted to set user with different ID, ignoring to prevent user switching')
          return
        }
        
        // Clean user object to remove sensitive fields
        const cleanedUser = user ? {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          full_name: user.full_name || user.fullName || ''
        } : null;
        set({ user: cleanedUser })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      logout: () => {
        // Clear all auth data
        set({ user: null, token: null, isAuthenticated: false })
        // Clear localStorage explicitly
        localStorage.removeItem('auth-storage')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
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
      onRehydrateStorage: () => (state) => {
        // Clean user object when loading from localStorage
        if (state?.user) {
          state.user = {
            id: state.user.id,
            username: state.user.username,
            email: state.user.email,
            role: state.user.role,
            full_name: state.user.full_name || state.user.fullName || ''
          }
        }
        
        // Validate token on rehydration
        if (state?.token && !state?.isAuthenticated) {
          state.isAuthenticated = true
        }
      }
    }
  )
)
