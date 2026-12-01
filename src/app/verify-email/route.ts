import { NextResponse, type NextRequest } from "next/server";
import { consumeToken } from "@/lib/auth/tokens";
import { markEmailVerified } from "@/lib/auth/users";

/** 인증 메일의 링크: /verify-email?token=... → 인증 처리 후 내 정보로 이동 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  const found = await consumeToken("verify", token);
  const ok = found ? await markEmailVerified(found.userId, found.email) : false;
  return NextResponse.redirect(new URL(ok ? "/account?verified=1" : "/account?verified=0", req.nextUrl));
}
