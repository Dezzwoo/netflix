import { AuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(c) {
        if (!c?.email || !c?.password) throw new Error("Missing credentials");
        const user = await prisma.user.findUnique({ where: { email: c.email } });
        if (!user?.hashedPassword) throw new Error("Invalid credentials");
        const ok = await bcrypt.compare(c.password, user.hashedPassword);
        if (!ok) throw new Error("Invalid credentials");
        return user;
      },
    }),
  ],
  pages: { signIn: "/auth", error: "/auth" },
  session: { strategy: "jwt" },
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};
