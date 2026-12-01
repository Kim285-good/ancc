import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * 소셜 계정 "연결" 요청 표시 (내 정보 > 계정 연결)
 *
 * 로그인한 회원이 [카카오 연결]을 누르면 이 쿠키를 남기고 카카오 로그인으로 보냅니다.
 * 카카오에서 돌아왔을 때 쿠키가 있으면 새 회원 가입/로그인이 아니라 기존 회원에 계정을 붙입니다.
 * 쿠키는 AUTH_SECRET 으로 서명해 위조할 수 없고, 10분 뒤 만료됩니다.
 */
const COOKIE = "ancc.link-intent";
const TTL_SEC = 10 * 60;

function hmac(payload: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET 이 필요합니다.");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function setLinkIntent(userId: string, provider: string) {
  const payload = `${userId}.${provider}.${Math.floor(Date.now() / 1000) + TTL_SEC}`;
  (await cookies()).set(COOKIE, `${payload}.${hmac(payload)}`, {
    httpOnly: true,
    sameSite: "lax", // 소셜 로그인에서 돌아오는 요청(top-level GET)에 쿠키가 실려야 하므로 lax
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SEC,
  });
}

/** 쿠키를 읽고 지웁니다. 해당 제공자에 대한 유효한 요청이면 userId */
export async function takeLinkIntent(provider: string): Promise<string | null> {
  const store = await cookies();
  const value = store.get(COOKIE)?.value;
  if (!value) return null;
  store.delete(COOKIE);

  const [userId, p, exp, sig] = value.split(".");
  if (!userId || !p || !exp || !sig) return null;
  const expected = Buffer.from(hmac(`${userId}.${p}.${exp}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (p !== provider || Number(exp) < Date.now() / 1000) return null;
  return userId;
}

/** 연결 요청 취소 (로그아웃·일반 소셜 로그인 시작 시) */
export async function clearLinkIntent() {
  (await cookies()).delete(COOKIE);
}
