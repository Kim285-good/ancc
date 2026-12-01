import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotForm } from "./ForgotForm";

export const metadata: Metadata = { title: "비밀번호 찾기" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="비밀번호 찾기" description="가입한 이메일을 입력하시면 비밀번호를 다시 설정할 수 있는 링크를 보내 드립니다.">
      <ForgotForm />
      <p className="mt-10 text-center text-sm text-muted">
        <Link href="/login" className="font-semibold text-ink underline underline-offset-4">
          로그인으로 돌아가기
        </Link>
      </p>
    </AuthCard>
  );
}
