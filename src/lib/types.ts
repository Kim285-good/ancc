/**
 * 콘텐츠 타입.
 * MongoDB 컬렉션 문서와 1:1로 대응하도록 설계했습니다.
 * - id: MongoDB `_id`(ObjectId)를 문자열로 변환한 값
 * - 날짜: ISO 날짜 문자열 ("YYYY-MM-DD"). DB의 Date는 데이터 계층에서 문자열로 변환해 넘깁니다.
 */

/** collection: sermons */
export type Sermon = {
  id: string;
  title: string;
  preacher: string;
  scripture: string; // 본문 (예: "요한복음 3:16-21")
  date: string;
  service: string; // 예: "주일 2부 예배"
  youtubeId?: string; // 유튜브 영상 ID (watch?v= 뒤의 값)
  summary?: string;
};

/** collection: notices */
export type Notice = {
  id: string;
  title: string;
  content: string; // 줄바꿈으로 문단 구분
  date: string;
  pinned?: boolean;
};

/** collection: bulletins */
export type Bulletin = {
  id: string;
  title: string;
  date: string;
  fileUrl?: string; // PDF 또는 이미지 경로
};

export type Photo = {
  src: string;
  alt: string;
};

/** collection: albums */
export type Album = {
  id: string;
  title: string;
  date: string;
  description?: string;
  photos: Photo[];
};
