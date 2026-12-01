"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn, signOut, socialProviders, unstable_update, type SocialProviderId } from "@/auth";
import { deleteImage, isCloudinaryConfigured, uploadImage, type UploadedImage } from "@/lib/cloudinary";
import { isDbConfigured } from "@/lib/db/mongodb";
import { createEmailUser, createSocialUser, EmailTakenError } from "./users";
import { validateProfile, validateSignup, type ProfileErrors, type SignupErrors, type SignupValues } from "./validation";

export type SignupState = { values?: SignupValues; errors?: SignupErrors; message?: string } | undefined;
export type SocialSignupState = { values?: SignupValues; errors?: ProfileErrors; message?: string } | undefined;
export type LoginState = { email?: string; message?: string } | undefined;

const NO_DB_MESSAGE = "회원 기능을 사용하려면 데이터베이스 연결이 필요합니다. 관리자에게 문의해 주세요.";
const NO_UPLOAD_MESSAGE = "사진 업로드 설정이 되어 있지 않습니다. 관리자에게 문의해 주세요.";
const UPLOAD_FAILED_MESSAGE = "사진을 올리는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";
const SIGNUP_FAILED_MESSAGE = "가입 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.";

/** 증명사진을 올릴 Cloudinary 폴더 (대소문자 구분) */
const PHOTO_FOLDER = "Member";

/** 증명사진 업로드. 실패하면 null */
async function uploadProfilePhoto(photo: File): Promise<UploadedImage | null> {
  try {
    return await uploadImage(photo, PHOTO_FOLDER);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function signup(_prev: SignupState, form: FormData): Promise<SignupState> {
  const { values, profile, photo, password, errors, ok } = validateSignup(form);
  if (!ok) return { values, errors };
  if (!isDbConfigured()) return { values, message: NO_DB_MESSAGE };
  if (!isCloudinaryConfigured()) return { values, message: NO_UPLOAD_MESSAGE };

  const uploaded = await uploadProfilePhoto(photo);
  if (!uploaded) return { values, message: UPLOAD_FAILED_MESSAGE };

  try {
    await createEmailUser({ ...profile, photo: uploaded, password });
  } catch (err) {
    await deleteImage(uploaded.publicId); // 가입이 안 됐으니 올린 사진도 지웁니다.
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
  if (!isCloudinaryConfigured()) return { values, message: NO_UPLOAD_MESSAGE };

  const uploaded = await uploadProfilePhoto(photo);
  if (!uploaded) return { values, message: UPLOAD_FAILED_MESSAGE };

  try {
    const { created } = await createSocialUser({ ...profile, account, photo: uploaded });
    // 이미 가입돼 있던 경우(중복 제출 등)에는 방금 올린 사진을 쓰지 않으므로 지웁니다.
    if (!created) await deleteImage(uploaded.publicId);
  } catch (err) {
    await deleteImage(uploaded.publicId);
    if (err instanceof EmailTakenError) return { values, errors: { email: "이미 가입된 이메일입니다." } };
    console.error(err);
    return { values, message: SIGNUP_FAILED_MESSAGE };
  }

  // 세션을 정식 회원으로 바꿉니다 (jwt 콜백이 DB에서 방금 만든 회원을 찾아 반영)
  await unstable_update({});
  redirect("/");
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
