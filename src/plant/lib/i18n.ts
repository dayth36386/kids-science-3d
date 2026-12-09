export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "ต้นไม้ทำงานเป็นทีม",
  title: "ต้นไม้ทำงานเป็นทีม: ส่วนต่างๆ ของพืชสำหรับเด็ก",
  description:
    "เดินเรือนกระจกกับน้องผึ้ง ดูรากยึดดินและดูดน้ำ ลำต้นส่งน้ำขึ้นไปจนดอกไม้สีขาวเปลี่ยนสี ใบใช้แสงแดดทำอาหาร ผึ้งพาละอองเรณูจากดอกสู่ดอก ดอกกลายเป็นผล และเมล็ดงอกเป็นต้นใหม่",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["ต้นไม้ต้นเดียว"], ["ทำงานเป็นทีม"]],
  heroBody:
    "รากดูดน้ำ ลำต้นส่งน้ำ ใบทำอาหาร ดอกกลายเป็นผลและเมล็ด แต่ละส่วนช่วยกันอย่างไร เลื่อนลงไปดูในเรือนกระจกกับน้องผึ้งกันเลย",
  start: "ไปดูต้นไม้กัน",
  tapHint: "ลองแตะน้องผึ้ง ดอกทานตะวัน หรือบัวรดน้ำดูสิ",
  loading: "กำลังรดน้ำต้นไม้",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#team", label: "ทีมต้นไม้" },
    { href: "#roots", label: "ราก" },
    { href: "#stem", label: "ลำต้น" },
    { href: "#leaves", label: "ใบ" },
    { href: "#flower", label: "ดอกและผล" },
    { href: "#play", label: "ลองปลูก" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    bumble: "น้องผึ้ง",
    roots: "ราก",
    stem: "ลำต้น",
    leaves: "ใบ",
    flower: "ดอก",
    water: "น้ำ",
    food: "อาหาร",
    wind: "ลม",
    dye: "น้ำสี",
    light: "แสง",
    sunlight: "แสงแดด",
    air: "คาร์บอนไดออกไซด์",
    oxygen: "ออกซิเจน",
    sunny: "โตกลางแดด",
    dark: "โตในตู้มืด",
    pollen: "ละอองเรณู",
    fruit: "ผล",
    seeds: "เมล็ด",
    root: "ราก",
    shoot: "ยอดอ่อน",
  },
  play: {
    light: "ตั้งกระถางไว้ที่ไหน",
    water: "รดน้ำแค่ไหน",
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
  brand: "A Plant's Team",
  title: "A Plant's Team: the parts of a plant, for kids",
  description:
    "Walk round a glasshouse with Bumble the bee. See roots grip the soil and drink, the stem carry water up until white flowers change colour, leaves make food from sunlight, a bee carry pollen from flower to flower, a flower turn into a fruit, and a seed sprout into a new plant.",
  heroLines: [["One plant,"], ["one team"]],
  heroBody:
    "Roots drink, the stem carries, leaves make food, and flowers turn into fruit and seeds. Scroll down and see how every part helps, with Bumble the bee in the glasshouse.",
  start: "Let's grow",
  tapHint: "Try tapping Bumble, the sunflower or the watering can.",
  loading: "Watering the plants",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Sections",
  nav: [
    { href: "#team", label: "The team" },
    { href: "#roots", label: "Roots" },
    { href: "#stem", label: "Stem" },
    { href: "#leaves", label: "Leaves" },
    { href: "#flower", label: "Flowers" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านภาษาไทย",
  labels: {
    bumble: "Bumble",
    roots: "Roots",
    stem: "Stem",
    leaves: "Leaves",
    flower: "Flower",
    water: "Water",
    food: "Food",
    wind: "Wind",
    dye: "Coloured water",
    light: "Light",
    sunlight: "Sunlight",
    air: "Carbon dioxide",
    oxygen: "Oxygen",
    sunny: "Grown in the sun",
    dark: "Grown in the dark",
    pollen: "Pollen",
    fruit: "Fruit",
    seeds: "Seeds",
    root: "Root",
    shoot: "Shoot",
  },
  play: {
    light: "Where does the pot stand?",
    water: "How much water?",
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
