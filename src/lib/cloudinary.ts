import "server-only";
import { createHash } from "node:crypto";

/**
 * Cloudinary 이미지 업로드/삭제/서명 URL (REST API 직접 호출)
 * .env 의 CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET 이 필요합니다.
 *
 * 증명사진은 개인정보이므로 비공개(type: authenticated)로 올립니다.
 * 주소만으로는 열리지 않고, 서버가 만든 서명 URL(signedImageUrl)로만 볼 수 있습니다.
 */

export type UploadedImage = { publicId: string; version: number; format: string };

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

/** API 요청 서명: 파라미터를 이름순으로 key=value&... 로 이어 붙이고 API secret 을 붙여 SHA-1 */
function signParams(params: Record<string, string>, apiSecret: string) {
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
  body.append("signature", signParams(signed, apiSecret));
  if (file) body.append("file", file);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/${path}`, { method: "POST", body });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Cloudinary ${path} 실패: ${res.status} ${JSON.stringify(json)}`);
  return json as Record<string, unknown>;
}

/** 비공개 이미지로 업로드 */
export async function uploadImage(file: File, folder: string): Promise<UploadedImage> {
  const r = await call("upload", { folder, type: "authenticated" }, file);
  return { publicId: String(r.public_id), version: Number(r.version), format: String(r.format) };
}

/** 실패해도 흐름을 막지 않도록 오류는 기록만 합니다. */
export async function deleteImage(publicId: string) {
  try {
    await call("destroy", { public_id: publicId, type: "authenticated", invalidate: "true" });
  } catch (err) {
    console.error("[cloudinary] 이미지 삭제 실패", publicId, err);
  }
}

/**
 * 비공개 이미지를 볼 수 있는 서명 URL
 * transformation 예: "c_fill,g_face,w_120,h_160" (크기 조절·얼굴 중심 자르기)
 */
export function signedImageUrl(image: UploadedImage, transformation = "") {
  const { cloudName, apiSecret } = config();
  const source = `${image.publicId}.${image.format}`;
  const toSign = [transformation, source].filter(Boolean).join("/");
  const signature = createHash("sha1")
    .update(toSign + apiSecret)
    .digest("base64")
    .slice(0, 8)
    .replace(/\//g, "_")
    .replace(/\+/g, "-");
  const parts = [`s--${signature}--`, transformation, `v${image.version}`, source].filter(Boolean);
  return `https://res.cloudinary.com/${cloudName}/image/authenticated/${parts.join("/")}`;
}
