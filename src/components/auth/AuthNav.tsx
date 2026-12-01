import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { LogoutButton } from "./LogoutButton";

/** 헤더의 로그인 상태 영역 (서버 컴포넌트, layout 에서 Suspense 로 감싸 사용) */
export async function AuthNav() {
  // auth()는 세션을 갱신하며 무작위 값을 만들기 때문에, 미리 렌더링(prefetch)하지 않고 요청 시점에만 실행합니다.
  await connection();
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="flex items-center gap-4 text-sm font-medium">
        <Link href="/login" className="text-muted hover:text-ink">
          로그인
        </Link>
        <Link href="/signup" className="rounded-full bg-ink px-4 py-2 text-white hover:bg-ink/90">
          회원가입
        </Link>
      </div>
    );
  }

  // 소셜 로그인은 했지만 추가 정보를 아직 입력하지 않은 상태
  if (session.user.pendingAccount) {
    return (
      <div className="flex items-center gap-4 text-sm font-medium">
        <Link href="/signup/complete" className="rounded-full bg-ink px-4 py-2 text-white hover:bg-ink/90">
          가입 완료하기
        </Link>
        <LogoutButton
          className="text-muted hover:text-ink"
          title="가입을 그만두시겠습니까?"
          description="입력하신 정보는 저장되지 않으며, 다음에 다시 로그인하면 이어서 가입할 수 있습니다."
          confirmLabel="나가기"
        >
          나가기
        </LogoutButton>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm font-medium">
      <Link href="/account" className="text-ink hover:underline underline-offset-4" title="내 정보">
        {session.user.name}님
      </Link>
      <LogoutButton className="text-muted hover:text-ink" />
    </div>
  );
}
