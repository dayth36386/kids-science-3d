export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "ซ่อนแอบบนฟ้า",
  title: "ซ่อนแอบบนฟ้า: สุริยุปราคาและจันทรุปราคาสำหรับเด็ก",
  description:
    "เรียนรู้สุริยุปราคาและจันทรุปราคาด้วยโมเดล 3 มิติ ดูดวงอาทิตย์ โลก และดวงจันทร์เล่นเกมเงา ลองเลื่อนดวงจันทร์เอง แล้วมาทายกัน",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["เมื่อดวงอาทิตย์"], ["กับดวงจันทร์"], ["เล่นซ่อนแอบ"]],
  heroBody:
    "สุริยุปราคากับจันทรุปราคาไม่ใช่เวทมนตร์ แต่เป็นเกมเงาของสามเพื่อนบนฟ้า เลื่อนลงมาดูไปพร้อมกันเลย",
  start: "เริ่มเลย",
  loading: "กำลังเตรียมท้องฟ้า",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#friends", label: "สามเพื่อนบนฟ้า" },
    { href: "#solar", label: "สุริยุปราคา" },
    { href: "#lunar", label: "จันทรุปราคา" },
    { href: "#play", label: "ลองเล่น" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    sun: "ดวงอาทิตย์",
    earth: "โลก",
    moon: "ดวงจันทร์",
    thailand: "ประเทศไทยอยู่ตรงนี้",
    umbra: "เงามืด",
    penumbra: "เงามัว",
  },
  play: {
    slider: "ตำแหน่งดวงจันทร์รอบโลก",
    newMoon: "ไปวันเดือนดับ",
    fullMoon: "ไปคืนวันเพ็ญ",
    newName: "เดือนดับ",
    fullName: "วันเพ็ญ",
    solar: "สุริยุปราคา! ดวงจันทร์บังดวงอาทิตย์",
    lunar: "จันทรุปราคา! ดวงจันทร์อยู่ในเงาโลก",
    nothing: "ยังไม่เรียงกัน ลองเลื่อนต่ออีกนิด",
    days: (d: number) => `ผ่านไปราว ${d} วันจากวันเดือนดับ`,
  },
  quiz: {
    correct: "ถูกต้อง!",
    wrong: "ยังไม่ใช่ ลองอีกที",
    score: (s: number, n: number) => `ตอบถูก ${s} จาก ${n} ข้อ`,
    perfect: "เก่งมาก ตอบถูกครบทุกข้อ!",
    reset: "เล่นใหม่",
  },
  compare: {
    caption: "เปรียบเทียบสุริยุปราคากับจันทรุปราคา",
    topic: "หัวข้อ",
    solar: "สุริยุปราคา",
    lunar: "จันทรุปราคา",
  },
  finaleLink: "ปรากฏการณ์บนฟ้าจาก สดร.",
  skip: "ข้ามไปที่เนื้อหา",
  again: "ดูใหม่ตั้งแต่ต้น",
  madeBy: "ทำโดย",
  moreLessons: "บทเรียนอื่น",
};

const en: typeof th = {
  brand: "Hide & Seek in the Sky",
  title: "Hide & Seek in the Sky: solar and lunar eclipses for kids",
  description:
    "Learn how solar and lunar eclipses work with a 3D model: watch the Sun, Earth and Moon play a shadow game, move the Moon yourself, then try the quiz.",
  heroLines: [["When the Sun"], ["and Moon play"], ["hide\u2011and\u2011seek"]],
  heroBody:
    "Solar and lunar eclipses aren't magic. They're a shadow game played by three friends in the sky. Scroll down and watch it happen.",
  start: "Let's start",
  loading: "Getting the sky ready",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Topics",
  nav: [
    { href: "#friends", label: "Sky friends" },
    { href: "#solar", label: "Solar eclipse" },
    { href: "#lunar", label: "Lunar eclipse" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านภาษาไทย",
  labels: {
    sun: "Sun",
    earth: "Earth",
    moon: "Moon",
    thailand: "Thailand is here",
    umbra: "Umbra",
    penumbra: "Penumbra",
  },
  play: {
    slider: "Where the Moon is around Earth",
    newMoon: "Go to new moon",
    fullMoon: "Go to full moon",
    newName: "New moon",
    fullName: "Full moon",
    solar: "Solar eclipse! The Moon hides the Sun",
    lunar: "Lunar eclipse! The Moon is in Earth's shadow",
    nothing: "Not lined up yet. Keep moving the Moon",
    days: (d: number) => `About ${d} days after new moon`,
  },
  quiz: {
    correct: "Correct!",
    wrong: "Not quite, try again",
    score: (s: number, n: number) => `${s} of ${n} correct`,
    perfect: "Amazing, you got them all!",
    reset: "Play again",
  },
  compare: {
    caption: "Solar and lunar eclipses compared",
    topic: "Question",
    solar: "Solar eclipse",
    lunar: "Lunar eclipse",
  },
  finaleLink: "Sky events from NARIT",
  skip: "Skip to content",
  again: "Watch from the start",
  madeBy: "Made by",
  moreLessons: "More lessons",
};

export const UI = { th, en };
