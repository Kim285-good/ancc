import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { logout } from "@/lib/auth/actions";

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
        <form action={logout}>
          <button type="submit" className="text-muted hover:text-ink">
            나가기
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm font-medium">
      <span className="text-ink">{session.user.name}님</span>
      <form action={logout}>
        <button type="submit" className="text-muted hover:text-ink">
          로그아웃
        </button>
      </form>
    </div>
  );
}
