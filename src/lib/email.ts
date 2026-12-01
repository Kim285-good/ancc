import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { site } from "@/config/site";

/**
 * 메일 발송. .env 에 설정된 방식으로 보냅니다 (위에서부터 우선).
 *
 * 1) Resend   : RESEND_API_KEY + EMAIL_FROM  (도메인을 산 뒤 권장)
 * 2) SMTP     : SMTP_USER + SMTP_PASS        (Gmail 앱 비밀번호 등, 도메인 없이 사용 가능)
 * 3) 설정 없음 : 개발 중에는 메일 내용을 서버 터미널에 출력만 합니다. (배포 환경에서는 오류)
 */

type Mail = { to: string; subject: string; text: string; html: string };

export function isEmailConfigured() {
  return Boolean((process.env.RESEND_API_KEY && process.env.EMAIL_FROM) || (process.env.SMTP_USER && process.env.SMTP_PASS));
}

export async function sendEmail(mail: Mail) {
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) return sendWithResend(mail);
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return sendWithSmtp(mail);

  if (process.env.NODE_ENV === "production") {
    throw new Error("메일 발송 설정(RESEND_API_KEY 또는 SMTP_USER/SMTP_PASS)이 없습니다.");
  }
  console.info(
    `\n[email:dev] 메일 발송 설정이 없어 터미널에 출력합니다.\n  받는 사람: ${mail.to}\n  제목: ${mail.subject}\n${mail.text}\n`,
  );
}

async function sendWithResend({ to, subject, text, html }: Mail) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text, html }),
  });
  if (!res.ok) throw new Error(`메일 발송 실패(Resend): ${res.status} ${await res.text().catch(() => "")}`);
}

// 개발 중 코드가 다시 로드되어도 연결을 새로 만들지 않도록 globalThis 에 보관
const globalForMail = globalThis as unknown as { _smtp?: Transporter };

function smtp() {
  globalForMail._smtp ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465, // 465: SSL, 587: STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return globalForMail._smtp;
}

async function sendWithSmtp({ to, subject, text, html }: Mail) {
  // Gmail 은 보내는 주소를 로그인한 계정으로 바꾸므로, 표시 이름만 교회 이름으로 붙입니다.
  const from = process.env.EMAIL_FROM || { name: site.name, address: process.env.SMTP_USER! };
  await smtp().sendMail({ from, to, subject, text, html });
}

/**
 * 메일에 넣을 사이트 주소. 요청 헤더(Host)는 위조될 수 있어 쓰지 않고 .env 의 AUTH_URL 을 씁니다.
 * (개발 중에는 비워두면 http://localhost:3000)
 */
export function siteUrl(path: string) {
  const base = process.env.AUTH_URL ?? (process.env.NODE_ENV === "production" ? undefined : "http://localhost:3000");
  if (!base) throw new Error("AUTH_URL 환경 변수가 필요합니다. (예: https://example.org)");
  return new URL(path, base).toString();
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** 버튼 하나짜리 안내 메일 */
export function linkEmail({ title, body, buttonLabel, url, footer }: { title: string; body: string; buttonLabel: string; url: string; footer: string }) {
  const text = `${title}\n\n${body}\n\n${buttonLabel}: ${url}\n\n${footer}`;
  const html = `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111">
  <h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(title)}</h1>
  <p style="line-height:1.6;margin:0 0 24px">${escapeHtml(body)}</p>
  <p style="margin:0 0 24px"><a href="${escapeHtml(url)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">${escapeHtml(buttonLabel)}</a></p>
  <p style="font-size:13px;color:#666;line-height:1.6;margin:0">${escapeHtml(footer)}<br>버튼이 눌리지 않으면 아래 주소를 복사해 열어 주세요.<br>${escapeHtml(url)}</p>
</div>`;
  return { text, html };
}
