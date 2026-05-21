import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  message: string
  type: ToastType
}

interface UIStore {
  toasts: Toast[]
  isSidebarOpen: boolean

  addToast: (message: string, type?: ToastType) => void
  removeToast: (id: string) => void
  toggleSidebar: () => void
}

export const useUIStore = create<UIStore>()(
  devtools(
    (set) => ({
      toasts: [],
      isSidebarOpen: false,

      addToast: (message, type = 'success') => {
        const id = crypto.randomUUID()
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }],
        }), false, 'addToast')

        setTimeout(() => {
          set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
          }), false, 'removeToast/auto')
        }, 4000)
      },

      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }), false, 'removeToast'),

      toggleSidebar: () =>
        set((state) => ({
          isSidebarOpen: !state.isSidebarOpen,
        }), false, 'toggleSidebar'),
    }),
    { name: 'ui-store' }
  )
)
