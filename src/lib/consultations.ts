import "server-only";
import { getDb, isDbConfigured } from "@/lib/db/mongodb";

/**
 * 부설기관 상담 예약 (collection: consultations — 관리자 페이지 ancc_admin 과 같은 컬렉션)
 * 홈페이지는 신청만 저장하고, 확인·연락·완료 처리는 관리자 페이지에서 합니다.
 */
export type ConsultationStatus = "new" | "contacted" | "done" | "canceled";

export type ConsultationDoc = {
  affiliate: string; // 예: "kingskids"
  parentName: string;
  phone: string; // 010-1234-5678
  childName?: string;
  childBirthDate?: string; // YYYY-MM-DD
  program: string; // 희망 과정
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string; // 희망 시간대
  message?: string;
  status: ConsultationStatus;
  adminMemo?: string;
  privacyAgreedAt: Date;
  createdAt: Date;
  updatedAt?: Date;
};

export type ConsultationInput = Omit<ConsultationDoc, "status" | "adminMemo" | "privacyAgreedAt" | "createdAt" | "updatedAt">;

let indexesReady: Promise<unknown> | undefined;

/**
 * 컬렉션은 첫 신청이 저장될 때 자동으로 만들어집니다. (MongoDB 는 테이블을 미리 만들 필요가 없음)
 * 인덱스는 처음 한 번만 만들고, 이미 있으면 그대로 둡니다.
 */
async function consultations() {
  const col = (await getDb()).collection<ConsultationDoc>("consultations");
  indexesReady ??= Promise.all([
    col.createIndex({ createdAt: -1 }), // 관리자 목록 (최근 신청 순)
    col.createIndex({ status: 1, createdAt: -1 }), // 관리자 상태별 탭
    col.createIndex({ phone: 1, createdAt: -1 }), // 같은 연락처 중복 신청 확인
  ]).catch((err) => {
    indexesReady = undefined;
    throw err;
  });
  await indexesReady;
  return col;
}

export class DuplicateConsultationError extends Error {}

/** 상담 예약 저장. 같은 연락처로 10분 안에 다시 신청하면 중복으로 막습니다. */
export async function createConsultation(input: ConsultationInput) {
  if (!isDbConfigured()) throw new Error("MONGODB_URI 가 없어 상담 예약을 저장할 수 없습니다.");
  const col = await consultations();
  const recent = await col.findOne({ phone: input.phone, createdAt: { $gte: new Date(Date.now() - 10 * 60 * 1000) } });
  if (recent) throw new DuplicateConsultationError();
  const now = new Date();
  const { insertedId } = await col.insertOne({ ...input, status: "new", privacyAgreedAt: now, createdAt: now });
  return insertedId.toHexString();
}
