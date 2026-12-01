/**
 * 교회 기본 정보.
 * 자주 바뀌지 않는 정보는 여기서 관리합니다.
 * (설교·공지·주보·사진처럼 자주 바뀌는 콘텐츠는 src/lib/data 에서 관리하며,
 *  추후 MongoDB + 관리자 페이지로 옮겨갑니다.)
 *
 * TODO: 실제 교회 정보로 교체하세요.
 */
export const site = {
  name: "열방교회",
  nameEn: "All Nations Church",
  slogan: "하나님을 사랑하고, 이웃을 사랑하는 교회",
  description: "열방교회 홈페이지입니다. 예배 안내, 설교 말씀, 교회 소식을 전합니다.",

  contact: {
    address: "서울특별시 ○○구 ○○로 123",
    addressDetail: "○○빌딩 3층",
    phone: "02-000-0000",
    email: "church@example.com",
  },

  pastor: {
    name: "홍길동",
    title: "담임목사",
  },

  links: {
    youtube: "", // 예: https://www.youtube.com/@channel
    instagram: "",
    kakao: "", // 카카오톡 채널
  },

  /** 홈 화면 상단 배경 이미지 (public/ 폴더 기준 경로, 비워두면 단색 배경) */
  heroImage: "",
} as const;

/**
 * 주 메뉴. 헤더의 펼침 메뉴(데스크톱)와 모바일 메뉴, 푸터에서 함께 씁니다.
 * children 은 펼침 메뉴에 나오는 하위 메뉴입니다.
 */
export const navItems = [
  {
    href: "/about",
    label: "교회소개",
    eyebrow: "About",
    children: [
      { href: "/about#greeting", label: "인사말" },
      { href: "/about#vision", label: "비전" },
      { href: "/about#history", label: "연혁" },
      { href: "/about#people", label: "섬기는 분들" },
    ],
  },
  {
    href: "/worship",
    label: "예배안내",
    eyebrow: "Worship",
    children: [
      { href: "/worship#schedule", label: "예배 시간" },
      { href: "/worship#location", label: "오시는 길" },
    ],
  },
  {
    href: "/sermons",
    label: "설교",
    eyebrow: "Sermons",
    children: [{ href: "/sermons", label: "설교 다시보기" }],
  },
  {
    href: "/news",
    label: "교회소식",
    eyebrow: "News",
    children: [
      { href: "/news", label: "공지사항" },
      { href: "/news/bulletins", label: "주보" },
      { href: "/news/gallery", label: "사진첩" },
    ],
  },
] as const;

export type WorshipService = {
  name: string;
  time: string;
  place: string;
  note?: string;
};

export const worship: { group: string; services: WorshipService[] }[] = [
  {
    group: "주일예배",
    services: [
      { name: "주일 1부 예배", time: "오전 9:00", place: "본당" },
      { name: "주일 2부 예배", time: "오전 11:00", place: "본당" },
      { name: "주일 오후 예배", time: "오후 2:00", place: "본당" },
      { name: "주일학교", time: "오전 11:00", place: "교육관", note: "유치부 · 유초등부" },
      { name: "청년부 예배", time: "오후 1:30", place: "비전홀" },
    ],
  },
  {
    group: "주중예배",
    services: [
      { name: "수요 예배", time: "수 오후 7:30", place: "본당" },
      { name: "금요 기도회", time: "금 오후 8:30", place: "본당" },
      { name: "새벽 기도회", time: "화–토 오전 5:30", place: "본당" },
    ],
  },
];

export const directions = {
  transit: [
    "지하철 ○호선 ○○역 ○번 출구에서 도보 5분",
    "버스 000, 000번 ○○정류장 하차",
  ],
  parking: [
    "교회 지하 주차장 이용 가능 (주일 30대)",
    "주일에는 인근 ○○초등학교 운동장 주차 가능",
  ],
};
