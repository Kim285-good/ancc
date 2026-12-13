/**
 * 교회 기본 정보.
 * 자주 바뀌지 않는 정보는 여기서 관리합니다.
 * (설교·공지·사진처럼 자주 바뀌는 콘텐츠는 src/lib/data 에서 관리하며,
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
    photo: "/people/kim-daejin.jpg",
    /**
     * 담임목사 인사말 — 임시 문구입니다. (주보의 교회 소개 · 2026 표어 · 기도제목을 바탕으로 작성)
     * 목사님께 확인받은 문구로 바꿔 주세요.
     */
    greetingTitle: "말씀이 이끄는 교회,\n예수로 충만한 공동체",
    greeting: [
      "열방교회 홈페이지를 찾아주신 여러분을 주님의 이름으로 환영합니다.",
      "열방교회는 새천년과 함께 태동한 생명의 공동체입니다. 순교정신과 개혁주의 신학의 전통 위에 서서, 하나님 중심·성경 중심·교회 중심의 신앙을 지켜 가고자 합니다. 모일 때마다 예배와 기도, 찬양으로 하나님의 임재를 경험하고, 흩어져서는 삶의 자리에서 말씀대로 살아가는 성도가 되기를 소망합니다.",
      "2026년 우리 교회의 표어는 “예수로 충만하네!”(엡 1:23)입니다. 교회는 만물 안에서 만물을 충만하게 하시는 분의 충만함입니다. 내 계산과 염려가 아니라 주님으로 채워질 때, 삼대(3代)가 함께 행복한 가족 공동체가 되고 다음세대가 하나님의 군대로 일어나며, 열방을 가슴에 품는 교회가 될 줄 믿습니다.",
      "처음 오신 분도, 오랫동안 신앙생활을 해 오신 분도 이곳에서 주님을 만나고 함께 그리스도의 몸을 세워 가시기를 기도합니다.",
    ],
    /**
     * 약력 — 공개 기사(코람데오닷컴 2020·2023·2024, 기독일보 2021)에서 확인한 내용. (2026.12 조사)
     * 학위 수여 기관·연도, 안수, 이전 사역지, 위임 날짜는 확인하지 못했으니 목사님께 받아 추가하세요.
     */
    bio: [
      { period: "학위", text: "설교학 박사 (Ph.D.)" },
      { period: "현재", text: "대한예수교장로회(고신) 열방교회 제2대 담임목사" },
      { period: "현재", text: "고려신학대학원 외래교수 (설교학)" },
      { period: "현재", text: "코람데오닷컴 발행인 · 편집인" },
      { period: "2023", text: "고신 서울남부노회 고시부장" },
    ] as { period: string; text: string }[],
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

  /**
   * 홈 화면 맨 위 슬라이드 사진 (public/ 폴더 기준 경로).
   * 예: public/hero/1.jpg 에 사진을 넣고 { src: "/hero/1.jpg", alt: "주일 예배" }
   * 비워두면 사진첩의 최근 사진을 대신 보여주고, 그것도 없으면 단색 배경이 나옵니다.
   */
  heroSlides: [
    { src: "/hero/dawn.jpg", alt: "해 뜨는 산등성이와 언덕 위의 십자가", position: "87% 50%" }, // 코드로 그린 이미지. 예배 사진(가로 2000px 이상)이 생기면 교체
  ] as { src: string; alt: string; position?: string }[],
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
      { href: "/about", label: "교회 소개" },
      { href: "/about/people", label: "섬기는 분들" },
      { href: "/about/history", label: "연혁" },
    ],
  },
  {
    href: "/worship",
    label: "예배안내",
    eyebrow: "Worship",
    children: [
      { href: "/worship", label: "예배 및 모임" },
      { href: "/worship/offering", label: "온라인 헌금" },
      { href: "/worship/location", label: "오시는 길" },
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
      { href: "/news/gallery", label: "사진첩" },
      { href: "/news/press", label: "언론보도" },
    ],
  },
  {
    href: "/affiliates",
    label: "부설기관",
    eyebrow: "Affiliates",
    children: [{ href: "/affiliates/kingskids", label: "열방킹스키즈아카데미" }],
  },
] as const;

export type NavSection = (typeof navItems)[number];

