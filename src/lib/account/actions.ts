"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signIn, signOut, socialProviders, unstable_update, type SocialProviderId } from "@/auth";
import { clearLinkIntent, setLinkIntent } from "@/lib/auth/link-intent";
import { uploadProfilePhoto } from "@/lib/auth/photo";
import { MAX_VEHICLES, normalizePlate, PLATE_RE } from "@/lib/auth/profile";
import { requireUser } from "@/lib/auth/session";
import { deleteUserTokens, getPendingEmail } from "@/lib/auth/tokens";
import {
  checkPassword,
  deleteUser,
  findUserByEmail,
  getUser,
  LastAdminError,
  LastLoginMethodError,
  needsEmailVerification,
  normalizeEmail,
  setPassword,
  unlinkAccount,
  addVehicle,
  removeVehicle,
  updateProfile,
  VehicleDuplicateError,
  VehicleLimitError,
} from "@/lib/auth/users";
import {
  validateNewPassword,
  validateProfile,
  type PasswordErrors,
  type ProfileErrors,
  type SignupValues,
} from "@/lib/auth/validation";
import { sendEmailChange, sendVerificationEmail } from "@/lib/auth/verify-email";
import { deleteImage, isCloudinaryConfigured } from "@/lib/cloudinary";

/* ───────────────────────── 회원 정보 수정 ───────────────────────── */

export type ProfileState =
  | { values?: SignupValues; errors?: ProfileErrors; message?: string; saved?: boolean; emailChange?: { email: string; sent: boolean } }
  | undefined;

export async function updateMyProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const me = await requireUser("/account");
  const { values, profile, photo, errors, ok } = validateProfile(form, { agree: false });
  if (!ok) return { values, errors };

  const doc = await getUser(me.id);
  if (!doc) redirect("/login");
  const newEmail = normalizeEmail(values.email);
  const emailChanged = newEmail !== doc.email;
  if (emailChanged && (await findUserByEmail(newEmail))) {
    return { values, errors: { email: "이미 다른 회원이 사용 중인 이메일입니다." } };
  }

  let uploaded;
  if (photo) {
    if (!isCloudinaryConfigured()) return { values, message: "사진 업로드 설정이 되어 있지 않습니다. 관리자에게 문의해 주세요." };
    uploaded = await uploadProfilePhoto(photo);
    if (!uploaded) return { values, message: "사진을 올리는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." };
  }

  let result;
  try {
    result = await updateProfile(me.id, profile, uploaded ?? undefined);
  } catch (err) {
    if (uploaded) await deleteImage(uploaded.publicId);
    console.error(err);
    return { values, message: "저장 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." };
  }

  if (result.oldPhoto) await deleteImage(result.oldPhoto.publicId); // 바꾸기 전 사진 정리
  // 이메일은 새 주소로 보낸 링크를 눌러야 바뀝니다.
  const emailChange = emailChanged ? { email: newEmail, sent: await sendEmailChange(me.id, newEmail) } : undefined;
  await unstable_update({}); // 헤더의 이름 등 세션 정보 갱신
  return { values, saved: true, emailChange };
}

/* ───────────────────────── 비밀번호 ───────────────────────── */

export type PasswordState =
  | { errors?: PasswordErrors & { currentPassword?: string }; message?: string; saved?: boolean }
  | undefined;

/** 비밀번호 변경 (비밀번호가 없는 소셜 회원은 현재 비밀번호 없이 새로 설정) */
export async function changeMyPassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const me = await requireUser("/account");
  const doc = await getUser(me.id);
  if (!doc) redirect("/login");

  const { password, errors, ok } = validateNewPassword(form);
  if (doc.passwordHash) {
    const current = String(form.get("currentPassword") ?? "");
    if (!current) return { errors: { ...errors, currentPassword: "현재 비밀번호를 입력해 주세요." } };
    if (!(await checkPassword(me.id, current))) {
      return { errors: { ...errors, currentPassword: "현재 비밀번호가 올바르지 않습니다." } };
    }
  } else if (!doc.email) {
    return { message: "비밀번호로 로그인하려면 먼저 이메일을 등록해 주세요." };
  }
  if (!ok) return { errors };

  await setPassword(me.id, password);
  return { saved: true };
}

/* ───────────────────────── 이메일 인증 ───────────────────────── */

