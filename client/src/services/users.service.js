import api from './auth.service'

export const usersService = {
  // Get all users
  getAllUsers: async () => {
    const response = await api.get('/admin/users')
    return response.data
  },

  // Create new user
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData)
    return response.data
  },

  // Update user
  updateUser: async (userId, userData) => {
    const response = await api.put(`/admin/users/${userId}`, userData)
    return response.data
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`)
    return response.data
  },
}

export default usersService
