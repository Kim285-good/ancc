import "server-only";
import type { ObjectId, WithId } from "mongodb";
import { getDb } from "@/lib/db/mongodb";
import type { UploadedImage } from "@/lib/cloudinary";
import { hashPassword, verifyPassword } from "./password";
import type { Gender, Position } from "./profile";
import type { ProfileInput } from "./validation";

/**
 * 회원 (collection: users)
 * - 이메일 가입 회원: passwordHash 가 있음
 * - 소셜 로그인 회원: accounts 에 { provider, providerAccountId } 가 있음 (이메일이 없을 수도 있음)
 */
export type UserRole = "member" | "admin";

export type UserDoc = {
  name: string;
  email?: string; // 소문자로 저장
  phone?: string; // 010-1234-5678
  address?: { zonecode: string; address: string; detail?: string };
  birthDate?: string; // YYYY-MM-DD
  gender?: Gender;
  position?: Position; // 직분
  photo?: UploadedImage; // 증명사진 (Cloudinary)
  passwordHash?: string;
  role: UserRole;
  accounts: { provider: string; providerAccountId: string }[];
  privacyAgreedAt?: Date; // 개인정보 수집·이용 동의 시각
  createdAt: Date;
  lastLoginAt?: Date;
};

/** 세션(JWT)에 담는 정보. 비밀번호 해시 등은 넣지 않습니다. */
export type SessionUser = { id: string; name: string; email?: string; role: UserRole };

let indexesReady: Promise<unknown> | undefined;

async function users() {
  const col = (await getDb()).collection<UserDoc>("users");
  indexesReady ??= Promise.all([
    col.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: "string" } } }),
    col.createIndex({ "accounts.provider": 1, "accounts.providerAccountId": 1 }),
  ]).catch((err) => {
    indexesReady = undefined;
    throw err;
  });
  await indexesReady;
  return col;
}

const toSessionUser = (doc: WithId<UserDoc>): SessionUser => ({
  id: (doc._id as ObjectId).toHexString(),
  name: doc.name,
  ...(doc.email && { email: doc.email }),
  role: doc.role,
});

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export class EmailTakenError extends Error {}

/** 가입 폼에서 받은 회원 정보 → DB 필드 */
const profileFields = (input: ProfileInput, photo: UploadedImage) => ({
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
  photo,
});

/** 이메일 회원가입 */
export async function createEmailUser(input: ProfileInput & { photo: UploadedImage; password: string }) {
  const col = await users();
  const now = new Date();
  try {
    await col.insertOne({
      ...profileFields(input, input.photo),
      passwordHash: await hashPassword(input.password),
      role: "member",
      accounts: [],
      privacyAgreedAt: now,
      createdAt: now,
    });
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === 11000) throw new EmailTakenError();
    throw err;
  }
}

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

export type SocialAccount = { provider: string; providerAccountId: string };

export type SocialSignInResult =
  | { ok: true; user: SessionUser }
  | { ok: true; user: null } // 처음 온 소셜 계정: 추가 정보를 받은 뒤 createSocialUser 로 가입
  | { ok: false; reason: "EmailInUse" };

/**
 * 소셜 로그인: 이미 연결된 계정이면 그 회원을 돌려줍니다.
 * 처음 온 계정이면 아직 회원을 만들지 않고 user: null 을 돌려줍니다.
 * (이름·이메일·개인정보 동의 등 필수 정보를 받은 뒤 createSocialUser 로 가입합니다)
 *
 * 같은 이메일의 회원이 이미 있으면 자동으로 합치지 않습니다.
 * (다른 사람이 같은 이메일로 소셜 계정을 만들어 기존 계정에 들어오는 것을 막기 위함)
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

/** 소셜 회원가입: 추가 정보 입력 화면에서 필수 정보를 받은 뒤 호출합니다. */
export async function createSocialUser(
  input: ProfileInput & { account: SocialAccount; photo: UploadedImage },
): Promise<{ user: SessionUser; created: boolean }> {
  const col = await users();
  const account = { provider: input.account.provider, providerAccountId: input.account.providerAccountId };

  // 두 번 제출된 경우 등 이미 가입되어 있으면 그대로 사용
  const existing = await findSocialUser(account);
  if (existing) return { user: existing, created: false };

  const now = new Date();
  const doc: UserDoc = {
    ...profileFields(input, input.photo),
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
    if (typeof err === "object" && err !== null && "code" in err && err.code === 11000) throw new EmailTakenError();
    throw err;
  }
}