/** 현재 주소에 해당하는 대메뉴와 하위 메뉴 (상세 페이지는 가장 가까운 하위 메뉴로) */
export function findNav(pathname: string) {
  const section = navItems.find((s) => pathname === s.href || pathname.startsWith(`${s.href}/`));
  if (!section) return null;
  const page =
    [...section.children]
      .sort((a, b) => b.href.length - a.href.length)
      .find((c) => pathname === c.href || pathname.startsWith(`${c.href}/`)) ?? section.children[0];
  return { section, page };
}

/**
 * 설교 다시보기의 예배 구분. 관리자 페이지 > 설정에서 예배마다 영상 링크를 넣습니다.
 * key 는 DB(settings.sermonLinks)에 저장되는 이름이므로 바꾸지 마세요. (ancc_admin/src/lib/sermon-services.ts 와 같아야 합니다)
 */
export const sermonServices = [
  { key: "sundayMorning", label: "주일오전예배" },
  { key: "sundayPraise", label: "주일찬양예배" },
  { key: "fridayNight", label: "금요성령집회" },
] as const;

export type SermonServiceKey = (typeof sermonServices)[number]["key"];

/** 설교 글의 예배 이름 → 탭. 목록에 없는 이름은 첫 번째 탭에 넣습니다. */
export const sermonServiceKey = (service: string): SermonServiceKey =>
  sermonServices.find((s) => s.label === service)?.key ?? sermonServices[0].key;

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

/**
 * 원로목사 (섬기는 분들 > 원로목사 탭)
 * 약력·저서는 공개 자료에서 확인한 내용입니다. (2026.12 조사) 목사님께 확인받은 내용으로 고쳐 주세요.
 * - 약력: 코람데오닷컴 idxno=29209(은퇴), 9796(저자 소개), 29219(SFC), 7662(노회장), 9501(총회 SFC), 14896(쉐마)
 * - 저서: 예스24 · 알라딘 서지 정보, 크리스천투데이 news/347126 (2022 출판 감사예배), 코람데오닷컴 4045 · 28295
 *   ※ 서점의 『한국정부론』 등은 동명이인의 책입니다.
 */
