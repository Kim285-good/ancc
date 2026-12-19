import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { peekToken } from "@/lib/auth/tokens";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = {
  title: "비밀번호 재설정",
  // 주소에 든 토큰이 referrer 로 새어 나가지 않게 합니다.
  referrer: "strict-origin",
};

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCard title="비밀번호 재설정" description="새로 사용할 비밀번호를 입력해 주세요.">
      <Suspense fallback={<div className="h-[260px]" />}>
        <ResetContent searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function ResetContent({ searchParams }: { searchParams: PageProps<"/reset-password">["searchParams"] }) {
  const { token } = await searchParams;
  const valid = typeof token === "string" && (await peekToken("reset", token));

  if (!valid) {
    return (
      <div className="space-y-6">
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          링크가 만료되었거나 이미 사용되었습니다.
        </p>
        <Link
          href="/forgot-password"
          className="flex h-12 w-full items-center justify-center rounded-full bg-accent text-base font-semibold text-white"
        >
          비밀번호 찾기 다시 하기
        </Link>
      </div>
    );
  }
  return <ResetForm token={token} />;
}
