import api from './auth.service'

export const classesService = {
  // Get all classes
  getAllClasses: async () => {
    const response = await api.get('/classes')
    return response.data
  },

  // Get class by ID
  getClassById: async (classId) => {
    const response = await api.get(`/classes/${classId}`)
    return response.data
  },

  // Get classes by role (teacher's classes)
  getClassesByRole: async () => {
    const response = await api.get('/classes/my-classes')
    return response.data
  },

  // Create new class (admin only)
  createClass: async (classData) => {
    const response = await api.post('/classes', classData)
    return response.data
  },

  // Update class (admin/teacher only)
  updateClass: async (classId, classData) => {
    const response = await api.put(`/classes/${classId}`, classData)
    return response.data
  },

  // Delete class (admin only)
  deleteClass: async (classId) => {
    const response = await api.delete(`/classes/${classId}`)
    return response.data
  },
}

export default classesService
