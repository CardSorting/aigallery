import { NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // For now, let the API routes handle their own authentication
  // This avoids Edge Runtime issues with NextAuth
  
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

  return NextResponse.next()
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
