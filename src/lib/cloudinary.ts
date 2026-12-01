import "server-only";
import { createHash } from "node:crypto";

/**
 * Cloudinary 이미지 업로드/삭제 (REST API 직접 호출)
 * .env 의 CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET 이 필요합니다.
 */

export type UploadedImage = { url: string; publicId: string };

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
  );
}

function config() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) throw new Error("Cloudinary 환경 변수가 설정되지 않았습니다.");
  return { cloudName, apiKey, apiSecret };
}

/** 서명: 파라미터를 이름순으로 key=value&... 로 이어 붙이고 API secret 을 붙여 SHA-1 */
function sign(params: Record<string, string>, apiSecret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(payload + apiSecret).digest("hex");
}

async function call(path: string, params: Record<string, string>, file?: File) {
  const { cloudName, apiKey, apiSecret } = config();
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new FormData();
  for (const [k, v] of Object.entries(signed)) body.append(k, v);
  body.append("api_key", apiKey);
  body.append("signature", sign(signed, apiSecret));
  if (file) body.append("file", file);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/${path}`, { method: "POST", body });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Cloudinary ${path} 실패: ${res.status} ${JSON.stringify(json)}`);
  return json as Record<string, unknown>;
}

export async function uploadImage(file: File, folder: string): Promise<UploadedImage> {
  const result = await call("upload", { folder }, file);
  return { url: String(result.secure_url), publicId: String(result.public_id) };
}

/** 실패해도 가입 흐름을 막지 않도록 오류는 기록만 합니다. */
export async function deleteImage(publicId: string) {
  try {
    await call("destroy", { public_id: publicId });
  } catch (err) {
    console.error("[cloudinary] 이미지 삭제 실패", publicId, err);
  }
}
