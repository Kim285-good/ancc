"use server";

import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { isDbConfigured } from "@/lib/db/mongodb";
import { linkEmail, sendEmail, siteUrl } from "@/lib/email";
import { consumeToken, createToken } from "./tokens";
import { findUserByEmail, setPassword } from "./users";
import { validateNewPassword, type PasswordErrors } from "./validation";

export type ForgotState = { email?: string; sent?: boolean; message?: string } | undefined;

/**
 * 비밀번호 재설정 메일 요청
 * 가입 여부를 알려주지 않도록, 회원이 없어도 똑같이 "보냈습니다"라고 답합니다.
 */
export async function requestPasswordReset(_prev: ForgotState, form: FormData): Promise<ForgotState> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { email, message: "올바른 이메일 주소를 입력해 주세요." };
  if (!isDbConfigured()) return { email, message: "회원 기능을 사용할 수 없습니다. 관리자에게 문의해 주세요." };

  const user = await findUserByEmail(email);
  if (user?.email) {
    try {
      const token = await createToken("reset", user._id.toHexString(), user.email);
      await sendEmail({
        to: user.email,
        subject: `[${site.name}] 비밀번호 재설정 안내`,
        ...linkEmail({
          title: "비밀번호 재설정",
          body: user.passwordHash
            ? "아래 버튼을 눌러 새 비밀번호를 설정해 주세요."
            : "이 계정은 소셜 로그인으로 가입되어 있습니다. 아래 버튼을 눌러 비밀번호를 설정하면 이메일로도 로그인할 수 있습니다.",
          buttonLabel: "비밀번호 설정하기",
          url: siteUrl(`/reset-password?token=${token}`),
          footer: "이 링크는 1시간 동안 유효합니다. 본인이 요청하지 않았다면 이 메일을 무시해 주세요.",
        }),
      });
    } catch (err) {
      console.error("[email] 비밀번호 재설정 메일 발송 실패", err);
      return { email, message: "메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요." };
    }
  }
  return { email, sent: true };
}

export type ResetState = { errors?: PasswordErrors; message?: string } | undefined;

export async function resetPassword(_prev: ResetState, form: FormData): Promise<ResetState> {
  const { password, errors, ok } = validateNewPassword(form);
  if (!ok) return { errors };

  const found = await consumeToken("reset", String(form.get("token") ?? ""));
  if (!found) return { message: "링크가 만료되었거나 이미 사용되었습니다. 비밀번호 찾기를 다시 진행해 주세요." };

  await setPassword(found.userId, password);
  redirect("/login?reset=1");
}
