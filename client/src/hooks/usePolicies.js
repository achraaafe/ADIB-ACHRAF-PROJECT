import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { policiesService } from '../services/policies.service'

export const useAllPolicies = () => {
  return useQuery({
    queryKey: ['policies'],
    queryFn: () => policiesService.getAllPolicies(),
  })
}

export const usePolicy = (policyId) => {
  return useQuery({
    queryKey: ['policies', policyId],
    queryFn: () => policiesService.getPolicyById(policyId),
    enabled: !!policyId,
  })
}

export const useCreatePolicy = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (policyData) => policiesService.createPolicy(policyData),
    onSuccess: () => {
      queryClient.invalidateQueries(['policies'])
    },
  })
}

export const useUpdatePolicy = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ policyId, policyData }) => policiesService.updatePolicy(policyId, policyData),
    onSuccess: (_, { policyId }) => {
      queryClient.invalidateQueries(['policies'])
      queryClient.invalidateQueries(['policies', policyId])
    },
  })
}

export const useDeletePolicy = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (policyId) => policiesService.deletePolicy(policyId),
    onSuccess: () => {
      queryClient.invalidateQueries(['policies'])
    },
  })
}
