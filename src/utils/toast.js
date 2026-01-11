/**
 * Gestionnaire de notifications toast
 * À utiliser avec un contexte ou un hook global
 */

let toastId = 0
let toasts = []
let listeners = []

export const toast = {
  success: (message, duration = 3000) => {
    addToast({ message, type: 'success', duration })
  },
  error: (message, duration = 4000) => {
    addToast({ message, type: 'error', duration })
  },
  warning: (message, duration = 3000) => {
    addToast({ message, type: 'warning', duration })
  },
  info: (message, duration = 3000) => {
    addToast({ message, type: 'info', duration })
  },
}

const addToast = (toastData) => {
  const id = toastId++
  const newToast = { ...toastData, id }
  toasts = [...toasts, newToast]
  notifyListeners()
  
  // Auto-remove après la durée spécifiée
  if (toastData.duration > 0) {
    setTimeout(() => {
      removeToast(id)
    }, toastData.duration)
  }
  
  return id
}

export const removeToast = (id) => {
  toasts = toasts.filter((t) => t.id !== id)
  notifyListeners()
}

export const subscribe = (listener) => {
  listeners = [...listeners, listener]
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

const notifyListeners = () => {
  listeners.forEach((listener) => listener(toasts))
}

export const getToasts = () => toasts
