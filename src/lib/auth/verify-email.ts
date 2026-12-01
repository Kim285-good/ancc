import "server-only";
import { site } from "@/config/site";
import { linkEmail, sendEmail, siteUrl } from "@/lib/email";
import { createToken } from "./tokens";

/** 이메일 인증 메일 발송. 실패해도 가입·수정 흐름은 막지 않고 false 를 돌려줍니다. */
export async function sendVerificationEmail(userId: string, email: string) {
  try {
    const token = await createToken("verify", userId, email);
    const url = siteUrl(`/verify-email?token=${token}`);
    await sendEmail({
      to: email,
      subject: `[${site.name}] 이메일 인증을 완료해 주세요`,
      ...linkEmail({
        title: "이메일 인증",
        body: `${site.name} 홈페이지 회원 이메일을 인증하려면 아래 버튼을 눌러 주세요.`,
        buttonLabel: "이메일 인증하기",
        url,
        footer: "이 링크는 24시간 동안 유효합니다. 본인이 요청하지 않았다면 이 메일을 무시해 주세요.",
      }),
    });
    return true;
  } catch (err) {
    console.error("[email] 인증 메일 발송 실패", err);
    return false;
  }
}
