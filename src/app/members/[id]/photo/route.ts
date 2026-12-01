import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { getUser } from "@/lib/auth/users";
import { signedImageUrl } from "@/lib/cloudinary";

/**
 * 회원 증명사진: 본인 또는 관리자만 볼 수 있습니다.
 * 권한을 확인한 뒤 Cloudinary 비공개 이미지의 서명 URL 로 보냅니다.
 *   /members/{id}/photo            → 600×800
 *   /members/{id}/photo?size=thumb → 120×160 (얼굴 중심)
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/members/[id]/photo">) {
  const { id } = await ctx.params;
  const session = await auth();
  const me = session?.user;
  if (!me?.id || (me.id !== id && me.role !== "admin")) return new NextResponse(null, { status: 403 });

  const user = await getUser(id);
  if (!user?.photo) return new NextResponse(null, { status: 404 });

  const thumb = req.nextUrl.searchParams.get("size") === "thumb";
  const url = signedImageUrl(user.photo, thumb ? "c_fill,g_face,w_120,h_160" : "c_limit,w_600,h_800");
  return NextResponse.redirect(url, {
    status: 302,
    headers: { "Cache-Control": "private, max-age=300" },
  });
}
