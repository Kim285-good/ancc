import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { SocialButtons } from "@/components/auth/SocialButtons";
import { site } from "@/config/site";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <AuthCard title="로그인" description={`${site.name} 홈페이지에 오신 것을 환영합니다.`}>
      {/* LoginForm 은 URL의 ?error= 를 읽으므로 Suspense 로 감쌉니다 */}
      <Suspense fallback={<div className="h-[260px]" />}>
        <LoginForm />
      </Suspense>
      <SocialButtons />
      <p className="mt-10 text-center text-sm text-muted">
        아직 회원이 아니신가요?{" "}
        <Link href="/signup" className="font-semibold text-ink underline underline-offset-4">
          회원가입
        </Link>
      </p>
    </AuthCard>
  );
}
