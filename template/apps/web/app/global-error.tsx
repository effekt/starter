'use client'

import { useEffect } from 'react'
import './globals.css'

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

// The global error boundary REPLACES the root layout (its own <html>/<body>),
// so these strings are the last-resort fallback when the layout itself crashes.
const TITLE = 'Something went wrong'
const DESCRIPTION = 'An unexpected error occurred. Please reload the page.'
const RETRY = 'Reload'

/** Last-resort boundary for errors thrown in the root layout itself. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body className="bg-bg text-text">
        <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-medium text-h3">{TITLE}</h1>
          <p className="text-paragraph text-text-muted">{DESCRIPTION}</p>
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer rounded-md bg-primary-500 px-5 py-2.5 font-medium text-paragraph text-white transition-button hover:bg-primary-400"
          >
            {RETRY}
          </button>
        </main>
      </body>
    </html>
  )
}
