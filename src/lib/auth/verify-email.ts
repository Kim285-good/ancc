import "server-only";
import { site } from "@/config/site";
import { linkEmail, sendEmail, siteUrl } from "@/lib/email";
import { createToken, deleteUserTokens } from "./tokens";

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

/**
 * 이메일 변경: 새 주소로 인증 메일을 보냅니다. 링크를 눌러야 이메일이 바뀝니다. (app/verify-email/route.ts)
 * 보내지 못하면 변경 요청을 지우고 false 를 돌려줍니다.
 */
export async function sendEmailChange(userId: string, newEmail: string) {
  try {
    const token = await createToken("change", userId, newEmail);
    await sendEmail({
      to: newEmail,
      subject: `[${site.name}] 이메일 변경을 완료해 주세요`,
      ...linkEmail({
        title: "이메일 변경",
        body: `${site.name} 홈페이지 회원 이메일을 이 주소로 바꾸려면 아래 버튼을 눌러 주세요.`,
        buttonLabel: "이메일 변경하기",
        url: siteUrl(`/verify-email?token=${token}`),
        footer: "이 링크는 24시간 동안 유효합니다. 본인이 요청하지 않았다면 이 메일을 무시해 주세요.",
      }),
    });
    return true;
  } catch (err) {
    console.error("[email] 이메일 변경 인증 메일 발송 실패", err);
    await deleteUserTokens(userId, "change").catch(() => {});
    return false;
  }
}
