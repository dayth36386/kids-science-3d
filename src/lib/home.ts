export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

export const UI = {
  th: {
    brand: "วิทย์ 3 มิติ สำหรับเด็ก",
    title: "วิทย์ 3 มิติ สำหรับเด็ก",
    description:
      "บทเรียนวิทยาศาสตร์แบบเลื่อนจอดูภาพ 3 มิติ สำหรับเด็ก แบ่งตามหมวดของหลักสูตรประถมและ ม.ต้น ค้นหาได้ทั้งภาษาไทยและภาษาอังกฤษ: สุริยุปราคาและจันทรุปราคา วัฏจักรของน้ำ วัฏจักรชีวิตของสัตว์ และอีกมากที่กำลังสร้าง",
    heading: "วันนี้อยากไปดูอะไรดี",
    lede: "เลือกบทเรียน แล้วค่อย ๆ เลื่อนจอ ภาพ 3 มิติจะพาไปดูทีละขั้น",
    soon: "กำลังสร้าง",
    lessonsLabel: "บทเรียน",
    otherLang: "EN",
    otherLangLabel: "Read in English",
    madeBy: "ทำโดย",
    toNight: "เปลี่ยนเป็นโหมดกลางคืน",
    toDay: "เปลี่ยนเป็นโหมดกลางวัน",
  },
  en: {
    brand: "Kids' Science in 3D",
    title: "Kids' Science in 3D",
    description:
      "Scroll-through 3D science lessons for kids, grouped like the Thai primary and lower-secondary curriculum and searchable in Thai or English: solar and lunar eclipses, the water cycle, animal life cycles, and more being built.",
    heading: "What shall we explore today?",
    lede: "Pick a lesson, then scroll slowly: the 3D scene shows you each step.",
    soon: "Being built",
    lessonsLabel: "Lessons",
    otherLang: "ไทย",
    otherLangLabel: "อ่านเป็นภาษาไทย",
    madeBy: "Made by",
    toNight: "Switch to night mode",
    toDay: "Switch to day mode",
  },
} satisfies Record<Lang, Record<string, string>>;

/** Words for the search box, its results and the shelves. Kept apart from UI because some are functions. */
export const SEARCH_UI = {
  th: {
    label: "ค้นหาบทเรียน",
    placeholder: "ค้นหา เช่น เงา ผีเสื้อ ดาวเคราะห์",
    clear: "ล้างคำค้น",
    jumpLabel: "หมวด",
    found: (n: number) => `เจอ ${n} บท`,
    none: (q: string) => `ยังไม่มีเรื่อง “${q}” ลองคำอื่นดูนะ`,
    tryThese: "ลองค้น",
    ideas: ["เงา", "ผีเสื้อ", "ฝน", "ดาวเคราะห์", "แรงโน้มถ่วง", "ไฟฟ้า"],
    open: "เปิดแล้ว",
    soon: "กำลังสร้าง",
    tally: (lessons: number, areas: number) =>
      `${lessons} บทเรียน ใน ${areas} หมวด ตั้งแต่ประถมถึง ม.ต้น`,
    show: {
      label: "บทเรียนแนะนำ",
      prev: "บทก่อนหน้า",
      next: "บทถัดไป",
      pause: "หยุดเลื่อนเอง",
      play: "เลื่อนเอง",
      go: "เข้าบทเรียน",
      of: (n: number, total: number) => `${n} จาก ${total}`,
    },
    footAbout:
      "บทเรียนวิทยาศาสตร์แบบเลื่อนจอดูภาพ 3 มิติ ตามหลักสูตรวิทยาศาสตร์ระดับประถมศึกษาและมัธยมศึกษาตอนต้นของไทย อ่านได้ทั้งภาษาไทยและภาษาอังกฤษ",
    shelfCount: (live: number, soon: number) =>
      [live && `เปิดแล้ว ${live} บท`, soon && `กำลังสร้างอีก ${soon} บท`]
        .filter(Boolean)
        .join(" "),
  },
  en: {
    label: "Search the lessons",
    placeholder: "Search, e.g. shadow, butterfly, planets",
    clear: "Clear the search",
    jumpLabel: "Areas",
    found: (n: number) => (n === 1 ? "1 lesson found" : `${n} lessons found`),
    none: (q: string) => `Nothing about “${q}” yet. Try another word.`,
    tryThese: "Try",
    ideas: ["shadow", "butterfly", "rain", "planets", "gravity", "electricity"],
    open: "Open",
    soon: "Being built",
    tally: (lessons: number, areas: number) =>
      `${lessons} lessons in ${areas} areas, from primary to lower secondary`,
    show: {
      label: "Featured lessons",
      prev: "Previous lesson",
      next: "Next lesson",
      pause: "Stop turning",
      play: "Turn by itself",
      go: "Open the lesson",
      of: (n: number, total: number) => `${n} of ${total}`,
    },
    footAbout:
      "Scroll-through 3D science lessons following the Thai primary and lower-secondary science curriculum, in Thai and English.",
    shelfCount: (live: number, soon: number) =>
      [live && `${live} open`, soon && `${soon} being built`]
        .filter(Boolean)
        .join(", "),
  },
};
