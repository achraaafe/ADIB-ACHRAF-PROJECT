import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import { useAuthStore } from '../store/auth.store'

export const useLogin = () => {
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: ({ username, password }) => authService.login(username, password),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
      queryClient.invalidateQueries(['user'])
    },
  })
}

export const useRegister = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userData) => authService.register(userData),
    onSuccess: () => {
      queryClient.invalidateQueries(['user'])
    },
  })
}

export const useLogout = () => {
  const queryClient = useQueryClient()
  const logout = useAuthStore((state) => state.logout)

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      logout()
      queryClient.clear()
    },
  })
}

export const useCurrentUser = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const setUser = useAuthStore((state) => state.setUser)

  return useQuery({
    queryKey: ['user'],
    queryFn: () => authService.getProfile(),
    enabled: isAuthenticated,
    onSuccess: (data) => {
      console.log('useCurrentUser onSuccess:', data);
      setUser(data)
    },
    onError: (error) => {
      console.error('useCurrentUser error:', error);
    }
  })
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userData) => authService.updateProfile(userData),
    onSuccess: () => {
      queryClient.invalidateQueries(['user'])
    },
  })
}
