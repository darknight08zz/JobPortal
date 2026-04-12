import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { env } from "./env";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,    // 7 days
    updateAge: 24 * 60 * 60,     // rotate every 24h
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,

      profile(profile: any) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
          role: profile.role || "JOB_SEEKER",
          sessionVersion: 1, // Default for social
          rememberMe: true,   // Default for social
        };
      },
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember Me", type: "boolean" },
      },
      async authorize(credentials: any) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const user = await db.user.findUnique({
          where: {
            email: credentials.email,
          },
        });

        if (!user || !user.password) {
          throw new Error("User not found");
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          throw new Error("Invalid password");
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          sessionVersion: user.sessionVersion,
          rememberMe: credentials.rememberMe === "true" || credentials.rememberMe === true,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }: any) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.sessionVersion = (user as any).sessionVersion;
        token.rememberMe = (user as any).rememberMe;
        token.iat = Math.floor(Date.now() / 1000);
      }

      if (trigger === "update" && session?.role) {
        token.role = session.role;
      }

      // 🛡️ GLOBAL LOGOUT & SESSION VERSION CHECK
      // This ensures that 'Logout on all devices' works by checking the DB version
      if (token.id) {
        const dbUser = await db.user.findUnique({
          where: { id: token.id as string },
          select: { sessionVersion: true }
        });

        if (!dbUser || dbUser.sessionVersion !== token.sessionVersion) {
          console.warn(`[Auth] Session invalidated for user ${token.id} due to version mismatch.`);
          return null; // Force sign out
        }
      }

      // 🛡️ REMEMBER ME CHECK
      // If rememberMe is false, enforce an 8-hour session limit
      if (token.rememberMe === false) {
        const eightHoursInSeconds = 8 * 60 * 60;
        const currentTime = Math.floor(Date.now() / 1000);
        if (currentTime - (token.iat as number) > eightHoursInSeconds) {
          console.warn(`[Auth] Session expired for user ${token.id} (Remember Me: false).`);
          return null;
        }
      }

      return token;
    },
    async session({ session, token }: any) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
};
