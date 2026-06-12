// src/hooks/useAuth.js
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'
import { useUIStore } from '../store/uiStore.js'
import { authService } from '../services/auth.service.js'

export const useLogin = () => {
  const setAuth = useAuthStore((s) => s.setAuth)
  const addToast = useUIStore((s) => s.addToast)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (res) => {
      setAuth(res.data.user, res.data.token)
      addToast(`Welcome back, ${res.data.user.firstName}! 🎉`, 'success')
      navigate('/dashboard')
    },
  })
}

export const useRegister = () => {
  const setAuth = useAuthStore((s) => s.setAuth)
  const addToast = useUIStore((s) => s.addToast)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authService.register,
    onSuccess: (res) => {
      setAuth(res.data.user, res.data.token)
      addToast('Account created successfully! 🎉', 'success')
      navigate('/dashboard')
    },
  })
}

export const useLogout = () => {
  const logout = useAuthStore((s) => s.logout)
  const addToast = useUIStore((s) => s.addToast)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return () => {
    authService.logout().catch(() => {})
    logout()
    queryClient.clear()
    addToast('Logged out successfully')
    navigate('/')
  }
}

export const useMe = () => {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: ['me'],
    queryFn: authService.getMe,
    enabled: !!token,
    select: (res) => res.data.user,
  })
}
