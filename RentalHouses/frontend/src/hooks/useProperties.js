import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { propertyService } from '../services/property.service.js'
import { useUIStore } from '../store/uiStore.js'

export const useProperties = (filters) => useQuery({
  queryKey: ['properties', filters],
  queryFn: () => propertyService.getProperties(filters),
  select: (res) => res.data,
  keepPreviousData: true,
})

export const useProperty = (id) => useQuery({
  queryKey: ['property', id],
  queryFn: () => propertyService.getProperty(id),
  enabled: !!id,
  select: (res) => res.data,
})

export const useMyListings = (params) => useQuery({
  queryKey: ['my-listings', params],
  queryFn: () => propertyService.getMyListings(params),
  select: (res) => res.data,
})

export const useCreateProperty = () => {
  const qc = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)
  return useMutation({
    mutationFn: propertyService.createProperty,
    onSuccess: () => {
      qc.invalidateQueries(['properties'])
      qc.invalidateQueries(['my-listings'])
      addToast('Property submitted for review! ✓', 'success')
    },
  })
}

export const useUpdateProperty = (id) => {
  const qc = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)
  return useMutation({
    mutationFn: (data) => propertyService.updateProperty(id, data),
    onSuccess: () => {
      qc.invalidateQueries(['property', id])
      qc.invalidateQueries(['my-listings'])
      addToast('Property updated!', 'success')
    },
  })
}

export const useDeleteProperty = () => {
  const qc = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)
  return useMutation({
    mutationFn: propertyService.deleteProperty,
    onSuccess: () => {
      qc.invalidateQueries(['my-listings'])
      addToast('Property deleted', 'success')
    },
  })
}

export const useUpdateStatus = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => propertyService.updateStatus(id, status),
    onSuccess: (_, { id }) => qc.invalidateQueries(['property', id]),
  })
}
