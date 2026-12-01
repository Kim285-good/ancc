import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { tags } from "@/lib/data";

/**
 * 관리자 페이지(ancc_admin)가 콘텐츠를 바꾼 뒤 캐시를 비우라고 알려주는 주소.
 *
 *   POST /api/revalidate
 *   Authorization: Bearer <REVALIDATE_SECRET>
 *   { "tag": "albums" }
 */

const sha256 = (s: string) => createHash("sha256").update(s).digest();

function authorized(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  // 길이와 관계없이 같은 시간이 걸리도록 해시끼리 비교합니다.
  return timingSafeEqual(sha256(given), sha256(secret));
}

export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ revalidated: false }, { status: 401 });

  const body = await request.json().catch(() => null);
  const tag = body?.tag;
  if (!Object.values(tags).includes(tag)) {
    return Response.json({ revalidated: false, message: "알 수 없는 tag 입니다." }, { status: 400 });
  }

  // 관리자가 바꾼 내용이 바로 보이도록, 다음 요청은 오래된 캐시 대신 새로 불러옵니다.
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tag });
}
