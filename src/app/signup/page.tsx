import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { SocialButtons } from "@/components/auth/SocialButtons";
import { site } from "@/config/site";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "회원가입" };

export default function SignupPage() {
  return (
    <AuthCard title="회원가입" description={`${site.name} 홈페이지 회원으로 가입하세요.`}>
      <SignupForm />
      <SocialButtons />
      <p className="mt-10 text-center text-sm text-muted">
        이미 회원이신가요?{" "}
        <Link href="/login" className="font-semibold text-ink underline underline-offset-4">
          로그인
        </Link>
      </p>
    </AuthCard>
  );
}