export const elder: {
  name: string;
  title: string;
  photo: string;
  summary: string;
  bio: { period: string; text: string }[];
  /** 표지는 public/books, 누르면 url(서점 또는 소개 기사)이 새 창으로 열립니다 */
  books: { title: string; sub: string; year?: string; cover: string; url: string }[];
  /** 표지를 찾지 못한 교재 */
  otherBooks: string[];
} = {
  name: "안병만",
  title: "원로목사",
  photo: "/people/ahn-byungman.jpg",
  summary:
    "2000년 열방교회를 개척하여 다음세대 교육과 열방 선교의 터를 닦았습니다. 킹스키즈 영어선교원과 어린이집을 열고, 열방쉐마초등학교를 설립했습니다.",
  bio: [
    { period: "학력", text: "고신대학교 · 고려신학대학원 졸업" },
    { period: "학력", text: "영국 위클리프 대학 (선교학)" },
    { period: "학력", text: "남아프리카공화국 포체프스트룸 대학교 신학석사 (Th.M.) · 신학박사 (Th.D.)" },
    { period: "1984 – 1990", text: "경남지역 학생신앙운동(SFC) 간사" },
    { period: "1997", text: "귀국 후 부산 수정교회 담임목사" },
    { period: "2000 – 2025", text: "열방교회 개척, 담임목사" },
    { period: "2016", text: "열방쉐마초등학교 설립" },
    { period: "2025", text: "열방교회 원로목사 추대" },
    { period: "교육", text: "고려신학대학원 · 백석대학교 신학대학원 강사 (설교학)" },
    { period: "교육", text: "쉐마교육연구원 본부장" },
    { period: "교단", text: "고신 수도남노회장 · 총회 SFC 지도위원장" },
    { period: "사역", text: "미래교회포럼 사무총장 · 코람데오닷컴 운영위원장" },
  ],
  books: [
    { title: "하나님의 기쁨, 나의 기쁨", sub: "빌립보서 강해 · SFC출판부", year: "2025", cover: "/books/joy-of-god.jpg", url: "https://www.yes24.com/product/goods/145628395" },
    { title: "존 스토트 설교의 원리와 방법", sub: "한영합본 · SFC출판부", year: "2022", cover: "/books/john-stott.jpg", url: "https://www.yes24.com/product/goods/109006543" },
    { title: "하나님의 아들 예수 그리스도", sub: "마가복음 강해 4 · 도서출판 영문", year: "2022", cover: "/books/mark-4.jpg", url: "https://www.yes24.com/product/goods/108943079" },
    { title: "인성교육 노하우", sub: "쉐마교육 스터디북", year: "2019", cover: "/books/shema-character.jpg", url: "https://www.kscoramdeo.com/news/articleView.html?idxno=14896" },
    { title: "신앙명가 이렇게 세워라", sub: "쉐마교육 스터디북", year: "2019", cover: "/books/shema-family.jpg", url: "https://www.kscoramdeo.com/news/articleView.html?idxno=14896" },
    { title: "부모여, 자녀를 제자 삼아라", sub: "쉐마교육 스터디북", year: "2019", cover: "/books/shema-disciple.jpg", url: "https://www.kscoramdeo.com/news/articleView.html?idxno=14896" },
    { title: "하나님의 사랑", sub: "요한일서 강해 · 도서출판 영문", year: "2016", cover: "/books/love-of-god.jpg", url: "https://www.yes24.com/product/goods/28880929" },
    { title: "하나님의 계명", sub: "마가복음 강해 3 · 도서출판 영문", year: "2015", cover: "/books/mark-3.jpg", url: "https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=67259960" },
    { title: "하나님의 나라", sub: "마가복음 강해 2 · 도서출판 영문", year: "2013", cover: "/books/mark-2.jpg", url: "https://www.yes24.com/product/goods/8823699" },
    { title: "하나님의 복음", sub: "마가복음 강해 1 · 도서출판 영문", year: "2012", cover: "/books/mark-1.jpg", url: "https://www.yes24.com/product/goods/6976718" },
    { title: "맛 설교학", sub: "프리칭아카데미", cover: "/books/taste-homiletics.jpg", url: "https://www.kscoramdeo.com/news/articleView.html?idxno=4045" },
    { title: "하나님의 마음", sub: "요한일서 강해 · 프리칭아카데미", year: "2010", cover: "/books/heart-of-god.jpg", url: "https://www.yes24.com/product/goods/3920345" },
    { title: "아름다운 만남", sub: "양육 교재 · 프리칭아카데미", year: "2007", cover: "/books/beautiful-meeting.jpg", url: "https://www.yes24.com/product/goods/2603158" },
    { title: "아름다운 성숙", sub: "양육 교재 · 프리칭아카데미", year: "2006", cover: "/books/beautiful-maturity.jpg", url: "https://www.yes24.com/product/goods/2151429" },
  ],
  otherBooks: ["아름다운 가족", "고난교육", "쉐마: 구약의 지상명령", "쉐마 부모교육 2020"],
};

/**
 * 전도사 (섬기는 분들 > 전도사 탭) — 담임목사는 위의 site.pastor
 * photo: public/ 기준 3:4 증명사진 · summary: 한두 줄 소개 (주보·기사에서 확인된 내용)
 */
export const evangelists: { role: string; name: string; photo?: string; summary?: string }[] = [
  {
    role: "전도사",
    name: "박병민",
    photo: "/people/park-byungmin.jpg",
  },
  {
    role: "전도사",
    name: "박지은",
    photo: "/people/park-jieun.jpg",
  },
];

/**
 * 부설기관
 * 출처: 코람데오닷컴 기사 (2016.09.05 idxno=10077, 2018.10.12 idxno=13871,
 *       2020.02.01 idxno=16358, 2020.11.05 idxno=18112) + 2026.12.6 주보
 */
