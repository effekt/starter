'use client'

import { useEffect } from 'react'

interface ErrorBoundaryProps {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * Route error boundary — renders for caught render/data errors within the
 * layout, keeping the shell mounted while offering a retry.
 */
export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-medium text-h3 text-text">Something went wrong</h1>
      <p className="text-paragraph text-text-muted">
        An unexpected error occurred. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-md bg-primary-500 px-5 py-2.5 font-medium text-paragraph text-white transition-button hover:bg-primary-400"
      >
        Try again
      </button>
    </main>
  )
}
