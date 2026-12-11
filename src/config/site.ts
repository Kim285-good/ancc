/**
 * 교회 기본 정보.
 * 자주 바뀌지 않는 정보는 여기서 관리합니다.
 * (설교·공지·주보·사진처럼 자주 바뀌는 콘텐츠는 src/lib/data 에서 관리하며,
 *  추후 MongoDB + 관리자 페이지로 옮겨갑니다.)
 *
 * 출처: 2026년 12월 6일 주일 주보
 */
export const site = {
  name: "열방교회",
  nameEn: "All Nations Community Church",
  shortName: "ANCC",
  slogan: "예수로 충만하네!",
  /** 올해의 표어 */
  motto: {
    year: 2026,
    text: "예수로 충만하네!",
    verse: "에베소서 1:23",
  },
  description:
    "열방교회(ANCC)는 2000년에 태동한 고신 교단의 교회로, 하나님 중심·성경 중심·교회 중심의 신앙을 추구합니다. 예배 안내, 설교 말씀, 교회 소식을 전합니다.",
  foundedYear: 2000,
  denomination: "대한예수교장로회 고신",

  /** 교회 소개 문구 (주보 첫 면) */
  intro: [
    "열방교회는 새천년과 함께 태동한 생명의 공동체로서 순교정신과 개혁주의 신학을 표방하는 건전한 교단(고신)에 속한 교회입니다.",
    "우리는 하나님 중심, 성경 중심, 그리고 교회 중심의 신앙을 추구합니다.",
    "모일 때마다 예배와 기도 그리고 찬양을 통하여 하나님의 임재를 경험하고, 삼대(3代)가 행복한 가족 공동체를 이루며, 나아가 열방을 가슴에 품고 모든 족속으로 제자를 삼아 그리스도의 몸을 세워가는 거룩한 공동체입니다.",
  ],

  contact: {
    address: "경기도 용인시 수지구 태봉로27번길 11-10",
    addressDetail: "(신봉동)",
    phone: "031-265-6188",
    fax: "031-265-6187",
    email: "", // 대표 이메일이 생기면 입력하세요.
  },

  pastor: {
    name: "김대진",
    title: "담임목사",
  },

  /** 온라인 헌금 계좌 */
  offeringAccount: {
    bank: "농협은행",
    number: "1194-01-002521",
    holder: "열방교회",
  },

  links: {
    youtube: "", // 예: https://www.youtube.com/@channel
    instagram: "",
    kakao: "", // 카카오톡 채널
  },

  /** 로고 이미지 (public/ 폴더 기준 경로) */
  logo: "/logo.png",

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
      { href: "/about#greeting", label: "교회 소개" },
      { href: "/about#vision", label: "비전" },
      { href: "/about#history", label: "연혁" },
      { href: "/about#people", label: "섬기는 분들" },
      { href: "/about#affiliates", label: "부설기관" },
    ],
  },
  {
    href: "/worship",
    label: "예배안내",
    eyebrow: "Worship",
    children: [
      { href: "/worship#schedule", label: "예배 및 모임" },
      { href: "/worship#offering", label: "온라인 헌금" },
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
    group: "예배",
    services: [
      { name: "주일오전예배", time: "주일 오전 10:30", place: "본당" },
      { name: "주일찬양예배", time: "주일 오후 2:00", place: "본당" },
      { name: "새벽기도회", time: "월–금 오전 5:30", place: "본당" },
      { name: "금요성령집회", time: "금 저녁 8:30", place: "본당" },
    ],
  },
  {
    group: "교육부서 및 모임",
    services: [
      { name: "유초등부 모임", time: "주일 오전 11:30", place: "유초등부실" },
      { name: "SFC 모임", time: "주일 오전 11:30", place: "중고등부실", note: "중고등부 · 대학청년" },
      { name: "대학청년부 모임", time: "토 오후 12:00", place: "청년부실" },
      { name: "사역자훈련모임", time: "주일 오후 3:30", place: "3층 교육관" },
    ],
  },
];

/** 섬기는 분들 */
export const people: { role: string; names: string[] }[] = [
  { role: "담임목사", names: ["김대진"] },
  { role: "원로목사", names: ["안병만"] },
  { role: "은퇴목사", names: ["안광록"] },
  { role: "전도사", names: ["박병민", "박지은"] },
  { role: "시무장로", names: ["임광규", "양인병", "서정훈", "이길문"] },
  { role: "은퇴장로", names: ["정태호", "김천수"] },
];

/** 부설기관 */
export const affiliates = [
  {
    name: "킹스키즈아카데미",
    nameEn: "King's Kids Academy",
    note: "원아 상시모집",
    phones: ["010-4916-9377", "010-2448-5491"],
  },
];

/** 비어 있는 항목은 화면에 표시되지 않습니다. */
export const directions: { transit: string[]; parking: string[] } = {
  transit: [], // 예: "버스 000번 ○○정류장 하차 후 도보 5분"
  parking: [], // 예: "교회 주차장 이용 가능"
};