export async function resendVerification(): Promise<{ sent: boolean; message: string }> {
  const me = await requireUser("/account");
  const pendingEmail = await getPendingEmail(me.id);
  if (pendingEmail) {
    const sent = await sendEmailChange(me.id, pendingEmail);
    if (!sent) revalidatePath("/account");
    return sent
      ? { sent, message: `${pendingEmail} 로 인증 메일을 보냈습니다. 메일함을 확인해 주세요.` }
      : { sent, message: "메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  const doc = await getUser(me.id);
  if (!doc?.email) return { sent: false, message: "등록된 이메일이 없습니다." };
  if (!needsEmailVerification(doc)) return { sent: false, message: "이메일 인증이 필요하지 않습니다." };
  const sent = await sendVerificationEmail(me.id, doc.email);
  return sent
    ? { sent, message: `${doc.email} 로 인증 메일을 보냈습니다. 메일함을 확인해 주세요.` }
    : { sent, message: "메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요." };
}

/** 인증하지 않은 이메일 변경을 취소합니다. (보낸 링크도 쓸 수 없게 됩니다) */
export async function cancelEmailChange() {
  const me = await requireUser("/account");
  await deleteUserTokens(me.id, "change");
  revalidatePath("/account");
}

/* ───────────────────────── 소셜 계정 연결 ───────────────────────── */

export async function linkSocial(provider: SocialProviderId) {
  const me = await requireUser("/account");
  if (!socialProviders.some((p) => p.id === provider && p.enabled)) throw new Error("지원하지 않는 로그인 방식입니다.");
  await setLinkIntent(me.id, provider);
  await signIn(provider, { redirectTo: `/account?linked=${provider}` });
}

export async function unlinkSocial(_prev: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  const me = await requireUser("/account");
  const provider = String(form.get("provider") ?? "");
  try {
    await unlinkAccount(me.id, provider);
  } catch (err) {
    if (err instanceof LastLoginMethodError) {
      return { error: "로그인할 방법이 하나도 남지 않아 해제할 수 없습니다. 먼저 비밀번호를 설정하거나 다른 계정을 연결해 주세요." };
    }
    throw err;
  }
  redirect("/account?unlinked=1");
}

/* ───────────────────────── 회원 탈퇴 ───────────────────────── */

export type DeleteAccountState = { error?: string } | undefined;

export async function deleteMyAccount(_prev: DeleteAccountState, form: FormData): Promise<DeleteAccountState> {
  const me = await requireUser("/account");
  const doc = await getUser(me.id);
  if (!doc) redirect("/");

  // 본인 확인: 비밀번호가 있으면 비밀번호, 없으면(소셜 전용) 확인 문구
  if (doc.passwordHash) {
    if (!(await checkPassword(me.id, String(form.get("password") ?? "")))) {
      return { error: "비밀번호가 올바르지 않습니다." };
    }
  } else if (String(form.get("confirmText") ?? "").trim() !== "탈퇴합니다") {
    return { error: "확인 문구를 정확히 입력해 주세요." };
  }

  try {
    await deleteUser(me.id);
  } catch (err) {
    if (err instanceof LastAdminError) {
      return { error: "마지막 관리자는 탈퇴할 수 없습니다. 다른 회원을 관리자로 지정한 뒤 탈퇴해 주세요." };
    }
    throw err;
  }
  await deleteUserTokens(me.id);
  if (doc.photo) await deleteImage(doc.photo.publicId);
  await clearLinkIntent();
  await signOut({ redirectTo: "/withdrawn" });
}

/* ───────────────────────── 내 차량 ───────────────────────── */

export type VehicleState =
  | { values?: { plate: string; model: string; color: string }; errors?: Partial<Record<"plate" | "model" | "color", string>>; message?: string; added?: boolean }
  | undefined;

export async function addMyVehicle(_prev: VehicleState, form: FormData): Promise<VehicleState> {
  const me = await requireUser("/account");
  const values = {
    plate: String(form.get("plate") ?? "").trim(),
    model: String(form.get("model") ?? "").trim(),
    color: String(form.get("color") ?? "").trim(),
  };
  const plate = normalizePlate(values.plate);
  const errors: NonNullable<VehicleState>["errors"] = {};
  if (!PLATE_RE.test(plate)) errors.plate = "차량 번호를 확인해 주세요. 예: 12가3456, 123가4567";
  if (values.model.length > 30) errors.model = "30자 이내로 입력해 주세요.";
  if (values.color.length > 20) errors.color = "20자 이내로 입력해 주세요.";
  if (Object.keys(errors).length > 0) return { values, errors };

  try {
    await addVehicle(me.id, { plate, ...(values.model && { model: values.model }), ...(values.color && { color: values.color }) }, MAX_VEHICLES);
  } catch (err) {
    if (err instanceof VehicleDuplicateError) return { values, errors: { plate: "이미 등록된 차량이거나, 등록할 수 있는 대수를 넘었습니다." } };
    if (err instanceof VehicleLimitError) return { values, message: `차량은 최대 ${MAX_VEHICLES}대까지 등록할 수 있습니다.` };
    throw err;
  }
  revalidatePath("/account");
  return { added: true };
}

export async function removeMyVehicle(plate: string) {
  const me = await requireUser("/account");
  await removeVehicle(me.id, normalizePlate(plate));
  revalidatePath("/account");
}
