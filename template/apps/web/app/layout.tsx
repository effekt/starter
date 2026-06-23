import type { Metadata, Viewport } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import { sans } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: '__PROJECT_NAME__',
    template: '%s | __PROJECT_NAME__',
  },
  description: 'A Next.js + design-system starter.',
}

// Accessible, iOS-aware viewport: scales to the device, fills the safe area
// (notch), and never disables zoom.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={sans.variable}
      style={{ '--font-sans': sans.style.fontFamily } as CSSProperties}
    >
      <body>{children}</body>
    </html>
  )
}
