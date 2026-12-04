export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "การเดินทางของข้าวหนึ่งคำ",
  title: "การเดินทางของข้าวหนึ่งคำ: ร่างกายและระบบย่อยอาหารสำหรับเด็ก",
  description:
    "ตามน้องข้าวเข้าไปในร่างกาย 3\u00a0มิติ ตั้งแต่ปาก หลอดอาหาร กระเพาะอาหาร ลำไส้เล็ก จนถึงลำไส้ใหญ่ ดูว่าอวัยวะแต่ละส่วนทำอะไร สารอาหารไปไหน และทำไมต้องกินให้ครบ 5\u00a0หมู่ แล้วมาทายกัน",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["ตามข้าวหนึ่งคำ"], ["เข้าไปในตัวเรา"]],
  heroBody:
    "ข้าวที่เรากินเข้าไปไปไหนต่อนะ เลื่อนลงไปเดินทางกับน้องข้าว จากปากลงไปถึงลำไส้ แล้วดูว่าร่างกายได้อะไรจากอาหารบ้าง",
  start: "ออกเดินทาง",
  tapHint: "ลองแตะหัวใจ สมอง ปอด กระเพาะอาหาร หรือน้องข้าวดูสิ",
  loading: "กำลังตักข้าวใส่ช้อน",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#mouth", label: "ในปาก" },
    { href: "#stomach", label: "กระเพาะ" },
    { href: "#small", label: "ลำไส้" },
    { href: "#foods", label: "อาหาร 5\u00a0หมู่" },
    { href: "#play", label: "ลองเล่น" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    brain: "สมอง",
    heart: "หัวใจ",
    lungs: "ปอด",
    teeth: "ฟัน",
    tongue: "ลิ้น",
    esophagus: "หลอดอาหาร",
    stomach: "กระเพาะอาหาร",
    liver: "ตับ",
    pancreas: "ตับอ่อน",
    smallIn: "ลำไส้เล็ก",
    largeIn: "ลำไส้ใหญ่",
    nutrients: "สารอาหาร",
    khao: "น้องข้าว",
  },
  play: {
    food: "เลือกอาหาร",
    where: "อาหารอยู่ตรงไหน",
    auto: "ให้เดินทางเอง",
    stop: "หยุด",
    here: "อยู่ที่นี่ราว",
    total: "ทั้งหมดใช้เวลาราว 1\u00a0ถึง 3\u00a0วัน",
  },
  quiz: {
    correct: "ถูกต้อง!",
    wrong: "ยังไม่ใช่ ลองอีกที",
    score: (s: number, n: number) => `ตอบถูก ${s} จาก ${n} ข้อ`,
    perfect: "เก่งมาก ตอบถูกครบทุกข้อ!",
    reset: "เล่นใหม่",
  },
  group: (n: number) => `หมู่ ${n}`,
  skip: "ข้ามไปที่เนื้อหา",
  again: "เดินทางอีกรอบ",
  madeBy: "ทำโดย",
  moreLessons: "บทเรียนอื่น",
};

const en: typeof th = {
  brand: "One Bite's Journey",
  title: "One Bite's Journey: the body and digestion for kids",
  description:
    "Follow Khao, a bite of rice, through a 3D body: the mouth, the food pipe, the stomach and the small and large intestines. See what each organ does, where the goodness in food goes, and why we eat from all five food groups. Then try the quiz.",
  heroLines: [["Follow one bite"], ["inside you"]],
  heroBody:
    "Where does your food go after you swallow it? Scroll down and travel with Khao, a bite of rice, from your mouth all the way through your gut, and see what your body gets from it.",
  start: "Let's go",
  tapHint: "Try tapping the heart, the brain, the lungs, the stomach or Khao",
  loading: "Scooping up a spoonful",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Sections",
  nav: [
    { href: "#mouth", label: "Mouth" },
    { href: "#stomach", label: "Stomach" },
    { href: "#small", label: "Intestines" },
    { href: "#foods", label: "Food groups" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านเป็นภาษาไทย",
  labels: {
    brain: "Brain",
    heart: "Heart",
    lungs: "Lungs",
    teeth: "Teeth",
    tongue: "Tongue",
    esophagus: "Food pipe",
    stomach: "Stomach",
    liver: "Liver",
    pancreas: "Pancreas",
    smallIn: "Small intestine",
    largeIn: "Large intestine",
    nutrients: "Nutrients",
    khao: "Khao",
  },
  play: {
    food: "Pick a food",
    where: "Where is it now?",
    auto: "Let it travel",
    stop: "Stop",
    here: "Stays here about",
    total: "The whole trip takes about 1 to 3\u00a0days",
  },
  quiz: {
    correct: "Right!",
    wrong: "Not quite, try again",
    score: (s: number, n: number) => `${s} of ${n} right`,
    perfect: "Brilliant, all of them right!",
    reset: "Play again",
  },
  group: (n: number) => `Group ${n}`,
  skip: "Skip to content",
  again: "Go round again",
  madeBy: "Made by",
  moreLessons: "More lessons",
};

export const UI = { th, en };
