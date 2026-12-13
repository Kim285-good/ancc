"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn, signOut, socialProviders, unstable_update, type SocialProviderId } from "@/auth";
import { deleteImage, isCloudinaryConfigured, type UploadedImage } from "@/lib/cloudinary";
import { isDbConfigured } from "@/lib/db/mongodb";
import { clearLinkIntent } from "./link-intent";
import { uploadProfilePhoto } from "./photo";
import { createEmailUser, createSocialUser, EmailTakenError } from "./users";
import { sendVerificationEmail } from "./verify-email";
import { validateProfile, validateSignup, type ProfileErrors, type SignupErrors, type SignupValues } from "./validation";

export type SignupState = { values?: SignupValues; errors?: SignupErrors; message?: string } | undefined;
export type SocialSignupState = { values?: SignupValues; errors?: ProfileErrors; message?: string } | undefined;
export type LoginState = { email?: string; message?: string } | undefined;

const NO_DB_MESSAGE = "회원 기능을 사용하려면 데이터베이스 연결이 필요합니다. 관리자에게 문의해 주세요.";
const NO_UPLOAD_MESSAGE = "사진 업로드 설정이 되어 있지 않습니다. 관리자에게 문의해 주세요.";
const UPLOAD_FAILED_MESSAGE = "사진을 올리는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";
const SIGNUP_FAILED_MESSAGE = "가입 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";

/** 로그인 후 돌아갈 주소. 다른 사이트로 보내는 주소는 무시합니다. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

export async function signup(_prev: SignupState, form: FormData): Promise<SignupState> {
  const { values, profile, photo, password, errors, ok } = validateSignup(form);
  if (!ok) return { values, errors };
  if (!isDbConfigured()) return { values, message: NO_DB_MESSAGE };

  // 증명사진은 선택 항목
  let uploaded: UploadedImage | undefined;
  if (photo) {
    if (!isCloudinaryConfigured()) return { values, message: NO_UPLOAD_MESSAGE };
    uploaded = (await uploadProfilePhoto(photo)) ?? undefined;
    if (!uploaded) return { values, message: UPLOAD_FAILED_MESSAGE };
  }

  try {
    const userId = await createEmailUser({ ...profile, photo: uploaded, password });
    await sendVerificationEmail(userId, profile.email.toLowerCase());
  } catch (err) {
    if (uploaded) await deleteImage(uploaded.publicId); // 가입이 안 됐으니 올린 사진도 지웁니다.
    if (err instanceof EmailTakenError) return { values, errors: { email: "이미 가입된 이메일입니다." } };
    console.error(err);
    return { values, message: SIGNUP_FAILED_MESSAGE };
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
    await signIn("credentials", { email, password, redirectTo: safeNext(form.get("next")) });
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
  // 연결 요청을 하다 그만둔 쿠키가 남아 있으면, 다른 사람의 소셜 계정이 이전 회원에 붙을 수 있으므로 지웁니다.
  await clearLinkIntent();
  // 이미 가입된 회원은 /signup/complete 에서 바로 홈으로 이동하고, 처음 온 회원은 추가 정보를 입력합니다.
  await signIn(provider, { redirectTo: "/signup/complete" });
}

/** 소셜 로그인 후 추가 정보(이름·이메일·휴대폰·개인정보 동의)를 받아 가입을 마칩니다. */
export async function completeSocialSignup(_prev: SocialSignupState, form: FormData): Promise<SocialSignupState> {
  const session = await auth();
  const account = session?.user.pendingAccount;
  if (!account) redirect(session?.user ? "/" : "/login");

  const { values, profile, photo, errors, ok } = validateProfile(form);
  if (!ok) return { values, errors };
  if (!isDbConfigured()) return { values, message: NO_DB_MESSAGE };

  // 증명사진은 선택 항목
  let uploaded: UploadedImage | undefined;
  if (photo) {
    if (!isCloudinaryConfigured()) return { values, message: NO_UPLOAD_MESSAGE };
    uploaded = (await uploadProfilePhoto(photo)) ?? undefined;
    if (!uploaded) return { values, message: UPLOAD_FAILED_MESSAGE };
  }

  try {
    const { user, created } = await createSocialUser({ ...profile, account, photo: uploaded });
    // 이미 가입돼 있던 경우(중복 제출 등)에는 방금 올린 사진을 쓰지 않으므로 지웁니다.
    if (!created) {
      if (uploaded) await deleteImage(uploaded.publicId);
    } else if (user.email && user.needsEmailVerification) await sendVerificationEmail(user.id, user.email);
  } catch (err) {
    if (uploaded) await deleteImage(uploaded.publicId);
    if (err instanceof EmailTakenError) return { values, errors: { email: "이미 가입된 이메일입니다." } };
    console.error(err);
    return { values, message: SIGNUP_FAILED_MESSAGE };
  }

  // 세션을 정식 회원으로 바꿉니다 (jwt 콜백이 DB에서 방금 만든 회원을 찾아 반영)
  await unstable_update({});
  redirect("/");
}

export async function logout() {
  await clearLinkIntent();
  await signOut({ redirectTo: "/" });
}
