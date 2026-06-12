import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { requestService } from '../services/request.service.js'
import { useUIStore } from '../store/uiStore.js'

export const useRequests = (params) => useQuery({
  queryKey: ['requests', params],
  queryFn: () => requestService.getRequests(params),
  select: (res) => res.data,
})

export const useMyRequests = (params) => useQuery({
  queryKey: ['my-requests', params],
  queryFn: () => requestService.getMyRequests(params),
  select: (res) => res.data,
})

export const useCreateRequest = () => {
  const qc = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)
  return useMutation({
    mutationFn: requestService.createRequest,
    onSuccess: () => {
      qc.invalidateQueries(['my-requests'])
      addToast('House request posted! Agents will respond shortly.', 'success')
    },
  })
}

export const useRespondToRequest = (requestId) => {
  const qc = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)
  return useMutation({
    mutationFn: (data) => requestService.respondToRequest(requestId, data),
    onSuccess: () => {
      qc.invalidateQueries(['requests'])
      addToast('Response submitted!', 'success')
    },
  })
}
