/** 회원가입 입력값 검증 (서버에서 실행) */

export type SignupValues = { name: string; email: string; phone: string };
export type SignupErrors = Partial<Record<keyof SignupValues | "password" | "passwordConfirm" | "agree", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^01[016789]-?\d{3,4}-?\d{4}$/;

export function validateSignup(form: FormData) {
  const values: SignupValues = {
    name: String(form.get("name") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    phone: String(form.get("phone") ?? "").trim(),
  };
  const password = String(form.get("password") ?? "");
  const passwordConfirm = String(form.get("passwordConfirm") ?? "");
  const agree = form.get("agree") === "on";

  const errors: SignupErrors = {};
  if (!values.name) errors.name = "이름을 입력해 주세요.";
  else if (values.name.length > 30) errors.name = "이름은 30자 이내로 입력해 주세요.";

  if (!EMAIL_RE.test(values.email)) errors.email = "올바른 이메일 주소를 입력해 주세요.";

  if (values.phone && !PHONE_RE.test(values.phone)) errors.phone = "휴대폰 번호 형식이 올바르지 않습니다. 예: 010-1234-5678";

  if (password.length < 8) errors.password = "비밀번호는 8자 이상이어야 합니다.";
  else if (password.length > 72) errors.password = "비밀번호는 72자 이하로 입력해 주세요.";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "영문과 숫자를 함께 사용해 주세요.";

  if (password !== passwordConfirm) errors.passwordConfirm = "비밀번호가 일치하지 않습니다.";
  if (!agree) errors.agree = "개인정보 수집·이용에 동의해 주세요.";

  return { values, password, errors, ok: Object.keys(errors).length === 0 };
}
