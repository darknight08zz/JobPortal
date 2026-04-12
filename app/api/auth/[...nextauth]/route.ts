import { authOptions } from "@/lib/auth";
import NextAuth from "next-auth";
import { authLimiter } from "@/lib/ratelimit";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

const handler = NextAuth(authOptions);

async function POST(req: Request) {
  // Rate Limiting
  const ip = (await headers()).get("x-forwarded-for") || "127.0.0.1";
  const { success, limit, reset, remaining } = await authLimiter.limit(ip);
  
  if (!success) {
    return NextResponse.json(
      { message: "Too many login attempts. Please try again later." },
      { 
        status: 429,
        headers: {
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": remaining.toString(),
          "X-RateLimit-Reset": reset.toString(),
          "Retry-After": Math.ceil((reset - Date.now()) / 1000).toString(),
        }
      }
    );
  }

  return handler(req);
}

export { handler as GET, POST };
