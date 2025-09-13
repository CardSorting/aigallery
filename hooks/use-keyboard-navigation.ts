'use client'

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

export function useKeyboardNavigation() {
  const router = useRouter()

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Only handle shortcuts when not in input fields
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement ||
      (event.target as HTMLElement)?.contentEditable === 'true'
    ) {
      return
    }

    // Alt + H: Go to Home
    if (event.altKey && event.key === 'h') {
      event.preventDefault()
      router.push('/')
    }

    // Alt + M: Go to Models
    if (event.altKey && event.key === 'm') {
      event.preventDefault()
      router.push('/models')
    }

    // Alt + P: Go to Profile
    if (event.altKey && event.key === 'p') {
      event.preventDefault()
      router.push('/profile')
    }

    // Alt + S: Focus search
    if (event.altKey && event.key === 's') {
      event.preventDefault()
      const searchInput = document.querySelector('[data-testid="input-search"]') as HTMLInputElement
      if (searchInput) {
        searchInput.focus()
      }
    }

    // Alt + A: Go to Admin (if admin)
    if (event.altKey && event.key === 'a') {
      event.preventDefault()
      router.push('/admin')
    }
  }, [router])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return {
    // Expose the handler in case components need it
    handleKeyDown
  }
}
