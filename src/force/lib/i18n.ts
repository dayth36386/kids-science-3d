export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "ผลัก ดึง ไถล",
  title: "ผลัก ดึง ไถล: แรงและการเคลื่อนที่สำหรับเด็ก",
  description:
    "เล่นกับแรงในสนามเด็กเล่น 3 มิติกับน้องบอล แรงผลัก แรงดึง แรงโน้มถ่วง แรงเสียดทาน แรงแม่เหล็ก และแรงหลายแรงที่กระทำพร้อมกันในการชักเย่อ",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["มาเล่นกับแรง"], ["ที่สนามกัน"]],
  heroBody:
    "ทำไมลูกบอลกลิ้งไปแล้วหยุด ทำไมของตกลงพื้นเสมอ แม่เหล็กดึงของได้ยังไงทั้งที่ไม่ได้แตะ เลื่อนลงไปเล่นกับน้องบอลกันเลย",
  start: "ไปเล่นกัน",
  tapHint: "ลองแตะน้องบอล รถลาก หรือแม่เหล็กดูสิ",
  loading: "กำลังสูบลมลูกบอล",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#push", label: "ผลักดึง" },
    { href: "#gravity", label: "โน้มถ่วง" },
    { href: "#friction", label: "เสียดทาน" },
    { href: "#magnet", label: "แม่เหล็ก" },
    { href: "#together", label: "หลายแรง" },
    { href: "#play", label: "ลองเล่น" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    rolly: "น้องบอล",
    push: "แรงผลัก",
    pull: "แรงดึง",
    wall: "กำแพงดันกลับ",
    clay: "ดินน้ำมัน",
    gravity: "แรงโน้มถ่วง",
    scale: "เครื่องชั่งสปริง",
    friction: "แรงเสียดทาน",
    ice: "น้ำแข็ง",
    wood: "พื้นไม้",
    grass: "หญ้า",
    sand: "ทราย",
    wheels: "ล้อ",
    magnet: "แม่เหล็ก",
    clips: "คลิปเหล็ก",
    north: "ขั้วเหนือ",
    south: "ขั้วใต้",
    zero: "แรงลัพธ์เป็นศูนย์",
    net: "แรงลัพธ์",
  },
  play: {
    floor: "ลังไถลบนพื้นอะไร",
    push: "ผลักแรงแค่ไหน",
    go: "ผลักเลย",
    metres: (m: string) => `ไปได้ ${m} เมตร`,
    end: "ไถลไปจนชนเบาะสุดทาง!",
    sliding: "ลังกำลังไถล…",
    pick: "เลือกพื้นกับแรงผลัก แล้วกด “ผลักเลย”",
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
  brand: "Push, Pull, Slide",
  title: "Push, Pull, Slide: forces and motion, for kids",
  description:
    "Play with forces in a 3D playground with Rolly the ball: pushes and pulls, gravity, friction, magnets, and what happens when several forces act at once in a tug of war.",
  heroLines: [["Let's play"], ["with forces"]],
  heroBody:
    "Why does a rolling ball stop? Why do things always fall down? How can a magnet pull without touching? Scroll down and find out with Rolly.",
  start: "Let's go",
  tapHint: "Try tapping Rolly, the cart or the magnet.",
  loading: "Pumping up the ball",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Sections",
  nav: [
    { href: "#push", label: "Push & pull" },
    { href: "#gravity", label: "Gravity" },
    { href: "#friction", label: "Friction" },
    { href: "#magnet", label: "Magnets" },
    { href: "#together", label: "Tug of war" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านภาษาไทย",
  labels: {
    rolly: "Rolly",
    push: "Push",
    pull: "Pull",
    wall: "The wall pushes back",
    clay: "Clay",
    gravity: "Gravity",
    scale: "Spring scale",
    friction: "Friction",
    ice: "Ice",
    wood: "Wood",
    grass: "Grass",
    sand: "Sand",
    wheels: "Wheels",
    magnet: "Magnet",
    clips: "Steel clips",
    north: "North pole",
    south: "South pole",
    zero: "Net force: zero",
    net: "Net force",
  },
  play: {
    floor: "What floor does the crate slide on?",
    push: "How hard do you push?",
    go: "Push!",
    metres: (m: string) => `It went ${m} m`,
    end: "All the way to the mat at the end!",
    sliding: "Sliding…",
    pick: "Pick a floor and a push, then press “Push!”.",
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
