/** 회원 정보 선택지 (클라이언트·서버 공통) */

/** 직분 목록 — 임시 값입니다. 교회 상황에 맞게 수정하세요. */
export const POSITIONS = ["성도", "서리집사", "안수집사", "권사", "장로", "전도사", "목사"] as const;
export type Position = (typeof POSITIONS)[number];

/**
 * 목장 목록 — 모든 회원은 이 중 한 목장에 소속됩니다.
 * 출처: 2026.12.6 주보 '목장 모임 보고'. 목장이 바뀌면 여기와
 * ancc_admin/src/lib/members-shared.ts 의 MOKJANGS 를 함께 고치세요.
 */
export const MOKJANGS = ["태국", "일본", "중동", "남미", "아프리카", "필리핀", "E.U."] as const;
export type Mokjang = (typeof MOKJANGS)[number];

export const GENDERS = [
  { value: "male", label: "남" },
  { value: "female", label: "여" },
] as const;
export type Gender = (typeof GENDERS)[number]["value"];

/** 증명사진 */
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** 사용자가 고르는 원본 사진 최대 크기 (브라우저에서 잘라 작게 만든 뒤 올립니다) */
export const PHOTO_SOURCE_MAX_BYTES = 20 * 1024 * 1024; // 20MB
/** 서버가 받는 잘린 사진 최대 크기 (next.config 의 serverActions.bodySizeLimit 보다 작아야 합니다) */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5MB
/** 증명사진 비율 3:4 (3×4cm) · 저장 크기 */
export const PHOTO_ASPECT = 3 / 4;
export const PHOTO_OUTPUT = { width: 600, height: 800 };
