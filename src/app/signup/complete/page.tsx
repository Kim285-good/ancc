import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { LogoutButton } from "@/components/auth/LogoutButton";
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
      <div className="mt-6 text-center">
        <LogoutButton
          className="text-sm text-muted underline underline-offset-4 hover:text-ink"
          title="가입을 그만두시겠습니까?"
          description="입력하신 정보는 저장되지 않으며, 다음에 다시 로그인하면 이어서 가입할 수 있습니다."
          confirmLabel="나가기"
        >
          가입하지 않고 나가기
        </LogoutButton>
      </div>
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
