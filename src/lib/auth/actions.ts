"use server";

import { AuthError } from "next-auth";
import { signIn, signOut, socialProviders, type SocialProviderId } from "@/auth";
import { isDbConfigured } from "@/lib/db/mongodb";
import { createEmailUser, EmailTakenError } from "./users";
import { validateSignup, type SignupErrors, type SignupValues } from "./validation";

export type SignupState = { values?: SignupValues; errors?: SignupErrors; message?: string } | undefined;
export type LoginState = { email?: string; message?: string } | undefined;

const NO_DB_MESSAGE = "회원 기능을 사용하려면 데이터베이스 연결이 필요합니다. 관리자에게 문의해 주세요.";

export async function signup(_prev: SignupState, form: FormData): Promise<SignupState> {
  const { values, password, errors, ok } = validateSignup(form);
  if (!ok) return { values, errors };
  if (!isDbConfigured()) return { values, message: NO_DB_MESSAGE };

  try {
    await createEmailUser({ ...values, password });
  } catch (err) {
    if (err instanceof EmailTakenError) return { values, errors: { email: "이미 가입된 이메일입니다." } };
    console.error(err);
    return { values, message: "가입 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." };
  }

  // 가입 후 바로 로그인 (성공 시 redirect 되며 여기서 함수가 끝납니다)
  await signIn("credentials", { email: values.email, password, redirectTo: "/" });
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { email, message: "이메일과 비밀번호를 입력해 주세요." };
  if (!isDbConfigured()) return { email, message: NO_DB_MESSAGE };

  try {
    await signIn("credentials", { email, password, redirectTo: "/" });
  } catch (err) {
    // redirect 는 에러 형태로 던져지므로, 인증 실패(AuthError)만 잡고 나머지는 다시 던집니다.
    if (err instanceof AuthError) {
      return { email, message: "이메일 또는 비밀번호가 올바르지 않습니다." };
    }
    throw err;
  }
}

export async function socialLogin(provider: SocialProviderId) {
  // 클라이언트에서 넘어온 값이므로 켜져 있는 제공자인지 확인
  if (!socialProviders.some((p) => p.id === provider && p.enabled)) throw new Error("지원하지 않는 로그인 방식입니다.");
  await signIn(provider, { redirectTo: "/" });
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
