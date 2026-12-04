export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

type Text = Record<Lang, string>;

/** The lessons on the home page. Each one lives in its own folder: src/<id>, src/app/<id> and public/<id>. */
export const LESSONS: { id: string; name: Text; blurb: Text }[] = [
  {
    id: "sky",
    name: { th: "ซ่อนแอบบนฟ้า", en: "Hide & Seek in the Sky" },
    blurb: {
      th: "ทำไมบางวันดวงอาทิตย์หรือดวงจันทร์ถึงมืดหายไป มาดูสุริยุปราคาและจันทรุปราคากัน",
      en: "Why does the Sun or the Moon sometimes go dark? Watch solar and lunar eclipses happen.",
    },
  },
  {
    id: "water",
    name: { th: "การเดินทางของหยดน้ำ", en: "A Drop's Journey" },
    blurb: {
      th: "ตามน้องหยดจากทะเล ลอยขึ้นเป็นเมฆ ตกลงมาเป็นฝน แล้วไหลกลับสู่ทะเลอีกครั้ง",
      en: "Follow Drip from the sea up into a cloud, down as rain and back to the sea.",
    },
  },
  {
    id: "life",
    name: { th: "โตไปเป็นวง", en: "Round and Round We Grow" },
    blurb: {
      th: "ไข่กลายเป็นลูกไก่ หนอนกลายเป็นผีเสื้อ ลูกอ๊อดกลายเป็นกบ มาดูสัตว์ในสวนโตไปเป็นวงกัน",
      en: "An egg becomes a chick, a caterpillar a butterfly, a tadpole a frog. Watch the garden animals grow round and round.",
    },
  },
];

export const UI = {
  th: {
    brand: "วิทย์ 3 มิติ สำหรับเด็ก",
    title: "วิทย์ 3 มิติ สำหรับเด็ก",
    description:
      "บทเรียนวิทยาศาสตร์แบบเลื่อนจอดูภาพ 3 มิติ สำหรับเด็ก: สุริยุปราคาและจันทรุปราคา วัฏจักรของน้ำ และวัฏจักรชีวิตของสัตว์ ทั้งภาษาไทยและภาษาอังกฤษ",
    heading: "วันนี้อยากไปดูอะไรดี",
    lede: "เลือกบทเรียน แล้วค่อย ๆ เลื่อนจอ ภาพ 3 มิติจะพาไปดูทีละขั้น",
    start: "เริ่มเลย",
    lessonsLabel: "บทเรียน",
    otherLang: "EN",
    otherLangLabel: "Read in English",
    madeBy: "ทำโดย",
  },
  en: {
    brand: "Kids' Science in 3D",
    title: "Kids' Science in 3D",
    description:
      "Scroll-through 3D science lessons for kids: solar and lunar eclipses, the water cycle and animal life cycles, in Thai and English.",
    heading: "What shall we explore today?",
    lede: "Pick a lesson, then scroll slowly: the 3D scene shows you each step.",
    start: "Start",
    lessonsLabel: "Lessons",
    otherLang: "ไทย",
    otherLangLabel: "อ่านเป็นภาษาไทย",
    madeBy: "Made by",
  },
} satisfies Record<Lang, Record<string, string>>;
