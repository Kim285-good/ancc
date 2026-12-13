import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { LogoutButton } from "./LogoutButton";

const tones = {
  /** 흰 배경 (모바일 메뉴) */
  light: {
    wrap: "gap-4 text-sm font-normal",
    link: "text-ink-80 hover:text-accent group-data-overlay/header:text-white",
    primary: "rounded-full bg-accent px-4 py-1.5 text-white hover:bg-accent-focus",
    name: "text-ink",
  },
  /** 어두운 상단 줄 (데스크톱) */
  dark: {
    wrap: "gap-4 text-xs",
    link: "text-white/70 hover:text-white",
    primary: "font-semibold text-white hover:underline underline-offset-4",
    name: "text-white",
  },
};

/** 헤더의 로그인 상태 영역 (서버 컴포넌트, layout 에서 Suspense 로 감싸 사용) */
export async function AuthNav({ tone = "light" }: { tone?: keyof typeof tones }) {
  const t = tones[tone];
  // auth()는 세션을 갱신하며 무작위 값을 만들기 때문에, 미리 렌더링(prefetch)하지 않고 요청 시점에만 실행합니다.
  await connection();
  const session = await auth();

  if (!session?.user) {
    return (
      <div className={`flex items-center ${t.wrap}`}>
        <Link href="/login" className={t.link}>
          로그인
        </Link>
        <Link href="/signup" className={t.primary}>
          회원가입
        </Link>
      </div>
    );
  }

  // 소셜 로그인은 했지만 추가 정보를 아직 입력하지 않은 상태
  if (session.user.pendingAccount) {
    return (
      <div className={`flex items-center ${t.wrap}`}>
        <Link href="/signup/complete" className={t.primary}>
          가입 완료하기
        </Link>
        <LogoutButton
          className={t.link}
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
    <div className="flex items-center gap-4 text-sm font-normal">
      <span className="text-ink-80 group-data-overlay/header:text-white">{session.user.name}님</span>
      <Link href="/account" className="rounded-full border border-accent px-4 py-1.5 text-accent hover:bg-accent-soft group-data-overlay/header:border-white group-data-overlay/header:text-white group-data-overlay/header:hover:bg-white/15">
        마이페이지
      </Link>
      <LogoutButton className="text-muted hover:text-ink group-data-overlay/header:text-white/80" />
    </div>
  );
}
