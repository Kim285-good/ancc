import { ObjectId, type WithId } from "mongodb";
import type { PressArticle } from "@/config/press";
import type { Album, Notice, Photo, Sermon } from "@/lib/types";

/**
 * MongoDB 문서 형태와, 문서 → 화면용 타입 변환 함수.
 * DB에는 _id(ObjectId)와 date(Date)로 저장하고,
 * 화면에는 id(문자열)와 date("YYYY-MM-DD")로 넘깁니다.
 */

type DocOf<T extends { id: string; date: string }> = Omit<T, "id" | "date"> & { date: Date };

export type SermonDoc = DocOf<Sermon>;
export type NoticeDoc = DocOf<Notice>;
export type AlbumDoc = DocOf<Album>;
export type PressDoc = Omit<PressArticle, "date"> & { date: Date };

export const collections = {
  sermons: "sermons",
  notices: "notices",
  albums: "albums",
  press: "press",
} as const;

/** Date → "YYYY-MM-DD" (한국 시간 기준) */
export function toDateString(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(date);
}

/** "YYYY-MM-DD" → Date (한국 시간 자정) */
export function fromDateString(iso: string) {
  return new Date(`${iso}T00:00:00+09:00`);
}

/** URL의 id를 ObjectId로. 형식이 틀리면 null */
export function parseId(id: string) {
  return ObjectId.isValid(id) && id.length === 24 ? new ObjectId(id) : null;
}

export const toSermon = (d: WithId<SermonDoc>): Sermon => ({
  id: d._id.toHexString(),
  title: d.title,
  preacher: d.preacher,
  scripture: d.scripture,
  date: toDateString(d.date),
  service: d.service,
  ...(d.youtubeId && { youtubeId: d.youtubeId }),
  ...(d.summary && { summary: d.summary }),
});

export const toNotice = (d: WithId<NoticeDoc>): Notice => ({
  id: d._id.toHexString(),
  title: d.title,
  content: d.content,
  ...(d.format === "html" && { format: "html" as const }),
  date: toDateString(d.date),
  ...(d.pinned && { pinned: true }),
});

export const toAlbum = (d: WithId<AlbumDoc>): Album => ({
  id: d._id.toHexString(),
  title: d.title,
  date: toDateString(d.date),
  ...(d.description && { description: d.description }),
  photos: (d.photos ?? []).map((p: Photo) => ({ src: p.src, alt: p.alt })),
});

export const toPressArticle = (d: WithId<PressDoc>): PressArticle => ({
  title: d.title,
  source: d.source,
  date: toDateString(d.date),
  url: d.url,
  ...(d.photo && { photo: d.photo }),
  ...(d.fit && { fit: d.fit }),
  ...(d.featured && { featured: true }),
});
