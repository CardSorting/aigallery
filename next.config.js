const { createSecurityHeaders } = require('./lib/security-headers-config.js')

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg'],
  images: {
    domains: ['localhost', '127.0.0.1'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  env: {
    DATABASE_URL: process.env.DATABASE_URL,
    // Remove ADMIN_SECRET from client-side exposure
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: Object.entries(createSecurityHeaders()).map(([key, value]) => ({
          key,
          value,
        })),
      },
    ]
  },
}

module.exports = nextConfig
