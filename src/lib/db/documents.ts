import { ObjectId, type WithId } from "mongodb";
import type { Album, Bulletin, Notice, Photo, Sermon } from "@/lib/types";

/**
 * MongoDB 문서 형태와, 문서 → 화면용 타입 변환 함수.
 * DB에는 _id(ObjectId)와 date(Date)로 저장하고,
 * 화면에는 id(문자열)와 date("YYYY-MM-DD")로 넘깁니다.
 */

type DocOf<T extends { id: string; date: string }> = Omit<T, "id" | "date"> & { date: Date };

export type SermonDoc = DocOf<Sermon>;
export type NoticeDoc = DocOf<Notice>;
export type BulletinDoc = DocOf<Bulletin>;
export type AlbumDoc = DocOf<Album>;

export const collections = {
  sermons: "sermons",
  notices: "notices",
  bulletins: "bulletins",
  albums: "albums",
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
  date: toDateString(d.date),
  ...(d.pinned && { pinned: true }),
});

export const toBulletin = (d: WithId<BulletinDoc>): Bulletin => ({
  id: d._id.toHexString(),
  title: d.title,
  date: toDateString(d.date),
  ...(d.fileUrl && { fileUrl: d.fileUrl }),
});

export const toAlbum = (d: WithId<AlbumDoc>): Album => ({
  id: d._id.toHexString(),
  title: d.title,
  date: toDateString(d.date),
  ...(d.description && { description: d.description }),
  photos: (d.photos ?? []).map((p: Photo) => ({ src: p.src, alt: p.alt })),
});
