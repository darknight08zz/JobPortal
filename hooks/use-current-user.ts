import { useSession } from "next-auth/react";

export function useCurrentUser() {
  const { data: session } = useSession();

  return session?.user as {
    id: string;
    email: string;
    name: string;
    role: "EMPLOYER" | "JOB_SEEKER";
    image?: string;
  } | undefined;
}
