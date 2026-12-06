import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';

import authConfig from '../auth.config';

const { auth } = NextAuth(authConfig);

const ADMIN_ROUTES = ['/blog/write', '/blog/edit', '/til/write', '/til/edit'];

function extractClientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    '127.0.0.1'
  );
}

export default auth(async function middleware(req) {
  const { nextUrl } = req;
  const { pathname } = nextUrl;

  const isLoggedIn = !!req.auth;
  const isAdmin = req.auth?.user?.isAdmin;

  const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route));

  if (isAdminRoute) {
    if (!isLoggedIn || !isAdmin) {
      return NextResponse.redirect(new URL('/', nextUrl));
    }
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-pathname', pathname);
  // 클라이언트가 직접 보낸 x-client-ip는 덮어써서 위조를 막는다
  requestHeaders.set('x-client-ip', extractClientIp(req.headers));

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
