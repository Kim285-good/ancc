import { NextResponse, type NextRequest } from "next/server";
import { consumeToken, deleteUserTokens } from "@/lib/auth/tokens";
import { changeEmail, EmailTakenError, markEmailVerified } from "@/lib/auth/users";

/** 인증 메일의 링크: /verify-email?token=... → 이메일 인증 또는 변경 처리 후 내 정보로 이동 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  return NextResponse.redirect(new URL(`/account?verified=${await verify(token)}`, req.nextUrl));
}

async function verify(token: string) {
  const found = await consumeToken("verify", token);
  if (found) return (await markEmailVerified(found.userId, found.email)) ? "1" : "0";

  const change = await consumeToken("change", token);
  if (!change) return "0";
  try {
    if (!(await changeEmail(change.userId, change.email))) return "0";
  } catch (err) {
    if (err instanceof EmailTakenError) return "taken"; // 인증하는 사이 다른 회원이 쓰기 시작한 이메일
    throw err;
  }
  await deleteUserTokens(change.userId); // 예전 주소로 보낸 비밀번호 재설정·인증 링크는 더 쓸 수 없게 합니다
  return "changed";
}
