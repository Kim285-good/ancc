import "server-only";
import { ObjectId, type WithId } from "mongodb";
import type { UploadedImage } from "@/lib/cloudinary";
import { getDb } from "@/lib/db/mongodb";
import { hashPassword, verifyPassword } from "./password";
import type { Gender, Mokjang, Position } from "./profile";
import type { ProfileInput } from "./validation";

/**
 * 회원 (collection: users)
 * - 이메일 가입 회원: passwordHash 가 있음
 * - 소셜 로그인 회원: accounts 에 { provider, providerAccountId } 가 있음
 * - 한 회원이 비밀번호와 여러 소셜 계정을 함께 가질 수 있습니다 (내 정보 > 계정 연결)
 */
export type UserRole = "member" | "admin";

export type UserDoc = {
  name: string;
  email?: string; // 소문자로 저장
  emailVerifiedAt?: Date; // 이메일 인증 시각
  phone?: string; // 010-1234-5678
  address?: { zonecode: string; address: string; detail?: string };
  birthDate?: string; // YYYY-MM-DD
  gender?: Gender;
  position?: Position; // 직분
  mokjang?: Mokjang; // 소속 목장 (가입·정보 수정 시 필수. 이 필드가 생기기 전 가입한 회원은 비어 있을 수 있음)
  photo?: UploadedImage; // 증명사진 (선택, Cloudinary, 비공개)
  vehicles?: Vehicle[]; // 등록 차량 (교회 주차 관리용, 최대 MAX_VEHICLES 대)
  passwordHash?: string;
  role: UserRole;
  accounts: SocialAccount[];
  privacyAgreedAt?: Date; // 개인정보 수집·이용 동의 시각
  createdAt: Date;
  updatedAt?: Date;
  lastLoginAt?: Date;
};

export type SocialAccount = { provider: string; providerAccountId: string };

/** 등록 차량. plate 는 공백 없이 저장합니다. (예: 12가3456) */
export type Vehicle = { plate: string; model?: string; color?: string; createdAt: Date };

/** 세션(JWT)에 담는 정보. 비밀번호 해시 등은 넣지 않습니다. */
export type SessionUser = { id: string; name: string; email?: string; role: UserRole; needsEmailVerification: boolean };

let indexesReady: Promise<unknown> | undefined;

async function users() {
  const col = (await getDb()).collection<UserDoc>("users");
  indexesReady ??= Promise.all([
    col.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: "string" } } }),
    col.createIndex({ "accounts.provider": 1, "accounts.providerAccountId": 1 }),
    col.createIndex({ mokjang: 1 }), // 관리자 페이지의 목장별 조회
    col.createIndex({ "vehicles.plate": 1 }), // 관리자 페이지의 차량 번호 검색
  ]).catch((err) => {
    indexesReady = undefined;
    throw err;
  });
  await indexesReady;
  return col;
}

/**
 * 이메일 인증이 필요한 회원인지. 카카오 계정이 연결된 회원은 인증을 요구하지 않습니다.
 * (입력한 이메일이 확인된 것은 아니므로 emailVerifiedAt 은 채우지 않습니다. 카카오 연결을 해제하면 다시 인증이 필요합니다.)
 */
export const needsEmailVerification = (doc: Pick<UserDoc, "email" | "emailVerifiedAt" | "accounts">) =>
  Boolean(doc.email) && !doc.emailVerifiedAt && !doc.accounts.some((a) => a.provider === "kakao");

export const toSessionUser = (doc: WithId<UserDoc>): SessionUser => ({
  id: doc._id.toHexString(),
  name: doc.name,
  ...(doc.email && { email: doc.email }),
  role: doc.role,
  needsEmailVerification: needsEmailVerification(doc),
});

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
const isDuplicateKey = (err: unknown) =>
  typeof err === "object" && err !== null && "code" in err && err.code === 11000;
const toObjectId = (id: string) => (ObjectId.isValid(id) && id.length === 24 ? new ObjectId(id) : null);

export class EmailTakenError extends Error {}
export class AccountInUseError extends Error {}
export class LastLoginMethodError extends Error {}
export class LastAdminError extends Error {}

/** 가입·수정 폼에서 받은 회원 정보 → DB 필드 */
const profileFields = (input: ProfileInput) => ({
  name: input.name,
  email: normalizeEmail(input.email),
  phone: input.phone,
  address: {
    zonecode: input.zonecode,
    address: input.address,
    ...(input.addressDetail && { detail: input.addressDetail }),
  },
  birthDate: input.birthDate,
  gender: input.gender,
  position: input.position,
  mokjang: input.mokjang,
});

/* ───────────────────────── 조회 ───────────────────────── */

export async function getUser(id: string): Promise<WithId<UserDoc> | null> {
  const _id = toObjectId(id);
  return _id ? (await users()).findOne({ _id }) : null;
}

export async function findUserByEmail(email: string) {
  return (await users()).findOne({ email: normalizeEmail(email) });
}

