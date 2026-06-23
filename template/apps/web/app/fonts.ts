import { Inter } from 'next/font/google'

/**
 * App sans-serif, loaded via next/font (self-hosted, preloaded, with a
 * metric-matched fallback to avoid font-swap reflow / CLS). Exposes
 * `--font-sans`, which the design system's `font-sans` utility and the body
 * resolve to. Swap `Inter` for your brand typeface — for a licensed local
 * font, use `next/font/local` instead.
 */
export const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})
