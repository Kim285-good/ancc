import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** 로그인한 정식 회원의 세션. 아니면 로그인 화면(또는 가입 마무리 화면)으로 보냅니다. */
export async function requireUser(callbackPath?: string) {
  const session = await auth();
  if (!session?.user) redirect(callbackPath ? `/login?next=${encodeURIComponent(callbackPath)}` : "/login");
  if (session.user.pendingAccount || !session.user.id) redirect("/signup/complete");
  return session.user;
}
