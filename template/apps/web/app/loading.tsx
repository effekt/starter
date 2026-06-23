/** Route-level loading fallback (Suspense). Visual spinner + SR-only label. */
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[60vh] items-center justify-center">
      <span className="size-8 animate-spin rounded-full border-2 border-neutral-300 border-t-primary-500" />
      <span className="sr-only">Loading…</span>
    </div>
  )
}
