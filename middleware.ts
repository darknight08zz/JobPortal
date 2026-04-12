import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse, NextRequest, NextFetchEvent } from "next/server";
import { env } from "@/lib/env";
import { apiLimiter, authLimiter } from "@/lib/ratelimit";


const authMiddleware = withAuth(
  function middleware(req: NextRequestWithAuth) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Role-based access control for dashboards
    if (path.startsWith("/employer") && token?.role !== "EMPLOYER") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (path.startsWith("/job-seeker") && token?.role !== "JOB_SEEKER") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }: { token: any }) => !!token,
    },
  }
);

export default async function middleware(req: NextRequest, event: NextFetchEvent) {
  const path = req.nextUrl.pathname;

  // 🛡️ RATE LIMITING
  // Protect sensitive auth and general API routes using Upstash Redis
  if (path.startsWith("/api")) {
    const ip = req.ip ?? "127.0.0.1";
    const limiter = path.startsWith("/api/auth") ? authLimiter : apiLimiter;
    
    const { success, limit, remaining, reset } = await limiter.limit(ip);
    
    if (!success) {
      return new NextResponse(
        JSON.stringify({ error: "Too Many Requests", message: "Rate limit exceeded." }), 
        { 
          status: 429, 
          headers: { 
            "content-type": "application/json",
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": remaining.toString(),
            "X-RateLimit-Reset": reset.toString(),
          } 
        }
      );
    }
  }

  // 🛡️ CSRF PROTECTION (Origin Validation)

  // Protect all mutating API routes from external forgery
  if (["POST", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.headers.get("origin");
    
    // Dynamic allowed origins from environment
    const allowedOrigins = [
      env.NEXTAUTH_URL,
      "http://localhost:3000"
    ].filter(Boolean) as string[];


    // Strict origin check for cross-site requests
    if (origin && !allowedOrigins.some(ao => origin.startsWith(ao))) {
      console.warn(`[Security] Blocked ${req.method} from forbidden origin: ${origin}`);
      return new NextResponse(
        JSON.stringify({ error: "Forbidden: CSRF Protection" }),
        { status: 403, headers: { 'content-type': 'application/json' } }
      );
    }
  }

  // 🔐 ACCESS CONTROL
  const path = req.nextUrl.pathname;
  
  // Dashboard routes require authentication and specific roles
  if (path.startsWith("/employer") || path.startsWith("/job-seeker")) {
    return authMiddleware(req as NextRequestWithAuth, event);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/employer/:path*", "/job-seeker/:path*", "/api/:path*"],
};
