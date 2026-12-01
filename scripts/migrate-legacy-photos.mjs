/**
 * 예전 형식 증명사진(공개 업로드, { url, publicId }) → 비공개(type: authenticated, { publicId, version, format })
 * 비공개 저장이 도입되기 전에 가입한 회원의 사진을 옮깁니다. 여러 번 실행해도 안전합니다.
 *
 *   node --env-file=.env scripts/migrate-legacy-photos.mjs
 *
 * 순서: 비공개로 다시 업로드 → 서명 URL 로 열리는지 확인 → DB 갱신 → 공개 원본 삭제
 * 확인에 실패하면 DB 를 바꾸지 않고 새로 올린 사진만 지웁니다.
 */
import { createHash } from "node:crypto";
import { MongoClient } from "mongodb";

const { MONGODB_URI, MONGODB_DB, CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
if (!MONGODB_URI || !cloud || !key || !secret) {
  console.error("MONGODB_URI / CLOUDINARY_* 가 없습니다. .env 파일을 확인하세요.");
  process.exit(1);
}

const sign = (p) =>
  createHash("sha1")
    .update(
      Object.keys(p)
        .sort()
        .map((k) => `${k}=${p[k]}`)
        .join("&") + secret,
    )
    .digest("hex");

async function call(path, { file, ...params }) {
  const p = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const fd = new FormData();
  // file 은 서명에 넣지 않습니다 (Cloudinary 규칙)
  for (const [k, v] of Object.entries({ ...p, api_key: key, signature: sign(p) })) fd.append(k, v);
  if (file) fd.append("file", file);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/${path}`, { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(`${path} ${r.status} ${JSON.stringify(j)}`);
  return j;
}

/** src/lib/cloudinary.ts 의 signedImageUrl 과 같은 방식 */
const signedUrl = (img) => {
  const source = `${img.publicId}.${img.format}`;
  const s = createHash("sha1").update(source + secret).digest("base64").slice(0, 8).replace(/\//g, "_").replace(/\+/g, "-");
  return `https://res.cloudinary.com/${cloud}/image/authenticated/s--${s}--/v${img.version}/${source}`;
};

const client = await new MongoClient(MONGODB_URI).connect();
try {
  const users = client.db(MONGODB_DB || "ancc").collection("users");
  for (const u of await users.find({ "photo.url": { $exists: true } }).toArray()) {
    const old = u.photo;
    const up = await call("upload", { file: old.url, folder: "Member", type: "authenticated" });
    const photo = { publicId: up.public_id, version: up.version, format: up.format };

    const check = await fetch(signedUrl(photo));
    if (!check.ok) {
      console.error(`✗ ${u._id}: 새 사진 확인 실패 (${check.status}) — DB 변경 안 함`);
      await call("destroy", { public_id: photo.publicId, type: "authenticated" });
      continue;
    }

    await users.updateOne({ _id: u._id, "photo.url": old.url }, { $set: { photo } });
    const del = await call("destroy", { public_id: old.publicId, invalidate: "true" });
    console.log(`✓ ${u.name}: ${old.publicId} (공개) → ${photo.publicId} (비공개), 원본 삭제: ${del.result}`);
  }
  console.log("남은 예전 형식:", await users.countDocuments({ "photo.url": { $exists: true } }));
} finally {
  await client.close();
}