/* ───────────────────────── 가입 ───────────────────────── */

/** 이메일 회원가입. 새 회원 id 를 돌려줍니다. */
export async function createEmailUser(input: ProfileInput & { photo?: UploadedImage; password: string }) {
  const col = await users();
  const now = new Date();
  try {
    const { insertedId } = await col.insertOne({
      ...profileFields(input),
      ...(input.photo && { photo: input.photo }),
      passwordHash: await hashPassword(input.password),
      role: "member",
      accounts: [],
      privacyAgreedAt: now,
      createdAt: now,
    });
    return insertedId.toHexString();
  } catch (err) {
    if (isDuplicateKey(err)) throw new EmailTakenError();
    throw err;
  }
}

/** 소셜 회원가입: 추가 정보 입력 화면에서 필수 정보를 받은 뒤 호출합니다. */
export async function createSocialUser(
  input: ProfileInput & { account: SocialAccount; photo?: UploadedImage },
): Promise<{ user: SessionUser; created: boolean }> {
  const col = await users();
  const account = { provider: input.account.provider, providerAccountId: input.account.providerAccountId };

  // 두 번 제출된 경우 등 이미 가입되어 있으면 그대로 사용
  const existing = await findSocialUser(account);
  if (existing) return { user: existing, created: false };

  const now = new Date();
  const doc: UserDoc = {
    ...profileFields(input),
    ...(input.photo && { photo: input.photo }),
    role: "member",
    accounts: [account],
    privacyAgreedAt: now,
    createdAt: now,
    lastLoginAt: now,
  };
  try {
    const { insertedId } = await col.insertOne(doc);
    return { user: toSessionUser({ ...doc, _id: insertedId }), created: true };
  } catch (err) {
    if (isDuplicateKey(err)) throw new EmailTakenError();
    throw err;
  }
}

/* ───────────────────────── 로그인 ───────────────────────── */

/** 이메일 로그인: 맞으면 사용자, 틀리면 null */
export async function verifyEmailUser(email: string, password: string): Promise<SessionUser | null> {
  const col = await users();
  const doc = await col.findOne({ email: normalizeEmail(email) });
  // 사용자가 없을 때도 같은 시간이 걸리도록 더미 검증을 수행 (이메일 존재 여부 노출 방지)
  const ok = await verifyPassword(password, doc?.passwordHash ?? DUMMY_HASH);
  if (!doc?.passwordHash || !ok) return null;

  await col.updateOne({ _id: doc._id }, { $set: { lastLoginAt: new Date() } });
  return toSessionUser(doc);
}

const DUMMY_HASH = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$" + "A".repeat(86) + "==";

export type SocialSignInResult =
  | { ok: true; user: SessionUser }
  | { ok: true; user: null } // 처음 온 소셜 계정: 추가 정보를 받은 뒤 createSocialUser 로 가입
  | { ok: false; reason: "EmailInUse" };

/**
 * 소셜 로그인: 이미 연결된 계정이면 그 회원을 돌려줍니다.
 * 처음 온 계정이면 아직 회원을 만들지 않고 user: null 을 돌려줍니다.
 *
 * 같은 이메일의 회원이 이미 있으면 자동으로 합치지 않습니다.
 * (다른 사람이 같은 이메일로 소셜 계정을 만들어 기존 계정에 들어오는 것을 막기 위함)
 * 대신 기존 회원이 로그인한 뒤 내 정보에서 직접 연결할 수 있습니다.
 */
export async function signInSocialUser(input: SocialAccount & { email?: string | null }): Promise<SocialSignInResult> {
  const col = await users();
  const account = { provider: input.provider, providerAccountId: input.providerAccountId };

  const existing = await col.findOneAndUpdate(
    { accounts: { $elemMatch: account } },
    { $set: { lastLoginAt: new Date() } },
    { returnDocument: "after" },
  );
  if (existing) return { ok: true, user: toSessionUser(existing) };

  const email = input.email ? normalizeEmail(input.email) : undefined;
  if (email && (await col.findOne({ email }, { projection: { _id: 1 } }))) {
    return { ok: false, reason: "EmailInUse" };
  }
  return { ok: true, user: null };
}

/** 소셜 계정에 연결된 회원 (없으면 null) */
export async function findSocialUser(account: SocialAccount): Promise<SessionUser | null> {
  const col = await users();
  const doc = await col.findOne({
    accounts: { $elemMatch: { provider: account.provider, providerAccountId: account.providerAccountId } },
  });
  return doc ? toSessionUser(doc) : null;
}

/* ───────────────────────── 내 정보 ───────────────────────── */

/**
 * 회원 정보 수정. photo 를 주면 사진도 바꿉니다.
 * 이메일은 여기서 바꾸지 않습니다. 새 주소를 인증하면 changeEmail 이 바꿉니다.
 */
