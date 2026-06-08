import api from '../utils/axios'

export const enrollmentsService = {
  // Get all enrollments
  getAllEnrollments: async () => {
    const response = await api.get('/enrollments')
    return response.data
  },

  // Get enrollments by class
  getEnrollmentsByClass: async (classId) => {
    const response = await api.get(`/enrollments/class/${classId}`)
    return response.data
  },

  // Get enrollments by role (teacher's classes)
  getEnrollmentsByRole: async () => {
    const response = await api.get('/enrollments/my-enrollments')
    return response.data
  },

  // Enroll student in class
  enrollStudent: async (enrollmentData) => {
    const response = await api.post('/enrollments', enrollmentData)
    return response.data
  },

  // Remove student from class
  removeEnrollment: async (enrollmentId) => {
    const response = await api.delete(`/enrollments/${enrollmentId}`)
    return response.data
  },
}

export default enrollmentsService