export const affiliates = [
  {
    slug: "kingskids", // 주소: /affiliates/kingskids
    /** 사진 (public/ 기준) — banner: 맨 위 배너 슬라이드 (자동으로 넘어감), class: '이렇게 가르칩니다' 옆 */
    photos: {
      banner: [
        { src: "/affiliates/kingskids-2.jpg", alt: "운동장에서 손을 높이 든 킹스키즈 아이들" },
        { src: "/affiliates/kingskids-5.jpg", alt: "여름 행사에서 단체티를 맞춰 입은 아이들과 선생님들" },
      ],
      class: { src: "/affiliates/kingskids-1.jpg", alt: "성경책을 펴고 수업을 듣는 킹스키즈 아이들" },
    },
    name: "열방킹스키즈아카데미",
    nameEn: "King's Kids Academy",
    note: "원아 상시모집",
    phones: ["010-4916-9377", "010-2448-5491"],
    summary:
      "열방교회가 다음세대를 말씀으로 양육하기 위해 세운 기독교 교육기관입니다. 성경을 바탕으로 한 쉐마교육 정신 위에서, 남들보다 뛰어난 아이가 아니라 성경 말씀대로 사는 아이로 키우는 것을 목표로 합니다.",
    /** 아카데미에 속한 과정 */
    programs: [
      { name: "열방킹스키즈 어린이집", desc: "영유아 보육" },
      { name: "킹스키즈 영어선교원", desc: "영어와 성경으로 배우는 유아 교육" },
      { name: "열방쉐마초등학교", desc: "성경 중심의 기독 대안 초등 교육" },
    ],
    /** 교육의 특징 */
    features: [
      "등교 후 오전 시간은 성경읽기·암송, 영어성경 읽기·암송, 질문과 토론, 예배와 기도로 보냅니다.",
      "부모가 신앙교육의 주체가 되고 교회와 학교가 함께 돕는 ‘신앙의 영적 생태계’를 지향합니다.",
      "학년별 또래 반으로 공부하되, 오전 성경 시간에는 여러 학년이 한 반이 되어 함께 배우고 토론합니다.",
      "미국 기독교학교 Three Rivers Christian School(TRCS), Canby Bible College(CBC)와 교류 협약(MOU)을 맺어 국제 교류의 토대를 마련했습니다.",
    ],
    /** 기관장 */
    principal: {
      title: "교장",
      name: "유국희",
      churchRole: "권사",
      photo: "/people/yoo-gukhee.jpg",
      /** 교장 인사말 — 임시 문구입니다. (아카데미 소개·교육의 특징을 바탕으로 작성) 교장 선생님께 확인받은 문구로 바꿔 주세요. */
      greetingTitle: "말씀 안에서 자라는 아이,\n함께 키우는 학교",
      greeting: [
        "열방킹스키즈아카데미를 찾아주신 부모님들을 진심으로 환영합니다.",
        "우리 아카데미는 열방교회가 다음세대를 말씀으로 양육하기 위해 세운 기독교 교육기관입니다. 남들보다 앞서는 아이보다 성경 말씀대로 살아가는 아이로 자라도록, 하루의 첫 시간을 말씀과 기도로 시작합니다.",
        "아이들은 성경을 읽고 외우며, 질문하고 토론하는 가운데 하나님을 알아 갑니다. 영어성경 읽기와 암송으로 세계를 품는 눈을 키우고, 친구들과 함께 예배하며 서로를 섬기는 법을 배웁니다.",
        "신앙교육의 첫 번째 교사는 부모님입니다. 가정과 교회와 학교가 한마음으로 손잡을 때 아이들은 가장 건강하게 자랍니다. 부모님과 함께 아이 한 명 한 명을 소중히 키워 가겠습니다.",
      ],
    },
    /** 상담 예약에서 고르는 희망 시간대 */
    consultTimes: ["오전 10:00 – 12:00", "오후 1:00 – 3:00", "오후 3:00 – 5:00"],
    history: [
      { date: "2001.12.22", event: "방과 후 영어학교 개교" },
      { date: "2009.03.06", event: "킹스키즈 영어선교원 개원" },
      { date: "2012.04.01", event: "열방킹스키즈 어린이집 개원" },
      { date: "2016.03.02", event: "열방쉐마초등학교 개교" },
      { date: "2018.10", event: "미국 TRCS · CBC와 MOU 체결" },
    ],
  },
];

/** 비어 있는 항목은 화면에 표시되지 않습니다. */
export const directions: { transit: string[]; parking: string[] } = {
  transit: [], // 예: "버스 000번 ○○정류장 하차 후 도보 5분"
  parking: [], // 예: "교회 주차장 이용 가능"
};