export async function updateProfile(id: string, input: ProfileInput, photo?: UploadedImage) {
  const col = await users();
  const _id = toObjectId(id);
  const fields: Partial<ReturnType<typeof profileFields>> = profileFields(input);
  delete fields.email;
  const before =
    _id && (await col.findOneAndUpdate({ _id }, { $set: { ...fields, ...(photo && { photo }), updatedAt: new Date() } }));
  if (!before) throw new Error("회원을 찾을 수 없습니다.");
  return { oldPhoto: photo ? before.photo : undefined };
}

/** 인증을 마친 새 이메일로 바꿉니다. */
export async function changeEmail(id: string, email: string) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const now = new Date();
  try {
    const r = await (await users()).updateOne(
      { _id },
      { $set: { email: normalizeEmail(email), emailVerifiedAt: now, updatedAt: now } },
    );
    return r.matchedCount === 1;
  } catch (err) {
    if (isDuplicateKey(err)) throw new EmailTakenError();
    throw err;
  }
}

/** 비밀번호 변경·설정 (현재 비밀번호 확인은 호출하는 쪽에서) */
export async function setPassword(id: string, password: string) {
  const _id = toObjectId(id);
  if (!_id) return;
  await (await users()).updateOne({ _id }, { $set: { passwordHash: await hashPassword(password), updatedAt: new Date() } });
}

export async function checkPassword(id: string, password: string) {
  const doc = await getUser(id);
  return Boolean(doc?.passwordHash && (await verifyPassword(password, doc.passwordHash)));
}

/** 이메일 인증 완료 (그 사이 이메일이 바뀌었으면 무시) */
export async function markEmailVerified(id: string, email: string) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const r = await (await users()).updateOne({ _id, email }, { $set: { emailVerifiedAt: new Date() } });
  return r.matchedCount === 1;
}

/** 소셜 계정 연결 */
export async function linkAccount(id: string, account: SocialAccount) {
  const col = await users();
  const _id = toObjectId(id);
  if (!_id) throw new Error("회원을 찾을 수 없습니다.");
  const owner = await col.findOne({ accounts: { $elemMatch: account } }, { projection: { _id: 1 } });
  if (owner && !owner._id.equals(_id)) throw new AccountInUseError();
  // 같은 제공자 계정은 하나만 (다른 카카오 계정으로 바꾸려면 해제 후 다시 연결)
  await col.updateOne({ _id }, { $pull: { accounts: { provider: account.provider } } });
  await col.updateOne({ _id }, { $push: { accounts: account }, $set: { updatedAt: new Date() } });
}

/** 소셜 계정 연결 해제. 로그인할 방법이 하나도 남지 않으면 거부합니다. */
export async function unlinkAccount(id: string, provider: string) {
  const col = await users();
  const doc = await getUser(id);
  if (!doc) throw new Error("회원을 찾을 수 없습니다.");
  const remaining = doc.accounts.filter((a) => a.provider !== provider);
  if (!doc.passwordHash && remaining.length === 0) throw new LastLoginMethodError();
  await col.updateOne({ _id: doc._id }, { $set: { accounts: remaining, updatedAt: new Date() } });
}

/** 회원 삭제 (탈퇴·관리자 삭제). 지운 회원 문서를 돌려줍니다 (사진 정리용). */
export async function deleteUser(id: string) {
  const col = await users();
  const doc = await getUser(id);
  if (!doc) return null;
  if (doc.role === "admin" && (await col.countDocuments({ role: "admin" })) <= 1) throw new LastAdminError();
  await col.deleteOne({ _id: doc._id });
  return doc;
}

/* ───────────────────────── 차량 ───────────────────────── */

export class VehicleLimitError extends Error {}
export class VehicleDuplicateError extends Error {}

/** 내 차량 추가. 같은 번호는 한 번만, 최대 MAX_VEHICLES 대까지. */
export async function addVehicle(id: string, vehicle: Omit<Vehicle, "createdAt">, max: number) {
  const _id = toObjectId(id);
  if (!_id) throw new Error("회원을 찾을 수 없습니다.");
  const col = await users();
  const doc = await col.findOne({ _id }, { projection: { vehicles: 1 } });
  if (!doc) throw new Error("회원을 찾을 수 없습니다.");
  const list = doc.vehicles ?? [];
  if (list.some((v) => v.plate === vehicle.plate)) throw new VehicleDuplicateError();
  if (list.length >= max) throw new VehicleLimitError();
  // 동시에 두 번 눌러도 중복·초과되지 않도록 조건부로 추가합니다.
  const r = await col.updateOne(
    { _id, "vehicles.plate": { $ne: vehicle.plate }, [`vehicles.${max - 1}`]: { $exists: false } },
    { $push: { vehicles: { ...vehicle, createdAt: new Date() } }, $set: { updatedAt: new Date() } },
  );
  if (r.modifiedCount === 0) throw new VehicleDuplicateError();
}

export async function removeVehicle(id: string, plate: string) {
  const _id = toObjectId(id);
  if (!_id) return;
  await (await users()).updateOne({ _id }, { $pull: { vehicles: { plate } }, $set: { updatedAt: new Date() } });
}
