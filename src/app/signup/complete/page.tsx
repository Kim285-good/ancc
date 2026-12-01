import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { logout } from "@/lib/auth/actions";
import { SocialSignupForm } from "./SocialSignupForm";

export const metadata: Metadata = { title: "추가 정보 입력" };

/**
 * 소셜 로그인 직후 도착하는 페이지
 * - 이미 가입된 회원: 홈으로 이동
 * - 처음 온 소셜 계정: 필수 정보를 입력해야 가입이 완료됩니다.
 */
export default function SocialSignupCompletePage() {
  return (
    <AuthCard title="추가 정보 입력" description="회원가입을 마치려면 아래 정보를 입력해 주세요.">
      {/* auth()는 요청마다 쿠키를 읽으므로 Suspense 안에서 실행합니다 */}
      <Suspense fallback={<div className="h-[420px]" />}>
        <PendingSignup />
      </Suspense>
      <form action={logout} className="mt-6 text-center">
        <button type="submit" className="text-sm text-muted underline underline-offset-4 hover:text-ink">
          가입하지 않고 나가기
        </button>
      </form>
    </AuthCard>
  );
}

async function PendingSignup() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.pendingAccount) redirect("/");

  return (
    <SocialSignupForm defaultName={session.user.name ?? undefined} defaultEmail={session.user.email ?? undefined} />
  );
}
