import { cacheLife, cacheTag } from "next/cache";
import type { Album, Bulletin, Notice, Sermon } from "@/lib/types";
import * as mock from "./mock";

/**
 * 콘텐츠 데이터 계층.
 *
 * 페이지는 반드시 이 함수들을 통해서만 데이터를 읽습니다.
 * MongoDB를 연결할 때는 각 함수의 본문만 DB 조회로 바꾸면 됩니다. 예:
 *
 *   const docs = await db.collection("sermons").find().sort({ date: -1 }).toArray();
 *   return docs.map(toSermon); // _id → id, Date → "YYYY-MM-DD"
 *
 * 각 함수에는 cacheTag가 붙어 있습니다. 관리자 페이지에서 글을 추가·수정·삭제한 뒤
 * `revalidateTag("sermons")`처럼 호출하면 해당 콘텐츠만 새로 불러옵니다.
 */

export const tags = {
  sermons: "sermons",
  notices: "notices",
  bulletins: "bulletins",
  albums: "albums",
} as const;

const byDateDesc = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

// ── 설교 ──────────────────────────────────────────────

export async function getSermons(limit?: number): Promise<Sermon[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.sermons);
  return [...mock.sermons].sort(byDateDesc).slice(0, limit);
}

export async function getSermon(id: string): Promise<Sermon | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.sermons);
  return mock.sermons.find((s) => s.id === id) ?? null;
}

// ── 공지사항 ──────────────────────────────────────────

export async function getNotices(limit?: number): Promise<Notice[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.notices);
  return [...mock.notices]
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || byDateDesc(a, b))
    .slice(0, limit);
}

export async function getNotice(id: string): Promise<Notice | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.notices);
  return mock.notices.find((n) => n.id === id) ?? null;
}

// ── 주보 ──────────────────────────────────────────────

export async function getBulletins(limit?: number): Promise<Bulletin[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.bulletins);
  return [...mock.bulletins].sort(byDateDesc).slice(0, limit);
}

// ── 사진 ──────────────────────────────────────────────

export async function getAlbums(limit?: number): Promise<Album[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.albums);
  return [...mock.albums].sort(byDateDesc).slice(0, limit);
}

export async function getAlbum(id: string): Promise<Album | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.albums);
  return mock.albums.find((a) => a.id === id) ?? null;
}
