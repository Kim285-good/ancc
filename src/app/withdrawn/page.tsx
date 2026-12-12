import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "탈퇴 완료" };

export default function WithdrawnPage() {
  return (
    <div className="container-page flex flex-col items-center py-32 text-center">
      <h1 className="text-3xl font-semibold">탈퇴가 완료되었습니다</h1>
      <p className="mt-3 text-muted">그동안 함께해 주셔서 감사합니다. 회원 정보와 증명사진은 모두 삭제되었습니다.</p>
      <Link href="/" className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white">
        홈으로
      </Link>
    </div>
  );
}
