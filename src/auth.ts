import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Kakao from "next-auth/providers/kakao";
import Naver from "next-auth/providers/naver";
import type { Provider } from "next-auth/providers";
import { isDbConfigured } from "@/lib/db/mongodb";
import { takeLinkIntent } from "@/lib/auth/link-intent";
import {
  AccountInUseError,
  findSocialUser,
  getUser,
  linkAccount,
  signInSocialUser,
  toSessionUser,
  verifyEmailUser,
  type SocialAccount,
  type UserRole,
} from "@/lib/auth/users";

/**
 * NextAuth (Auth.js v5) 설정
 *
 * - 이메일/비밀번호 로그인 + 카카오/네이버/구글 소셜 로그인
 * - 세션은 JWT(쿠키)로 관리하고, 회원 정보는 MongoDB users 컬렉션에 저장합니다.
 * - 소셜 로그인은 .env 에 해당 키(AUTH_KAKAO_ID 등)가 있을 때만 켜집니다.
 * - 처음 온 소셜 계정은 바로 가입시키지 않고 "가입 대기" 세션(user.pendingAccount)만 만듭니다.
 *   /signup/complete 에서 필수 정보를 입력해야 회원이 만들어지고 정식 세션으로 바뀝니다.
 * - 이미 로그인한 회원이 내 정보에서 [연결]을 누르면 소셜 계정을 그 회원에 붙입니다 (link-intent.ts).
 * - 세션 정보(이름·권한·이메일 인증)는 최대 1분마다 DB와 맞춥니다. 탈퇴·삭제된 회원은 자동 로그아웃됩니다.
 */

/** 세션 정보를 DB와 다시 맞추는 간격 */
const REFRESH_MS = 60 * 1000;

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      needsEmailVerification: boolean;
      /** 소셜 로그인은 했지만 아직 추가 정보를 입력하지 않은 상태 (id 는 빈 문자열) */
      pendingAccount?: SocialAccount;
    } & DefaultSession["user"];
  }
}

type AuthUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  role?: UserRole;
  needsEmailVerification?: boolean;
  pendingAccount?: SocialAccount;
};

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

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    /** 소셜 로그인 시 우리 users 컬렉션에서 회원을 찾습니다. 처음 온 계정이면 가입 대기 상태로 둡니다. */
    async signIn({ user, account }) {
      if (!account || account.type === "credentials") return true;
      if (!isDbConfigured()) return "/login?error=NoDatabase";

      const social = { provider: account.provider, providerAccountId: account.providerAccountId };

      // 내 정보에서 [연결]을 눌러 온 경우: 로그인한 회원에 이 소셜 계정을 붙입니다.
      const linkUserId = await takeLinkIntent(account.provider);
      if (linkUserId) {
        try {
          await linkAccount(linkUserId, social);
        } catch (err) {
          if (err instanceof AccountInUseError) return "/account?error=AccountInUse";
          throw err;
        }
        const doc = await getUser(linkUserId);
        if (!doc) return "/login";
        Object.assign(user, toSessionUser(doc));
        return true;
      }

      const result = await signInSocialUser({ ...social, email: user.email });
      if (!result.ok) return `/login?error=${result.reason}`;

      // jwt 콜백에서 우리 DB의 id/role 을 쓰도록 넘겨줍니다.
      if (result.user) Object.assign(user, result.user);
      else Object.assign(user, { pendingAccount: social });
      return true;
    },

    async jwt({ token, user, trigger }) {
      if (user) {
        const u = user as AuthUser;
        token.name = u.name;
        token.email = u.email;
        delete token.picture;
        if (u.pendingAccount) {
          token.pendingAccount = u.pendingAccount;
          delete token.uid;
          delete token.role;
        } else {
          token.uid = u.id;
          token.role = u.role ?? "member";
          token.needsEmailVerification = Boolean(u.needsEmailVerification);
          token.checkedAt = Date.now();
          delete token.pendingAccount;
        }
        return token;
      }

      // 추가 정보 입력이 끝나면(unstable_update 호출) DB에서 회원을 다시 찾아 정식 세션으로 바꿉니다.
      // 클라이언트도 세션 update 를 요청할 수 있으므로, 넘어온 값은 쓰지 않고 DB만 믿습니다.
      if (token.pendingAccount) {
        if (trigger !== "update") return token;
        const found = await findSocialUser(token.pendingAccount as SocialAccount);
        if (!found) return token;
        token.uid = found.id;
        delete token.pendingAccount;
        token.checkedAt = 0; // 아래에서 바로 DB 값으로 채움
      }

      // 정식 회원: 일정 간격마다(또는 정보 수정 직후) DB 값으로 세션을 갱신합니다.
      if (token.uid && (trigger === "update" || Date.now() - Number(token.checkedAt ?? 0) > REFRESH_MS)) {
        if (!isDbConfigured()) return token;
        const doc = await getUser(String(token.uid));
        if (!doc) return null; // 탈퇴·삭제된 회원 → 로그아웃
        const u = toSessionUser(doc);
        token.name = u.name;
        token.email = u.email;
        token.role = u.role;
        token.needsEmailVerification = u.needsEmailVerification;
        token.checkedAt = Date.now();
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id = String(token.uid ?? "");
      session.user.role = (token.role as UserRole | undefined) ?? "member";
      session.user.needsEmailVerification = Boolean(token.needsEmailVerification);
      if (token.pendingAccount) session.user.pendingAccount = token.pendingAccount as SocialAccount;
      return session;
    },
  },
});
