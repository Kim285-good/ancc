/** 회원가입 입력값 검증 (서버에서 실행) */

import { GENDERS, PHOTO_MAX_BYTES, PHOTO_TYPES, POSITIONS, type Gender, type Position } from "./profile";

/** 폼에 다시 채워 줄 수 있는 값 (사진·비밀번호 제외) */
export type SignupValues = {
  name: string;
  email: string;
  phone: string;
  birthDate: string; // YYYY-MM-DD
  gender: string;
  position: string;
};
export type ProfileErrors = Partial<Record<keyof SignupValues | "photo" | "agree", string>>;
export type SignupErrors = ProfileErrors & Partial<Record<"password" | "passwordConfirm", string>>;

/** 검증을 통과한 회원 정보 */
export type ProfileInput = Omit<SignupValues, "gender" | "position"> & { gender: Gender; position: Position };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^01[016789]-?\d{3,4}-?\d{4}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function birthDateError(value: string) {
  if (!value) return "생년월일을 입력해 주세요.";
  const date = new Date(`${value}T00:00:00Z`);
  // 형식이 맞아도 2월 30일처럼 없는 날짜는 걸러냅니다.
  if (!DATE_RE.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return "올바른 날짜를 입력해 주세요.";
  }
  if (value < "1900-01-01" || date.getTime() > Date.now()) return "올바른 생년월일을 입력해 주세요.";
}

function photoError(photo: FormDataEntryValue | null) {
  if (!(photo instanceof File) || photo.size === 0) return "증명사진을 올려 주세요.";
  if (!PHOTO_TYPES.includes(photo.type)) return "JPG, PNG, WEBP 형식의 사진만 올릴 수 있습니다.";
  if (photo.size > PHOTO_MAX_BYTES) return `사진은 ${PHOTO_MAX_BYTES / 1024 / 1024}MB 이하로 올려 주세요.`;
}

/** 이메일 가입과 소셜 가입에 공통으로 필요한 정보 */
export function validateProfile(form: FormData) {
  const values: SignupValues = {
    name: String(form.get("name") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    phone: String(form.get("phone") ?? "").trim(),
    birthDate: String(form.get("birthDate") ?? "").trim(),
    gender: String(form.get("gender") ?? ""),
    position: String(form.get("position") ?? ""),
  };
  const photo = form.get("photo");
  const agree = form.get("agree") === "on";

  const errors: ProfileErrors = {};
  if (!values.name) errors.name = "이름을 입력해 주세요.";
  else if (values.name.length > 30) errors.name = "이름은 30자 이내로 입력해 주세요.";

  if (!EMAIL_RE.test(values.email)) errors.email = "올바른 이메일 주소를 입력해 주세요.";

  if (values.phone && !PHONE_RE.test(values.phone)) errors.phone = "휴대폰 번호 형식이 올바르지 않습니다. 예: 010-1234-5678";

  const birth = birthDateError(values.birthDate);
  if (birth) errors.birthDate = birth;

  if (!GENDERS.some((g) => g.value === values.gender)) errors.gender = "성별을 선택해 주세요.";
  if (!(POSITIONS as readonly string[]).includes(values.position)) errors.position = "직분을 선택해 주세요.";

  const photoErr = photoError(photo);
  if (photoErr) errors.photo = photoErr;

  if (!agree) errors.agree = "개인정보 수집·이용에 동의해 주세요.";

  return {
    values,
    profile: values as ProfileInput, // ok 일 때만 사용
    photo: photo as File, // ok 일 때만 사용
    errors,
    ok: Object.keys(errors).length === 0,
  };
}

/** 이메일 회원가입: 공통 정보 + 비밀번호 */
export function validateSignup(form: FormData) {
  const { errors: profileErrors, ...rest } = validateProfile(form);
  const password = String(form.get("password") ?? "");
  const passwordConfirm = String(form.get("passwordConfirm") ?? "");

  const errors: SignupErrors = { ...profileErrors };
  if (password.length < 8) errors.password = "비밀번호는 8자 이상이어야 합니다.";
  else if (password.length > 72) errors.password = "비밀번호는 72자 이하로 입력해 주세요.";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "영문과 숫자를 함께 사용해 주세요.";

  if (password !== passwordConfirm) errors.passwordConfirm = "비밀번호가 일치하지 않습니다.";

  return { ...rest, password, errors, ok: Object.keys(errors).length === 0 };
}
