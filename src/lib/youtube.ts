import "server-only";
import { cacheLife, cacheTag } from "next/cache";

/**
 * 관리자 설정의 '설교 링크'(설교 다시보기 유튜브 주소) 미리보기.
 * 유튜브 oEmbed(공개, API 키 필요 없음)로 제목·썸네일을 가져옵니다.
 * 관리자가 링크를 바꾸면 'settings' 캐시가 비워져 바로 새 영상으로 바뀝니다.
 */
export type SermonLinkPreview = { url: string; title: string; thumbnail: string; author?: string };

/** 영상 주소에서 영상 ID (watch?v=, youtu.be/, /live/, /shorts/) */
function videoId(link: string) {
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1, 12) || null;
    if (host !== "youtube.com") return null;
    if (u.pathname === "/watch") return u.searchParams.get("v");
    return u.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{11})/)?.[1] ?? null;
  } catch {
    return null;
  }
}

export async function getSermonLinkPreview(link: string | undefined): Promise<SermonLinkPreview | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  if (!link) return null;
  const id = videoId(link);
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link)}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const o = (await res.json()) as { title?: string; author_name?: string; thumbnail_url?: string };
    const thumbnail = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : o.thumbnail_url;
    if (!thumbnail) return null;
    return { url: link, title: o.title ?? "설교 다시보기", thumbnail, ...(o.author_name && { author: o.author_name }) };
  } catch (err) {
    console.error("[youtube] 설교 링크 미리보기를 불러오지 못했습니다.", err);
    // 제목은 못 가져와도 영상 주소면 썸네일은 보여줍니다.
    return id ? { url: link, title: "설교 다시보기", thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null;
  }
}
