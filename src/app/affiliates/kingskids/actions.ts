"use server";

import { affiliates } from "@/config/site";
import { createConsultation, DuplicateConsultationError } from "@/lib/consultations";
import { isEmailConfigured, sendEmail } from "@/lib/email";

export type ConsultValues = {
  parentName: string;
  phone: string;
  childName: string;
  childBirthDate: string;
  program: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
};
export type ConsultState =
  | { values: ConsultValues; errors?: Partial<Record<keyof ConsultValues | "agree", string>>; message?: string; done?: boolean }
  | undefined;

const PHONE_RE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("02")) return d.length === 10 ? `02-${d.slice(2, 6)}-${d.slice(6)}` : `02-${d.slice(2, 5)}-${d.slice(5)}`;
  return d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}

const validDate = (v: string) => DATE_RE.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
const todayKst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** 열방킹스키즈아카데미 상담 예약 신청 */
export async function requestConsultation(_prev: ConsultState, form: FormData): Promise<ConsultState> {
  const academy = affiliates.find((a) => a.slug === "kingskids")!;
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values: ConsultValues = {
    parentName: get("parentName"),
    phone: get("phone"),
    childName: get("childName"),
    childBirthDate: get("childBirthDate"),
    program: get("program"),
    preferredDate: get("preferredDate"),
    preferredTime: get("preferredTime"),
    message: get("message"),
  };

  // 사람에게는 보이지 않는 칸. 값이 있으면 자동 등록 프로그램으로 보고 조용히 성공한 척합니다.
  if (get("company")) return { values, done: true };

  const errors: NonNullable<ConsultState>["errors"] = {};
  if (!values.parentName) errors.parentName = "보호자 성함을 입력해 주세요.";
  else if (values.parentName.length > 30) errors.parentName = "30자 이내로 입력해 주세요.";

  if (!PHONE_RE.test(values.phone.replace(/\s/g, ""))) errors.phone = "연락 가능한 전화번호를 입력해 주세요. 예: 010-1234-5678";
  else values.phone = formatPhone(values.phone);

  if (values.childName.length > 30) errors.childName = "30자 이내로 입력해 주세요.";
  if (values.childBirthDate && (!validDate(values.childBirthDate) || values.childBirthDate > todayKst() || values.childBirthDate < "2005-01-01")) {
    errors.childBirthDate = "올바른 생년월일을 입력해 주세요.";
  }

  const programs = [...academy.programs.map((p) => p.name), "잘 모르겠어요"];
  if (!programs.includes(values.program)) errors.program = "관심 있는 과정을 선택해 주세요.";

  const today = todayKst();
  if (!validDate(values.preferredDate)) errors.preferredDate = "희망 날짜를 선택해 주세요.";
  else if (values.preferredDate <= today) errors.preferredDate = "내일 이후 날짜를 선택해 주세요.";
  else if (values.preferredDate > addDays(today, 90)) errors.preferredDate = "90일 이내 날짜를 선택해 주세요.";

  if (!(academy.consultTimes as readonly string[]).includes(values.preferredTime)) errors.preferredTime = "희망 시간대를 선택해 주세요.";
  if (values.message.length > 500) errors.message = "500자 이내로 입력해 주세요.";
  if (form.get("agree") !== "on") errors.agree = "개인정보 수집·이용에 동의해 주세요.";

  if (Object.keys(errors).length > 0) return { values, errors };

  try {
    await createConsultation({
      affiliate: academy.slug,
      parentName: values.parentName,
      phone: values.phone,
      ...(values.childName && { childName: values.childName }),
      ...(values.childBirthDate && { childBirthDate: values.childBirthDate }),
      program: values.program,
      preferredDate: values.preferredDate,
      preferredTime: values.preferredTime,
      ...(values.message && { message: values.message }),
    });
  } catch (err) {
    if (err instanceof DuplicateConsultationError) {
      return { values, message: "같은 연락처로 방금 신청이 접수되었습니다. 잠시 후 다시 시도하시거나 전화로 문의해 주세요." };
    }
    console.error("[consultation] 저장 실패", err);
    return { values, message: `신청을 저장하지 못했습니다. 전화(${academy.phones[0]})로 문의해 주세요.` };
  }

  // 담당자 알림 메일 (선택: .env 의 CONSULT_NOTIFY_EMAIL). 실패해도 신청은 이미 저장되었습니다.
  const notifyTo = process.env.CONSULT_NOTIFY_EMAIL;
  if (notifyTo && isEmailConfigured()) {
    const text = [
      `${academy.name} 상담 예약이 접수되었습니다.`,
      "",
      `보호자: ${values.parentName} (${values.phone})`,
      `자녀: ${values.childName || "-"} ${values.childBirthDate ? `(${values.childBirthDate})` : ""}`,
      `관심 과정: ${values.program}`,
      `희망 일시: ${values.preferredDate} ${values.preferredTime}`,
      `문의 내용: ${values.message || "-"}`,
      "",
      "관리자 페이지 > 상담 예약에서 확인해 주세요.",
    ].join("\n");
    await sendEmail({ to: notifyTo, subject: `[상담 예약] ${values.parentName}님 · ${values.preferredDate}`, text, html: `<pre style="font-family:sans-serif;white-space:pre-wrap">${text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</pre>` }).catch(
      (err) => console.error("[consultation] 알림 메일 실패", err),
    );
  }

  return { values, done: true };
}
