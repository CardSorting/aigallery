import { NextRequest, NextResponse } from "next/server"
import { applySecurityHeaders } from "@/lib/security-headers"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const origin = request.headers.get('origin')

  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'anonymous'
    // Basic rate limiting headers can be added here
  }

  // CORS handling for API routes
  if (pathname.startsWith('/api/')) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.NEXT_PUBLIC_APP_URL,
      process.env.NEXTAUTH_URL
    ].filter(Boolean)

    if (origin && !allowedOrigins.includes(origin)) {
      return new Response('CORS policy violation', { status: 403 })
    }
  }

  let response = NextResponse.next()

  // Apply security headers to all responses
  response = applySecurityHeaders(response)

  // CORS headers for API routes
  if (pathname.startsWith('/api/')) {
    response.headers.set('Access-Control-Allow-Origin', origin || 'http://localhost:3000')
    response.headers.set('Access-Control-Allow-Credentials', 'true')
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
  }

  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: response.headers })
  }

  // Redirect admin routes to login if no session cookie is present
  if (pathname.startsWith('/admin')) {
    const sessionToken = request.cookies.get('next-auth.session-token') || request.cookies.get('__Secure-next-auth.session-token');
    if (!sessionToken) {
      const signInUrl = new URL('/auth/signin', request.url)
      signInUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(signInUrl)
    }
  }

  // Redirect profile and gallery pages to login if no session cookie is present
  if ((pathname.startsWith('/profile') || pathname.startsWith('/gallery/')) && !pathname.startsWith('/gallery')) {
    const sessionToken = request.cookies.get('next-auth.session-token') || request.cookies.get('__Secure-next-auth.session-token');
    if (!sessionToken) {
      const signInUrl = new URL('/auth/signin', request.url)
      signInUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(signInUrl)
    }
  }

  return response
}

export const config = {
  matcher: [
    '/api/users/:path*', 
    '/api/models/:path*',
    '/api/stats/:path*',
    '/api/admin/:path*',
    '/profile/:path*', 
    '/gallery/:path*',
    '/admin/:path*'
  ]
}
