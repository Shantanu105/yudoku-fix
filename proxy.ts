import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { NextResponse } from "next/server";

// Use the Prisma-free auth config here: the middleware bundle must not
// include the Prisma native query engine (unsupported C++ addon on Netlify).
export default NextAuth(authConfig).auth((req) => {
  const isAuthenticated = !!req.auth?.user;
  const isAuthPage =
    req.nextUrl.pathname.startsWith("/sign-in") ||
    req.nextUrl.pathname.startsWith("/auth");

  // If user is authenticated and trying to access auth pages, redirect to home
  if (isAuthenticated && isAuthPage) {
    return NextResponse.redirect(new URL("/home", req.nextUrl));
  }

  // Protected routes that require authentication
  const isProtectedRoute = req.nextUrl.pathname.startsWith("/home");

  // If user is not authenticated and trying to access protected routes, redirect to sign-in
  if (!isAuthenticated && isProtectedRoute) {
    const signInUrl = new URL("/sign-in", req.nextUrl);
    signInUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
});

// Match routes for auth middleware
export const config = {
  matcher: [
    // Only run auth middleware where it's needed:
    // - protect /home
    // - redirect logged-in users away from /sign-in and /auth
    "/home/:path*",
    "/sign-in/:path*",
    "/auth/:path*",
  ],
};
