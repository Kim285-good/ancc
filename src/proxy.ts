import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * 소셜 로그인은 했지만 추가 정보를 아직 입력하지 않은 "가입 대기" 상태라면
 * 다른 페이지로 가지 못하게 하고 /signup/complete 로 보냅니다.
 * (로그인 여부 확인은 각 페이지의 requireUser 에서 합니다)
 */
export default auth((req) => {
  if (req.auth?.user?.pendingAccount && req.nextUrl.pathname !== "/signup/complete") {
    return NextResponse.redirect(new URL("/signup/complete", req.nextUrl));
  }
});

export const config = {
  // 로그인 처리(/api/auth), 정적 파일, 이미지는 제외
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?)$).*)"],
};
