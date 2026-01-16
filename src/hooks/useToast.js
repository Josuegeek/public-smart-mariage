import { useState, useEffect } from 'react'
import { subscribe, getToasts, removeToast } from '../utils/toast'

export const useToast = () => {
  const [toasts, setToasts] = useState(getToasts())

  useEffect(() => {
    const unsubscribe = subscribe((newToasts) => {
      setToasts(newToasts)
    })

    return unsubscribe
  }, [])

  return { toasts, removeToast }
}
