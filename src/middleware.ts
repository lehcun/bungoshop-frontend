import { JWTPayload, jwtVerify } from 'jose';
import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { routing, type Locale } from './i18n/routing';

const handleI18nRouting = createMiddleware(routing);

const ADMIN_PATHS = ['/dashboard'];
const AUTH_REQUIRED_PATHS = ['/checkout', '/user', '/favourite'];

interface AuthJwtPayload extends JWTPayload {
  role?: string;
  sub?: string;
}

function extractLocaleAndPath(pathname: string): {
  locale: Locale;
  canonicalPath: string;
} {
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  if (first === 'vi' || first === 'en') {
    const rest = '/' + segments.slice(1).join('/');
    return { locale: first, canonicalPath: rest === '/' ? '/' : rest };
  }
  return { locale: routing.defaultLocale, canonicalPath: pathname };
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Let next-intl resolve / redirect locale prefix first
  const i18nResponse = handleI18nRouting(req);
  if (i18nResponse.headers.get('location')) {
    return i18nResponse;
  }

  const { locale, canonicalPath } = extractLocaleAndPath(pathname);

  const isAdminRoute = ADMIN_PATHS.some((p) => canonicalPath.startsWith(p));
  const isProtectedBuyerRoute = AUTH_REQUIRED_PATHS.some((p) =>
    canonicalPath.startsWith(p),
  );

  // Public routes (including /cart for Guest Cart) pass straight through
  if (!isAdminRoute && !isProtectedBuyerRoute) {
    return i18nResponse;
  }

  const token = req.cookies.get('access_token')?.value;
  const secretKey = process.env.SECRET_KEY;

  if (!token) {
    const target = isAdminRoute
      ? `/${locale}/admin/login`
      : `/${locale}/login?redirect=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(new URL(target, req.url));
  }

  if (!secretKey) {
    return i18nResponse;
  }

  try {
    const secret = new TextEncoder().encode(secretKey);
    const { payload } = await jwtVerify(token, secret);
    const decoded = payload as AuthJwtPayload;

    if (isAdminRoute && decoded.role !== 'ADMIN') {
      return NextResponse.redirect(new URL(`/${locale}/admin/login`, req.url));
    }

    return i18nResponse;
  } catch {
    const target = isAdminRoute
      ? `/${locale}/admin/login`
      : `/${locale}/login?redirect=${encodeURIComponent(pathname)}`;
    const response = NextResponse.redirect(new URL(target, req.url));
    response.cookies.delete('access_token');
    return response;
  }
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
