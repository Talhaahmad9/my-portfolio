import "server-only";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db/mongo";
import { UserModel } from "@/lib/db/models/User";
import { clearAttempts, getClientIp, registerAttempt } from "@/lib/login-limit";
import { loginSchema } from "@/lib/validate";

// Compared against when the email is unknown, so both failures take as long.
const DUMMY_HASH = "$2b$12$8lwfRhisc54j5RDzqtaUNe94/kTq1ifiJUK.PI8GQZK4kL17AQBW2";

class TooManyAttempts extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // maxAge is idle time: the cookie is reissued when an admin page is used.
  session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        const ip = getClientIp(request.headers);
        if (!(await registerAttempt(ip, email))) throw new TooManyAttempts();

        await connectDB();
        const user = await UserModel.findOne({ email })
          .select("+password")
          .lean<{ _id: { toString(): string }; email: string; password: string; role: string }>();

        const passwordMatch = await bcrypt.compare(parsed.data.password, user?.password ?? DUMMY_HASH);
        if (!user || !passwordMatch) return null;

        await clearAttempts(ip, email);

        return {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email ?? "";
        session.user.role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin",
  },
});
