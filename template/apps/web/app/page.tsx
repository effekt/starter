/**
 * Home — a minimal landing that exercises the design-system tokens
 * (colors, the type scale, radius, shadow). Replace it with your app.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
      <span className="rounded-full bg-primary-500/10 px-3 py-1 font-medium text-caption text-primary-500">
        __PROJECT_NAME__
      </span>
      <h1 className="text-h1 text-text">Next.js + design-system starter</h1>
      <p className="text-paragraph text-text-muted">
        A pnpm monorepo with a Tailwind v4 design system. Tokens live in{' '}
        <code className="rounded-sm bg-surface-sunken px-1.5 py-0.5 text-caption">packages/ui</code>{' '}
        and compile to CSS variables — edit them and the whole app follows.
      </p>
      <a
        href="https://nextjs.org/docs"
        className="rounded-md bg-primary-500 px-5 py-2.5 font-medium text-paragraph text-white shadow-card transition-button hover:bg-primary-400"
      >
        Read the docs
      </a>
    </main>
  )
}
