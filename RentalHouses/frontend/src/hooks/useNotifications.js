import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationService } from '../services/notification.service.js'

export const useNotifications = (params) => useQuery({
  queryKey: ['notifications', params],
  queryFn: () => notificationService.getNotifications(params),
  select: (res) => res.data,
  refetchInterval: 30000, // poll every 30s
})

export const useMarkRead = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationService.markRead,
    onSuccess: () => qc.invalidateQueries(['notifications']),
  })
}

export const useMarkAllRead = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => qc.invalidateQueries(['notifications']),
  })
}
