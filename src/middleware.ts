import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes and their required roles
const ROUTE_PERMISSIONS: Record<string, string[]> = {
    '/admin': ['admin'],
    '/analytics': ['admin', 'accounts', 'rep'],
    '/customers': ['admin', 'rep', 'accounts'],
    '/inventory': ['admin', 'clerk', 'rep', 'customer'],
    '/deliveries': ['admin', 'logistics', 'driver', 'customer'],
    '/invoices': ['admin', 'accounts', 'customer'],
    '/orders': ['admin', 'customer', 'rep', 'clerk', 'logistics'],
    '/settings': ['admin', 'customer', 'rep', 'clerk', 'logistics', 'driver', 'accounts'],
    '/dashboard': ['admin', 'customer', 'rep', 'clerk', 'logistics', 'driver', 'accounts'],
};

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // 1. Skip public routes and assets
    if (
        pathname === '/' ||
        pathname.startsWith('/login') ||
        pathname.startsWith('/register') ||
        pathname.startsWith('/api') ||
        pathname.includes('.') || // static files
        pathname.startsWith('/_next')
    ) {
        return NextResponse.next();
    }

    // 2. Check Authentication (via cookie if using Firebase Session Cookies, 
    // or just rely on client-side context for UI and let Firestore Rules handle data).
    // Note: Next.js middleware runs on Edge, so we can't easily access Firebase Auth Client SDK.
    // However, we can check for a 'session' cookie or similar if implemented.
    // For this implementation, we will assume client-side guards are the primary UI block,
    // but we'll implement a basic role-check if possible or stick to layout guards.

    // Since we aren't using Firebase Session Cookies yet, the middleware has no way to check the role.
    // I will add a comment about this and focus on robust layout guards as specified in the plan.

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
