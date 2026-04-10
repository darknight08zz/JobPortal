import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Direct access to /employer routes requires EMPLOYER role
    if (path.startsWith("/employer") && token?.role !== "EMPLOYER") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Direct access to /job-seeker routes requires JOB_SEEKER role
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

export const config = {
  matcher: ["/employer/:path*", "/job-seeker/:path*"],
};
