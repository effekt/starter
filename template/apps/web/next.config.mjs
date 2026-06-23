import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Resolves to the monorepo root from apps/web — keeps Next from inferring it
// (recommended for pnpm monorepos).
const workspaceRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: workspaceRoot },
  // @repo/ui ships TypeScript source — Next compiles it on the fly.
  transpilePackages: ['@repo/ui'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), usb=()' },
        ],
      },
    ]
  },
}

export default nextConfig
