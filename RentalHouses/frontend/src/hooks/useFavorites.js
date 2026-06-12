import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { favoriteService } from '../services/favorite.service.js'
import { useUIStore } from '../store/uiStore.js'

export const useFavorites = (params) => useQuery({
  queryKey: ['favorites', params],
  queryFn: () => favoriteService.getFavorites(params),
  select: (res) => res.data,
})

export const useToggleFavorite = (propertyId) => {
  const qc = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)

  const add = useMutation({
    mutationFn: (notes) => favoriteService.addFavorite(propertyId, notes),
    onSuccess: () => {
      qc.invalidateQueries(['favorites'])
      qc.invalidateQueries(['property', propertyId])
      addToast('Property saved to favorites ♥', 'success')
    },
  })

  const remove = useMutation({
    mutationFn: () => favoriteService.removeFavorite(propertyId),
    onSuccess: () => {
      qc.invalidateQueries(['favorites'])
      addToast('Removed from favorites')
    },
  })

  return { add, remove }
}
