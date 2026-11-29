import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Kakao from "next-auth/providers/kakao";
import Naver from "next-auth/providers/naver";
import type { Provider } from "next-auth/providers";
import { isDbConfigured } from "@/lib/db/mongodb";
import { signInSocialUser, verifyEmailUser, type UserRole } from "@/lib/auth/users";

/**
 * NextAuth (Auth.js v5) 설정
 *
 * - 이메일/비밀번호 로그인 + 카카오/네이버/구글 소셜 로그인
 * - 세션은 JWT(쿠키)로 관리하고, 회원 정보는 MongoDB users 컬렉션에 저장합니다.
 * - 소셜 로그인은 .env 에 해당 키(AUTH_KAKAO_ID 등)가 있을 때만 켜집니다.
 */

declare module "next-auth" {
  interface Session {
    user: { id: string; role: UserRole } & DefaultSession["user"];
  }
}

export const socialProviders = [
  { id: "kakao", label: "카카오로 시작하기", enabled: Boolean(process.env.AUTH_KAKAO_ID) },
  { id: "naver", label: "네이버로 시작하기", enabled: Boolean(process.env.AUTH_NAVER_ID) },
  { id: "google", label: "Google로 시작하기", enabled: Boolean(process.env.AUTH_GOOGLE_ID) },
] as const;

export type SocialProviderId = (typeof socialProviders)[number]["id"];

const providers: Provider[] = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(credentials) {
      if (!isDbConfigured()) return null;
      const email = typeof credentials.email === "string" ? credentials.email : "";
      const password = typeof credentials.password === "string" ? credentials.password : "";
      if (!email || !password) return null;
      return verifyEmailUser(email, password);
    },
  }),
];
if (process.env.AUTH_KAKAO_ID) {
  providers.push(
    Kakao({
      // 기본 구현은 사용자 정보 응답이 오류여도 그대로 읽어서 원인이 가려지므로, 직접 요청하고 오류를 기록합니다.
      userinfo: {
        url: "https://kapi.kakao.com/v2/user/me",
        async request({ tokens }: { tokens: { access_token?: string } }) {
          const res = await fetch("https://kapi.kakao.com/v2/user/me", {
            headers: {
              Authorization: `Bearer ${tokens.access_token}`,
              "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
            },
          });
          const body = await res.json().catch(() => null);
          if (!res.ok || !body?.id) {
            console.error("[kakao] 사용자 정보 요청 실패", res.status, body);
            throw new Error(`Kakao userinfo failed: ${res.status} ${JSON.stringify(body)}`);
          }
          return body;
        },
      },
    }),
  );
}
if (process.env.AUTH_NAVER_ID) providers.push(Naver);
if (process.env.AUTH_GOOGLE_ID) providers.push(Google);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    /** 소셜 로그인 시 우리 users 컬렉션에 회원을 찾거나 만듭니다. */
    async signIn({ user, account }) {
      if (!account || account.type === "credentials") return true;
      if (!isDbConfigured()) return "/login?error=NoDatabase";

      const result = await signInSocialUser({
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        name: user.name,
        email: user.email,
      });
      if (!result.ok) return `/login?error=${result.reason}`;

      // jwt 콜백에서 우리 DB의 id/role 을 쓰도록 넘겨줍니다.
      Object.assign(user, result.user);
      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        const u = user as { id?: string; name?: string | null; email?: string | null; role?: UserRole };
        token.uid = u.id;
        token.role = u.role ?? "member";
        token.name = u.name;
        token.email = u.email;
        delete token.picture;
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id = String(token.uid ?? "");
      session.user.role = (token.role as UserRole | undefined) ?? "member";
      return session;
    },
  },
});
