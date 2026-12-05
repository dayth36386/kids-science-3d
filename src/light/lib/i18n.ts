export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "เงาของฉัน",
  title: "เงาของฉัน: แสงและเงาสำหรับเด็ก",
  description:
    "ส่องไฟฉายในห้องนอนมืดๆ กับน้องหิ่งห้อย ดูแสงเดินทางเป็นเส้นตรง ลองว่าแสงผ่านกระจก กระดาษไข และไม้ได้แค่ไหน เงาเกิดได้อย่างไร ทำไมเงาเล็กหรือใหญ่ และกระจกเงาสะท้อนแสงอย่างไร",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["ปิดไฟห้อง"], ["เปิดไฟฉาย"]],
  heroBody:
    "ทำไมเงาของเราบางทียาว บางทีสั้น แสงผ่านอะไรได้บ้าง แล้วเรามองเห็นของต่างๆ ได้อย่างไร เลื่อนลงไปส่องไฟฉายกับน้องหิ่งห้อยกันเลย",
  start: "ไปส่องไฟกัน",
  tapHint: "ลองแตะน้องหิ่งห้อย ไฟฉาย หรือตุ๊กตาหมีดูสิ",
  loading: "กำลังใส่ถ่านไฟฉาย",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#travel", label: "แสงเดินทาง" },
    { href: "#through", label: "แสงผ่านได้ไหม" },
    { href: "#shadow", label: "เงา" },
    { href: "#size", label: "เงาเล็กใหญ่" },
    { href: "#bounce", label: "แสงสะท้อน" },
    { href: "#play", label: "ลองเล่น" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    flick: "น้องหิ่งห้อย",
    torch: "ไฟฉาย",
    light: "แสง",
    holes: "รูตรงกัน",
    clear: "โปร่งใส",
    frosted: "โปร่งแสง",
    solid: "ทึบแสง",
    shadow: "เงา",
    big: "เงาใหญ่",
    small: "เงาเล็ก",
    short: "เงาสั้น",
    long: "เงายาว",
    mirror: "กระจกเงา",
    teddy: "ตุ๊กตาหมี",
    bounce: "แสงสะท้อน",
  },
  play: {
    material: "ดาวทำจากอะไร",
    spot: "วางห่างจากไฟฉายแค่ไหน",
  },
  quiz: {
    correct: "ถูกต้อง!",
    wrong: "ยังไม่ใช่ ลองอีกที",
    score: (s: number, n: number) => `ตอบถูก ${s} จาก ${n} ข้อ`,
    perfect: "เก่งมาก ตอบถูกครบทุกข้อ!",
    reset: "เล่นใหม่",
  },
  skip: "ข้ามไปที่เนื้อหา",
  again: "เล่นอีกรอบ",
  madeBy: "ทำโดย",
  moreLessons: "บทเรียนอื่น",
};

const en: typeof th = {
  brand: "My Shadow",
  title: "My Shadow: light and shadows, for kids",
  description:
    "Shine a torch in a dark bedroom with Flick the firefly. See light travel in straight lines, test whether it gets through glass, tracing paper and wood, and find out how shadows form, why they grow and shrink, and how a mirror bounces light.",
  heroLines: [["Lights out,"], ["torch on!"]],
  heroBody:
    "Why is your shadow sometimes long and sometimes short? What can light get through? And how do you see things at all? Scroll down and shine a torch with Flick the firefly.",
  start: "Let's shine",
  tapHint: "Try tapping Flick, a torch or the teddy.",
  loading: "Putting batteries in the torch",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Sections",
  nav: [
    { href: "#travel", label: "Straight lines" },
    { href: "#through", label: "See-through" },
    { href: "#shadow", label: "Shadows" },
    { href: "#size", label: "Big & small" },
    { href: "#bounce", label: "Bounce" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านภาษาไทย",
  labels: {
    flick: "Flick",
    torch: "Torch",
    light: "Light",
    holes: "Holes in line",
    clear: "Transparent",
    frosted: "Translucent",
    solid: "Opaque",
    shadow: "Shadow",
    big: "Big shadow",
    small: "Small shadow",
    short: "Short shadow",
    long: "Long shadow",
    mirror: "Mirror",
    teddy: "Teddy",
    bounce: "Reflected light",
  },
  play: {
    material: "What is the star made of?",
    spot: "How far from the torch?",
  },
  quiz: {
    correct: "That's right!",
    wrong: "Not quite, try again",
    score: (s: number, n: number) => `${s} out of ${n} right`,
    perfect: "Brilliant, you got them all!",
    reset: "Play again",
  },
  skip: "Skip to the lesson",
  again: "Play it all again",
  madeBy: "Made by",
  moreLessons: "More lessons",
};

export const UI = { th, en };
