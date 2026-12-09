export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "ใครกินใคร",
  title: "ใครกินใคร: โซ่อาหารและการปรับตัวของสัตว์สำหรับเด็ก",
  description:
    "บินสำรวจทุ่งนากับน้องปอแมลงปอ ดูหญ้า ตั๊กแตน กบ งู และเหยี่ยวต่อกันเป็นโซ่อาหาร สัตว์กินพืช กินสัตว์ และกินทั้งสองอย่าง เห็ดย่อยขอนไม้ให้กลับเป็นดิน สายใยอาหารในนาข้าว และสัตว์ที่ปรับตัวให้อยู่ในบ้านของมัน",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["ใครกินใคร"], ["ในทุ่งนา"]],
  heroBody:
    "ตั๊กแตนกินหญ้า กบกินตั๊กแตน แล้วใครกินกบล่ะ เลื่อนลงไปบินสำรวจทุ่งนากับน้องปอแมลงปอกันเลย",
  start: "ไปสำรวจกัน",
  tapHint: "ลองแตะน้องปอ กบ หรือแม่ไก่ดูสิ",
  loading: "กำลังเดินเข้าทุ่งนา",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#chain", label: "โซ่อาหาร" },
    { href: "#eaters", label: "ผู้บริโภค" },
    { href: "#decomposers", label: "ผู้ย่อยสลาย" },
    { href: "#web", label: "สายใยอาหาร" },
    { href: "#homes", label: "การปรับตัว" },
    { href: "#play", label: "ลองเล่น" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    zip: "น้องปอ",
    sun: "แสงแดด",
    grass: "หญ้า",
    producer: "ผู้ผลิต",
    hopper: "ตั๊กแตน",
    frog: "กบ",
    snake: "งู",
    hawk: "เหยี่ยว",
    buffalo: "ควาย",
    plantEater: "กินพืช",
    fly: "แมลงวัน",
    meatEater: "กินสัตว์",
    hen: "แม่ไก่",
    worm: "ไส้เดือน",
    bothEater: "กินทั้งพืชและสัตว์",
    mushroom: "เห็ด",
    decomposer: "ผู้ย่อยสลาย",
    nutrients: "ธาตุอาหาร",
    sapling: "ต้นไม้ต้นใหม่",
    rice: "ต้นข้าว",
    mouse: "หนู",
    fish: "ปลา",
    gills: "เหงือก",
    duck: "เป็ด",
    feet: "ตีนมีพังผืด",
    moth: "ผีเสื้อกลางคืน",
  },
  play: {
    gone: "ใครหายไปจากนา",
    count: "ในนาตอนนี้",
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
  brand: "Who Eats Whom?",
  title: "Who Eats Whom? Food chains and animal homes, for kids",
  description:
    "Fly round the rice fields with Zip the dragonfly. See grass, a grasshopper, a frog, a snake and a hawk link up in a food chain, meet plant eaters, meat eaters and animals that eat both, watch mushrooms turn a log back into soil, follow the food web in a rice paddy, and find out how animals are built for where they live.",
  heroLines: [["Who eats"], ["whom?"]],
  heroBody:
    "A grasshopper eats grass, a frog eats the grasshopper, and who eats the frog? Scroll down and fly round the rice fields with Zip the dragonfly.",
  start: "Let's explore",
  tapHint: "Try tapping Zip, a frog or the hen.",
  loading: "Walking out to the fields",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepsLabel: (title: string) => `Steps in ${title}`,
  goToStep: (i: number) => `Go to step ${i}`,
  fact: "Did you know?",
  navLabel: "Sections",
  nav: [
    { href: "#chain", label: "Food chain" },
    { href: "#eaters", label: "Eaters" },
    { href: "#decomposers", label: "Decomposers" },
    { href: "#web", label: "Food web" },
    { href: "#homes", label: "Homes" },
    { href: "#play", label: "Play" },
  ],
  otherLang: "ไทย",
  otherLangLabel: "อ่านภาษาไทย",
  labels: {
    zip: "Zip",
    sun: "Sunlight",
    grass: "Grass",
    producer: "Producer",
    hopper: "Grasshopper",
    frog: "Frog",
    snake: "Snake",
    hawk: "Hawk",
    buffalo: "Water buffalo",
    plantEater: "Eats plants",
    fly: "Fly",
    meatEater: "Eats animals",
    hen: "Hen",
    worm: "Earthworm",
    bothEater: "Eats both",
    mushroom: "Mushrooms",
    decomposer: "Decomposers",
    nutrients: "Nutrients",
    sapling: "Young tree",
    rice: "Rice",
    mouse: "Mouse",
    fish: "Fish",
    gills: "Gills",
    duck: "Duck",
    feet: "Webbed feet",
    moth: "Moth",
  },
  play: {
    gone: "Who disappears from the paddy?",
    count: "In the paddy now",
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
