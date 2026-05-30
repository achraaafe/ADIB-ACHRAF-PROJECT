import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { requestsService } from '../services/requests.service'

export const usePendingRequests = () => {
  return useQuery({
    queryKey: ['requests', 'pending'],
    queryFn: () => requestsService.getPendingRequests(),
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

export const useAllRequests = () => {
  return useQuery({
    queryKey: ['requests', 'all'],
    queryFn: () => requestsService.getAllRequests(),
  })
}

export const useMyRequests = () => {
  return useQuery({
    queryKey: ['requests', 'my'],
    queryFn: () => requestsService.getMyRequests(),
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

export const useCreateRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (requestData) => requestsService.createRequest(requestData),
    onSuccess: () => {
      queryClient.invalidateQueries(['requests'])
    },
  })
}

export const useApproveRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ requestId, duration }) => requestsService.approveRequest(requestId, duration),
    onSuccess: () => {
      queryClient.invalidateQueries(['requests'])
      queryClient.invalidateQueries(['sessions'])
    },
  })
}

export const useRejectRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ requestId, reason }) => requestsService.rejectRequest(requestId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries(['requests'])
    },
  })
}

export const useActiveSessions = () => {
  return useQuery({
    queryKey: ['sessions', 'active'],
    queryFn: () => requestsService.getActiveSessions(),
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

export const useMyActiveSessions = () => {
  return useQuery({
    queryKey: ['sessions', 'my'],
    queryFn: () => requestsService.getMyActiveSessions(),
    refetchInterval: 5000, // Refetch every 5 seconds for countdown
  })
}

export const useTerminateSession = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId) => requestsService.terminateSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries(['sessions'])
    },
  })
}

export const useExtendSession = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ sessionId, duration }) => requestsService.extendSession(sessionId, duration),
    onSuccess: () => {
      queryClient.invalidateQueries(['sessions'])
    },
  })
}
