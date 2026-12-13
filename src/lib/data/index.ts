import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { collections, parseId, toAlbum, toNotice, toPressArticle, toSermon } from "@/lib/db/documents";
import type { AlbumDoc, NoticeDoc, PressDoc, SermonDoc } from "@/lib/db/documents";
import { getDb, isDbConfigured } from "@/lib/db/mongodb";
import type { Album, Notice, Sermon } from "@/lib/types";
import { pressArticles, type PressArticle } from "@/config/press";
import { sermonServices, site, type SermonServiceKey } from "@/config/site";
import * as mock from "./mock";

/**
 * 콘텐츠 데이터 계층.
 *
 * 페이지는 반드시 이 함수들을 통해서만 데이터를 읽습니다.
 * - MONGODB_URI 가 설정되어 있으면 MongoDB에서 읽고,
 * - 없으면 예시 데이터(mock.ts)를 돌려줍니다.
 *
 * 각 함수에는 cacheTag가 붙어 있습니다. 관리자 페이지에서 글을 추가·수정·삭제한 뒤
 * `revalidateTag(tags.sermons, "max")`처럼 호출하면 해당 콘텐츠만 새로 불러옵니다.
 */

export const tags = {
  sermons: "sermons",
  notices: "notices",
  albums: "albums",
  press: "press",
  settings: "settings",
} as const;

const byDateDesc = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

// ── 설교 ──────────────────────────────────────────────

export async function getSermons(limit?: number): Promise<Sermon[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.sermons);

  if (!isDbConfigured()) return [...mock.sermons].sort(byDateDesc).slice(0, limit);

  const db = await getDb();
  const docs = await db
    .collection<SermonDoc>(collections.sermons)
    .find()
    .sort({ date: -1, _id: -1 })
    .limit(limit ?? 0)
    .toArray();
  return docs.map(toSermon);
}

export async function getSermon(id: string): Promise<Sermon | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.sermons);

  if (!isDbConfigured()) return mock.sermons.find((s) => s.id === id) ?? null;

  const _id = parseId(id);
  if (!_id) return null;
  const db = await getDb();
  const doc = await db.collection<SermonDoc>(collections.sermons).findOne({ _id });
  return doc && toSermon(doc);
}

// ── 공지사항 ──────────────────────────────────────────

export async function getNotices(limit?: number): Promise<Notice[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.notices);

  if (!isDbConfigured()) {
    return [...mock.notices]
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || byDateDesc(a, b))
      .slice(0, limit);
  }

  const db = await getDb();
  const docs = await db
    .collection<NoticeDoc>(collections.notices)
    .find()
    .sort({ pinned: -1, date: -1, _id: -1 })
    .limit(limit ?? 0)
    .toArray();
  return docs.map(toNotice);
}

export async function getNotice(id: string): Promise<Notice | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.notices);

  if (!isDbConfigured()) return mock.notices.find((n) => n.id === id) ?? null;

  const _id = parseId(id);
  if (!_id) return null;
  const db = await getDb();
  const doc = await db.collection<NoticeDoc>(collections.notices).findOne({ _id });
  return doc && toNotice(doc);
}

// ── 사진 ──────────────────────────────────────────────

export async function getAlbums(limit?: number): Promise<Album[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.albums);

  if (!isDbConfigured()) return [...mock.albums].sort(byDateDesc).slice(0, limit);

  const db = await getDb();
  const docs = await db
    .collection<AlbumDoc>(collections.albums)
    .find()
    .sort({ date: -1, _id: -1 })
    .limit(limit ?? 0)
    .toArray();
  return docs.map(toAlbum);
}

export async function getAlbum(id: string): Promise<Album | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.albums);

  if (!isDbConfigured()) return mock.albums.find((a) => a.id === id) ?? null;

  const _id = parseId(id);
  if (!_id) return null;
  const db = await getDb();
  const doc = await db.collection<AlbumDoc>(collections.albums).findOne({ _id });
  return doc && toAlbum(doc);
}

// ── 언론보도 ──────────────────────────────────────────

/** 최신순. DB에 기사가 하나도 없으면(옮기기 전) 처음 자료(config/press.ts)를 보여줍니다. */
export async function getPressArticles(): Promise<PressArticle[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.press);

  if (!isDbConfigured()) return pressArticles;

  const db = await getDb();
  const docs = await db.collection<PressDoc>(collections.press).find().sort({ date: -1, _id: -1 }).toArray();
  return docs.length > 0 ? docs.map(toPressArticle) : pressArticles;
}

// ── 상세 페이지 빌드용 ────────────────────────────────

/**
 * generateStaticParams 용 id 목록.
 * Cache Components 에서는 빈 배열이면 빌드가 실패하므로,
 * 글이 하나도 없을 때는 존재하지 않는 id 하나를 넣어 404 페이지로 처리되게 합니다.
 */
export function staticIdParams(items: { id: string }[]) {
  return items.length > 0 ? items.map(({ id }) => ({ id })) : [{ id: "000000000000000000000000" }];
}

// ── 배너 · 슬라이드 사진 ───────────────────────────────

/**
 * 홈 슬라이드와 하위 페이지 배너에 쓸 사진.
 * 설정(site.heroSlides)에 넣은 사진 → 없으면 사진첩 최근 사진(사진첩마다 최대 2장, 총 5장)
 */
export async function getFeaturePhotos(): Promise<{ src: string; alt: string; position?: string }[]> {
  if (site.heroSlides.length > 0) return [...site.heroSlides];
  const albums = await getAlbums(3);
  return albums.flatMap((a) => a.photos.slice(0, 2).map((p) => ({ src: p.src, alt: p.alt || a.title }))).slice(0, 5);
}

// ── 사이트 설정 (관리자 페이지 > 설정) ─────────────────

/** collection: settings, 문서 하나 (_id: "site") */
export type SiteSettings = {
  /** 설교 다시보기에 예배별로 보여줄 영상 주소. 비어 있는 예배는 키가 없습니다. */
  sermonLinks: Partial<Record<SermonServiceKey, string>>;
  /** 그 영상의 설교자 · 성경봉독 (선택) */
  sermonDetails: Partial<Record<SermonServiceKey, SermonDetail>>;
};

export type SermonDetail = { preacher?: string; scripture?: string };

type SettingsDoc = {
  _id: string;
  sermonLinks?: Partial<Record<SermonServiceKey, string>>;
  sermonDetails?: Partial<Record<SermonServiceKey, SermonDetail>>;
  /** 예배별로 나누기 전의 설교 링크. sermonLinks 를 저장하기 전까지만 주일오전예배 링크로 씁니다. */
  sermonsUrl?: string;
};

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.settings);

  if (!isDbConfigured()) return { sermonLinks: {}, sermonDetails: {} };

  const db = await getDb();
  const doc = await db.collection<SettingsDoc>("settings").findOne({ _id: "site" });
  const saved = doc?.sermonLinks ?? { sundayMorning: doc?.sermonsUrl };
  const sermonLinks: SiteSettings["sermonLinks"] = {};
  for (const { key } of sermonServices) {
    const url = saved[key]?.trim();
    if (url && /^https?:\/\//.test(url)) sermonLinks[key] = url;
  }
  return { sermonLinks, sermonDetails: doc?.sermonDetails ?? {} };
}
