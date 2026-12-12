/** 회원가입 입력값 검증 (서버에서 실행) */

import { GENDERS, MOKJANGS, PHOTO_MAX_BYTES, PHOTO_TYPES, POSITIONS, type Gender, type Mokjang, type Position } from "./profile";

/** 폼에 다시 채워 줄 수 있는 값 (사진·비밀번호 제외) */
export type SignupValues = {
  name: string;
  email: string;
  phone: string;
  birthDate: string; // YYYY-MM-DD
  gender: string;
  position: string;
  mokjang: string; // 소속 목장
  zonecode: string; // 우편번호 (5자리)
  address: string; // 우편번호 검색으로 고른 기본 주소
  addressDetail: string; // 동·호수 등 세부 주소
};
export type ProfileErrors = Partial<Record<keyof SignupValues | "photo" | "agree", string>>;
export type SignupErrors = ProfileErrors & Partial<Record<"password" | "passwordConfirm", string>>;

/** 검증을 통과한 회원 정보 */
export type ProfileInput = Omit<SignupValues, "gender" | "position" | "mokjang"> & { gender: Gender; position: Position; mokjang: Mokjang };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^01[016789]-?\d{3,4}-?\d{4}$/;
const ZONECODE_RE = /^\d{5}$/;

/** 01012345678 / 010-1234-5678 → 010-1234-5678 */
function formatPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}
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

/**
 * 회원 정보 (이메일 가입·소셜 가입·내 정보 수정 공통)
 * - photo: "required" 면 사진 필수, "optional" 이면 새로 고른 경우에만 검사 (내 정보 수정)
 * - agree: 개인정보 동의 체크 필요 여부 (가입할 때만)
 */
export function validateProfile(
  form: FormData,
  { photo: photoMode = "required", agree: needAgree = true }: { photo?: "required" | "optional"; agree?: boolean } = {},
) {
  const values: SignupValues = {
    name: String(form.get("name") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    phone: String(form.get("phone") ?? "").trim(),
    birthDate: String(form.get("birthDate") ?? "").trim(),
    gender: String(form.get("gender") ?? ""),
    position: String(form.get("position") ?? ""),
    mokjang: String(form.get("mokjang") ?? ""),
    zonecode: String(form.get("zonecode") ?? "").trim(),
    address: String(form.get("address") ?? "").trim(),
    addressDetail: String(form.get("addressDetail") ?? "").trim(),
  };
  const photo = form.get("photo");
  const agree = form.get("agree") === "on";

  const errors: ProfileErrors = {};
  if (!values.name) errors.name = "이름을 입력해 주세요.";
  else if (values.name.length > 30) errors.name = "이름은 30자 이내로 입력해 주세요.";

  if (!EMAIL_RE.test(values.email)) errors.email = "올바른 이메일 주소를 입력해 주세요.";

  if (!values.phone) errors.phone = "휴대폰 번호를 입력해 주세요.";
  else if (!PHONE_RE.test(values.phone)) errors.phone = "휴대폰 번호 형식이 올바르지 않습니다. 예: 010-1234-5678";
  else values.phone = formatPhone(values.phone);

  if (!ZONECODE_RE.test(values.zonecode) || !values.address || values.address.length > 200) {
    errors.address = "우편번호 검색으로 주소를 선택해 주세요.";
  }
  if (values.addressDetail.length > 100) errors.addressDetail = "세부 주소는 100자 이내로 입력해 주세요.";

  const birth = birthDateError(values.birthDate);
  if (birth) errors.birthDate = birth;

  if (!GENDERS.some((g) => g.value === values.gender)) errors.gender = "성별을 선택해 주세요.";
  if (!(POSITIONS as readonly string[]).includes(values.position)) errors.position = "직분을 선택해 주세요.";
  if (!(MOKJANGS as readonly string[]).includes(values.mokjang)) errors.mokjang = "소속 목장을 선택해 주세요.";

  const hasPhoto = photo instanceof File && photo.size > 0;
  const photoErr = photoMode === "required" || hasPhoto ? photoError(photo) : undefined;
  if (photoErr) errors.photo = photoErr;

  if (needAgree && !agree) errors.agree = "개인정보 수집·이용에 동의해 주세요.";

  return {
    values,
    profile: values as ProfileInput, // ok 일 때만 사용
    photo: hasPhoto ? (photo as File) : undefined, // 사진을 고르지 않았으면 undefined
    errors,
    ok: Object.keys(errors).length === 0,
  };
}

export type PasswordErrors = Partial<Record<"password" | "passwordConfirm", string>>;

/** 새 비밀번호 + 확인 (가입·변경·재설정 공통) */
export function validateNewPassword(form: FormData) {
  const password = String(form.get("password") ?? "");
  const passwordConfirm = String(form.get("passwordConfirm") ?? "");
  const errors: PasswordErrors = {};
  if (password.length < 8) errors.password = "비밀번호는 8자 이상이어야 합니다.";
  else if (password.length > 72) errors.password = "비밀번호는 72자 이하로 입력해 주세요.";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "영문과 숫자를 함께 사용해 주세요.";
  if (password !== passwordConfirm) errors.passwordConfirm = "비밀번호가 일치하지 않습니다.";
  return { password, errors, ok: Object.keys(errors).length === 0 };
}

/** 이메일 회원가입: 공통 정보 + 비밀번호 */
export function validateSignup(form: FormData) {
  const { errors: profileErrors, photo, ...rest } = validateProfile(form);
  const { password, errors: passwordErrors } = validateNewPassword(form);
  const errors: SignupErrors = { ...profileErrors, ...passwordErrors };
  return { ...rest, photo: photo as File, password, errors, ok: Object.keys(errors).length === 0 };
}
