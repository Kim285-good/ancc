import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sermonServices } from "@/config/site";
import { getSiteSettings, type SermonDetail } from "@/lib/data";

/**
 * 관리자 설정의 예배별 설교 링크(설교 다시보기 유튜브 주소) 미리보기.
 * 유튜브 oEmbed(공개, API 키 필요 없음)로 제목·썸네일을 가져옵니다.
 * 관리자가 링크를 바꾸면 'settings' 캐시가 비워져 바로 새 영상으로 바뀝니다.
 */
export type SermonLinkPreview = { url: string; title?: string; thumbnail?: string };

function isYouTube(link: string) {
  try {
    return /(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(link).hostname);
  } catch {
    return false;
  }
}

/** 영상 주소에서 영상 ID (watch?v=, youtu.be/, /live/, /shorts/) */
function videoId(link: string) {
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.match(/^\/([\w-]{11})/)?.[1] ?? null;
    if (host !== "youtube.com") return null;
    if (u.pathname === "/watch") return u.searchParams.get("v")?.match(/^[\w-]{11}$/)?.[0] ?? null;
    return u.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{11})/)?.[1] ?? null;
  } catch {
    return null;
  }
}

/** 링크가 있으면 항상 값을 돌려줍니다. 제목·썸네일을 못 가져오면(채널 주소 등) 그 값만 비웁니다. */
export async function getSermonLinkPreview(link: string): Promise<SermonLinkPreview> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  const id = videoId(link) ?? undefined;
  const preview: SermonLinkPreview = { url: link, thumbnail: id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
  if (!isYouTube(link)) return preview;
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link)}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const o = (await res.json()) as { title?: string; thumbnail_url?: string };
    // 썸네일은 next.config 의 images.remotePatterns 에 있는 주소만 쓸 수 있습니다.
    const thumbnail = preview.thumbnail ?? (o.thumbnail_url?.startsWith("https://i.ytimg.com/vi/") ? o.thumbnail_url : undefined);
    return { ...preview, title: o.title, thumbnail };
  } catch (err) {
    console.error("[youtube] 설교 링크 미리보기를 불러오지 못했습니다.", err);
    return preview;
  }
}

/** "창세기 1장 1~2절 · 김대진 목사" (입력한 것만, 없으면 빈 문자열) */
const sermonDetailText = (d: SermonDetail | undefined) => [d?.scripture, d?.preacher].filter(Boolean).join(" · ");

/** 예배별 설교 링크 미리보기 (링크를 넣은 예배만, sermonServices 순서) */
export async function getSermonLinks() {
  const { sermonLinks, sermonDetails } = await getSiteSettings();
  const list = await Promise.all(
    sermonServices.map(async (s) => {
      const url = sermonLinks[s.key];
      return url ? { ...s, link: await getSermonLinkPreview(url), detail: sermonDetailText(sermonDetails[s.key]) } : null;
    }),
  );
  return list.filter((x) => x !== null);
}
