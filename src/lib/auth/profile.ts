/** 회원 정보 선택지 (클라이언트·서버 공통) */

/** 직분 목록 — 임시 값입니다. 교회 상황에 맞게 수정하세요. */
export const POSITIONS = ["성도", "서리집사", "안수집사", "권사", "장로", "전도사", "목사"] as const;
export type Position = (typeof POSITIONS)[number];

export const GENDERS = [
  { value: "male", label: "남" },
  { value: "female", label: "여" },
] as const;
export type Gender = (typeof GENDERS)[number]["value"];

/** 증명사진 */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5MB (next.config 의 serverActions.bodySizeLimit 과 맞춰 주세요)
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
