import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { authConfig } from "./auth.config";
import { prisma } from "@/lib/prisma";

// Configure different auth behaviors based on the runtime environment
const isEdge =
  typeof process.env.NEXT_RUNTIME === "string" &&
  process.env.NEXT_RUNTIME === "edge";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  // Only use PrismaAdapter in Node.js environment, not in Edge runtime
  adapter: isEdge ? undefined : PrismaAdapter(prisma),
  // Always use JWT for session strategy to ensure compatibility with Edge
  session: { strategy: "jwt" },
});
