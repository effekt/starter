import Link from 'next/link'

/** 404 boundary — rendered within the root layout. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-medium text-h3 text-text">Page not found</h1>
      <p className="text-paragraph text-text-muted">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <Link
        href="/"
        className="cursor-pointer rounded-md bg-primary-500 px-5 py-2.5 font-medium text-paragraph text-white transition-button hover:bg-primary-400"
      >
        Back home
      </Link>
    </main>
  )
}
