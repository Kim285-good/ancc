import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { BannerPosition } from "./BannerPosition";

/** 이메일 인증이 필요한데 아직 하지 않은 회원에게 헤더 아래 안내 띠를 보여 줍니다. */
export async function VerifyEmailBanner() {
  await connection(); // 요청마다 로그인 상태를 읽으므로 미리 렌더링하지 않음
  const session = await auth();
  const user = session?.user;
  if (!user?.id || user.pendingAccount || !user.needsEmailVerification) return null;

  return (
    <BannerPosition>
      <div className="border-b border-amber-200 bg-amber-50">
        <p className="container-page py-2.5 text-sm text-amber-900">
          이메일 인증이 완료되지 않았습니다.{" "}
          <Link href="/account" className="font-semibold underline underline-offset-4">
            마이페이지에서 인증하기
          </Link>
        </p>
      </div>
    </BannerPosition>
  );
}
