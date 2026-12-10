import { Logger } from 'next-axiom';
import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const logger = new Logger({ source: 'middleware' });
  logger.middleware(request);

  event.waitUntil(logger.flush());
  return NextResponse.next();
}

export const config = {
  matcher: [
    // /api/auth 는 Auth.js CSRF 쿠키를 직접 내려야 해서 미들웨어에서 제외
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
