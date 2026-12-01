import "server-only";
import { uploadImage, type UploadedImage } from "@/lib/cloudinary";

/** 증명사진을 올릴 Cloudinary 폴더 (대소문자 구분) */
const PHOTO_FOLDER = "Member";

/** 증명사진 업로드. 실패하면 null */
export async function uploadProfilePhoto(photo: File): Promise<UploadedImage | null> {
  try {
    return await uploadImage(photo, PHOTO_FOLDER);
  } catch (err) {
    console.error(err);
    return null;
  }
}

/**
 * 회원 사진을 보여 줄 때 쓰는 주소 (권한 확인 후 Cloudinary 서명 URL 로 이동)
 * version 을 붙이면 사진을 바꿨을 때 브라우저 캐시 대신 새 사진을 불러옵니다.
 */
export function memberPhotoPath(userId: string, photo: { version: number }, size: "thumb" | "full" = "full") {
  const params = new URLSearchParams({ v: String(photo.version) });
  if (size === "thumb") params.set("size", "thumb");
  return `/members/${userId}/photo?${params}`;
}
