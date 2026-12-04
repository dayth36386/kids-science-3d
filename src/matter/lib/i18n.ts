export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "ครัววิทยาศาสตร์",
  title: "ครัววิทยาศาสตร์: วัสดุ การละลาย และการแยกสารสำหรับเด็ก",
  description:
    "ทดลองในครัว 3 มิติกับน้องเกลือ ไม้ โลหะ ยาง ต่างกันยังไง ช็อกโกแลตละลายแล้วแข็งตัวได้อีก เกลือหายไปในน้ำได้ยังไง แล้วจะแยกทราย ผงเหล็ก และเกลือออกจากน้ำด้วยวิธีไหน",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["มาทดลอง"], ["ในครัวกัน"]],
  heroBody:
    "ทัพพีไม้กับช้อนโลหะต่างกันยังไง ช็อกโกแลตละลายแล้วไปไหน เกลือหายไปในน้ำได้ยังไง เลื่อนลงไปทดลองกับน้องเกลือกันเลย",
  start: "เริ่มทดลอง",
  tapHint: "ลองแตะน้องเกลือ หม้อแกง หรือแม่เหล็กดูสิ",
  loading: "กำลังเตรียมอุปกรณ์ทดลอง",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#stuff", label: "วัสดุ" },
    { href: "#melt", label: "ละลาย" },
    { href: "#dissolve", label: "สารละลาย" },
    { href: "#separate", label: "แยกสาร" },
    { href: "#play", label: "ลองเล่น" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    wood: "ไม้",
    metal: "โลหะ",
    rubber: "ยาง",
    glass: "แก้ว",
    plastic: "พลาสติก",
    solid: "ของแข็ง",
    liquid: "ของเหลว",
    wax: "ไขเทียน",
    egg: "ไข่",
    solution: "น้ำเกลือ · สารละลาย",
    sugar: "น้ำตาล",
    sand: "ทราย",
    oil: "น้ำมัน",
    sieve: "กระชอน",
    filter: "กระดาษกรอง",
    sediment: "ตะกอน",
    magnet: "แม่เหล็ก",
    salt: "เกล็ดเกลือ",
    pinch: "น้องเกลือ",
  },
  play: {
    item: "ใส่อะไรลงในน้ำ",
    method: "เอาคืนด้วยวิธีไหน",
    go: "ลองเลย",
    verdict: { yes: "ได้ผล!", slow: "ได้ แต่ช้า", no: "ไม่ได้ผล" },
    pick: "เลือกของกับวิธี แล้วกด “ลองเลย”",
  },
  quiz: {
    correct: "ถูกต้อง!",
    wrong: "ยังไม่ใช่ ลองอีกที",
    score: (s: number, n: number) => `ตอบถูก ${s} จาก ${n} ข้อ`,
    perfect: "เก่งมาก ตอบถูกครบทุกข้อ!",
    reset: "เล่นใหม่",
  },
  skip: "ข้ามไปที่เนื้อหา",
  again: "ทดลองอีกรอบ",
  madeBy: "ทำโดย",
  moreLessons: "บทเรียนอื่น",
};

const en: typeof th = {
  brand: "The Kitchen Lab",
  title:
    "The Kitchen Lab: materials, melting, dissolving and separating, for kids",
  description:
    "Experiment in a 3D kitchen with Pinch the salt crystal. How are wood, metal and rubber different? Why does chocolate melt and set again, where does salt go in water, and how do you get sand, iron and salt back out?",
  heroLines: [["Let's do science"], ["in the kitchen"]],
  heroBody:
    "Why is a wooden spoon different from a metal one? Where does melted chocolate go? How does salt vanish into water? Scroll down and find out with Pinch.",
  start: "Start the experiments",
  tapHint: "Try tapping Pinch, the soup pot or the magnet.",
  loading: "Setting out the equipment",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Sections",
  nav: [
    { href: "#stuff", label: "Materials" },
    { href: "#melt", label: "Melting" },
    { href: "#dissolve", label: "Dissolving" },
    { href: "#separate", label: "Separating" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านภาษาไทย",
  labels: {
    wood: "Wood",
    metal: "Metal",
    rubber: "Rubber",
    glass: "Glass",
    plastic: "Plastic",
    solid: "Solid",
    liquid: "Liquid",
    wax: "Wax",
    egg: "Egg",
    solution: "Salt water · a solution",
    sugar: "Sugar",
    sand: "Sand",
    oil: "Oil",
    sieve: "Sieve",
    filter: "Filter paper",
    sediment: "Sediment",
    magnet: "Magnet",
    salt: "Salt crystals",
    pinch: "Pinch",
  },
  play: {
    item: "What goes in the water?",
    method: "How will you get it back?",
    go: "Try it",
    verdict: {
      yes: "It works!",
      slow: "Works, but slowly",
      no: "Doesn't work",
    },
    pick: "Pick a thing and a way, then press “Try it”.",
  },
  quiz: {
    correct: "That's right!",
    wrong: "Not quite, try again",
    score: (s: number, n: number) => `${s} out of ${n} right`,
    perfect: "Brilliant, you got them all!",
    reset: "Play again",
  },
  skip: "Skip to the lesson",
  again: "Do it all again",
  madeBy: "Made by",
  moreLessons: "More lessons",
};

export const UI = { th, en };
