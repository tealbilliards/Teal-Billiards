import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Logged-in user visiting /login → redirect to /dashboard
    if (token && pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Return true to allow access; withAuth will redirect to /login automatically
      // when returning false for protected routes.
      authorized({ token, req }) {
        const { pathname } = req.nextUrl;

        const protectedPaths = [
          "/dashboard",
          "/tables",
          "/cashier",
          "/expenses",
          "/revenue",
        ];

        const isProtected = protectedPaths.some((path) =>
          pathname.startsWith(path)
        );

        if (isProtected) return !!token;

        // Allow all other routes (including /login)
        return true;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/tables/:path*", "/cashier/:path*", "/expenses/:path*", "/revenue/:path*", "/login"],
};
