import api from '../utils/axios'

export const policiesService = {
  // Get all policies
  getAllPolicies: async () => {
    const response = await api.get('/policies')
    return response.data
  },

  // Get policy by ID
  getPolicyById: async (policyId) => {
    const response = await api.get(`/policies/${policyId}`)
    return response.data
  },

  // Create new policy (admin only)
  createPolicy: async (policyData) => {
    const response = await api.post('/policies', policyData)
    return response.data
  },

  // Update policy (admin only)
  updatePolicy: async (policyId, policyData) => {
    const response = await api.put(`/policies/${policyId}`, policyData)
    return response.data
  },

  // Delete policy (admin only)
  deletePolicy: async (policyId) => {
    const response = await api.delete(`/policies/${policyId}`)
    return response.data
  },
}

export default policiesService
