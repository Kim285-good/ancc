import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db/mongodb";

/**
 * 메일로 보내는 일회용 토큰 (collection: tokens)
 * - reset: 비밀번호 재설정 (1시간)
 * - verify: 이메일 인증 (24시간)
 * - change: 이메일 변경. email 은 바꿀 새 주소이며, 인증할 때까지 회원의 이메일은 그대로입니다. (24시간)
 * DB에는 토큰 원문이 아니라 해시만 저장하고, 만료되면 MongoDB TTL 인덱스가 자동으로 지웁니다.
 */
export type TokenType = "reset" | "verify" | "change";

type TokenDoc = { type: TokenType; userId: ObjectId; email: string; hash: string; expiresAt: Date; createdAt: Date };

const TTL_MS: Record<TokenType, number> = {
  reset: 60 * 60 * 1000,
  verify: 24 * 60 * 60 * 1000,
  change: 24 * 60 * 60 * 1000,
};

let indexesReady: Promise<unknown> | undefined;
async function tokens() {
  const col = (await getDb()).collection<TokenDoc>("tokens");
  indexesReady ??= Promise.all([
    col.createIndex({ hash: 1 }, { unique: true }),
    col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    col.createIndex({ userId: 1, type: 1 }),
  ]).catch((err) => {
    indexesReady = undefined;
    throw err;
  });
  await indexesReady;
  return col;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** 새 토큰을 만들고 원문을 돌려줍니다. 같은 종류의 이전 토큰은 지웁니다. */
export async function createToken(type: TokenType, userId: string, email: string) {
  const col = await tokens();
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const uid = new ObjectId(userId);
  await col.deleteMany({ userId: uid, type });
  await col.insertOne({ type, userId: uid, email, hash: hashToken(token), expiresAt: new Date(now.getTime() + TTL_MS[type]), createdAt: now });
  return token;
}

/** 토큰 확인 (지우지 않음). 유효하면 { userId, email } */
export async function peekToken(type: TokenType, token: string) {
  if (!token) return null;
  const doc = await (await tokens()).findOne({ type, hash: hashToken(token), expiresAt: { $gt: new Date() } });
  return doc ? { userId: doc.userId.toHexString(), email: doc.email } : null;
}

/** 토큰을 쓰고 지웁니다. 유효하면 { userId, email } */
export async function consumeToken(type: TokenType, token: string) {
  if (!token) return null;
  const doc = await (await tokens()).findOneAndDelete({ type, hash: hashToken(token), expiresAt: { $gt: new Date() } });
  return doc ? { userId: doc.userId.toHexString(), email: doc.email } : null;
}

/** 인증을 기다리는 새 이메일 (없거나 만료됐으면 null) */
export async function getPendingEmail(userId: string) {
  const doc = await (await tokens()).findOne({ type: "change", userId: new ObjectId(userId), expiresAt: { $gt: new Date() } });
  return doc?.email ?? null;
}

/** 회원의 토큰 삭제. type 을 주지 않으면 전부 (탈퇴, 이메일 변경 완료) */
export async function deleteUserTokens(userId: string, type?: TokenType) {
  await (await tokens()).deleteMany({ userId: new ObjectId(userId), ...(type && { type }) });
}
