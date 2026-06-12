// src/config/queryClient.js
import { QueryClient } from '@tanstack/react-query'
import { useUIStore } from '../store/uiStore.js'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,       // 5 min
      gcTime: 1000 * 60 * 30,         // 30 min
      refetchOnWindowFocus: false,
      retry: (count, error) => {
        if ([401, 403, 404].includes(error?.statusCode)) return false
        return count < 2
      },
    },
    mutations: {
      onError: (error) => {
        const msg = error?.message || 'Something went wrong'
        useUIStore.getState().addToast(msg, 'error')
      },
    },
  },
})
