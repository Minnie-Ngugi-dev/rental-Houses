// src/store/uiStore.js
import { create } from 'zustand'

export const useUIStore = create((set) => ({
  toasts: [],
  modalOpen: null,

  addToast: (message, type = 'success') => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 4000)
  },

  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  openModal: (name) => set({ modalOpen: name }),
  closeModal: () => set({ modalOpen: null }),
}))
