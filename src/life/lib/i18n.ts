export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

const th = {
  brand: "โตไปเป็นวง",
  title: "โตไปเป็นวง: วัฏจักรชีวิตของสัตว์สำหรับเด็ก",
  description:
    "ดูไก่ ผีเสื้อ และกบในสวน 3 มิติ ตั้งแต่เป็นไข่จนโตเต็มวัยแล้ววนกลับมาเริ่มใหม่ ลองเลื่อนเวลาให้สัตว์โตเอง เรียงขั้นให้ถูก แล้วมาทายกัน",
  /** headline lines, each split into phrases that must not break apart */
  heroLines: [["ทุกชีวิต"], ["โตไปเป็นวง"]],
  heroBody:
    "ไก่ ผีเสื้อ และกบ ล้วนเริ่มจากไข่ใบเล็กๆ แล้วโตขึ้นจนมีลูกของตัวเอง เลื่อนลงไปดูในสวนนี้ว่าแต่ละตัวโตอย่างไร",
  start: "ไปดูกัน",
  tapHint: "ลองแตะไก่ ผีเสื้อ กบ หรือบ่อน้ำดูสิ",
  loading: "กำลังรดน้ำต้นไม้ในสวน",
  stepOf: (i: number, n: number) => `ขั้นที่ ${i} จาก ${n}`,
  stepsLabel: (title: string) => `ขั้นตอนในหัวข้อ${title}`,
  goToStep: (i: number) => `ไปขั้นที่ ${i}`,
  fact: "รู้ไหม",
  navLabel: "หัวข้อ",
  nav: [
    { href: "#chicken", label: "ไก่" },
    { href: "#butterfly", label: "ผีเสื้อ" },
    { href: "#frog", label: "กบ" },
    { href: "#play", label: "ลองเลี้ยง" },
  ],
  otherLang: "EN",
  otherLangLabel: "Read in English",
  labels: {
    coop: "เล้าไก่",
    tree: "ต้นมะนาว",
    pond: "บ่อน้ำ",
    flowers: "แปลงดอกไม้",
  },
  /** what the cycle wheel says about itself to screen readers */
  wheel: (animal: string, stage: string) =>
    `วัฏจักรชีวิตของ${animal} ตอนนี้: ${stage}`,
  wheelAll: (animal: string) => `วัฏจักรชีวิตของ${animal} ครบทั้ง 4 ขั้น`,
  real: {
    tag: "ของจริง",
    open: (stage: string) => `ดูรูปของจริงให้ใหญ่ขึ้น: ${stage}`,
    alt: (stage: string) => `ของจริง: ${stage}`,
    about: (animal: string) => `หน้าตาจริงๆ ของ${animal}ในขั้นนี้`,
    close: "ปิด",
  },
  play: {
    pick: "เลือกสัตว์",
    time: "เลื่อนเวลา",
    now: "ตอนนี้เป็น",
    auto: "ให้โตเอง",
    pause: "หยุด",
  },
  order: {
    prompt: (animal: string) => `${animal}: แตะขั้นที่มาถัดไป`,
    next: (stage: string) => `${stage} ถูกต้อง`,
    wrong: "ยังไม่ใช่ขั้นนี้ ลองใหม่",
    done: "ถูกต้อง ครบวงแล้ว!",
    nextAnimal: "สัตว์ตัวต่อไป",
    finish: "ดูครบทั้ง 3 ตัว",
    allDone: "เก่งมาก เรียงได้ครบทั้ง 3 ตัว!",
    again: "เล่นใหม่",
    slot: (i: number) => `ขั้นที่ ${i}`,
    cards: "ขั้นที่ยังไม่ได้เรียง",
  },
  quiz: {
    correct: "ถูกต้อง!",
    wrong: "ยังไม่ใช่ ลองอีกที",
    score: (s: number, n: number) => `ตอบถูก ${s} จาก ${n} ข้อ`,
    perfect: "เก่งมาก ตอบถูกครบทุกข้อ!",
    reset: "เล่นใหม่",
  },
  skip: "ข้ามไปที่เนื้อหา",
  again: "ดูใหม่ตั้งแต่ต้น",
  madeBy: "ทำโดย",
  moreLessons: "บทเรียนอื่น",
};

export const UI: Record<Lang, typeof th> = {
  th,
  en: {
    brand: "Round and Round We Grow",
    title: "Round and Round We Grow: animal life cycles for kids",
    description:
      "Watch a chicken, a butterfly and a frog grow from an egg to a grown-up and round again, in a 3D garden. Grow one yourself with a time slider, put the stages in order, then try the quiz.",
    heroLines: [["Round and round"], ["we grow"]],
    heroBody:
      "A chicken, a butterfly and a frog all start as a tiny egg and grow up to have young of their own. Scroll down to watch each of them grow in this garden.",
    start: "Let's look",
    tapHint: "Try tapping the chicken, the butterfly, the frog or the pond",
    loading: "Watering the garden",
    stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
    stepsLabel: (title: string) => `Steps in ${title}`,
    goToStep: (i: number) => `Go to step ${i}`,
    fact: "Did you know?",
    navLabel: "Sections",
    nav: [
      { href: "#chicken", label: "Chicken" },
      { href: "#butterfly", label: "Butterfly" },
      { href: "#frog", label: "Frog" },
      { href: "#play", label: "Grow one" },
    ],
    otherLang: "ไทย",
    otherLangLabel: "อ่านเป็นภาษาไทย",
    labels: {
      coop: "Chicken coop",
      tree: "Lime tree",
      pond: "Pond",
      flowers: "Flower bed",
    },
    wheel: (animal: string, stage: string) =>
      `${animal} life cycle, now at: ${stage}`,
    wheelAll: (animal: string) => `${animal} life cycle, all four stages`,
    real: {
      tag: "Real life",
      open: (stage: string) => `See the real thing bigger: ${stage}`,
      alt: (stage: string) => `The real thing: ${stage}`,
      about: (animal: string) =>
        `What a real ${animal.toLowerCase()} looks like at this stage`,
      close: "Close",
    },
    play: {
      pick: "Pick an animal",
      time: "Slide time along",
      now: "Right now",
      auto: "Let it grow",
      pause: "Pause",
    },
    order: {
      prompt: (animal: string) => `${animal}: tap the stage that comes next`,
      next: (stage: string) => `${stage}, that's right`,
      wrong: "Not that one yet, try again",
      done: "That's right, all the way round!",
      nextAnimal: "Next animal",
      finish: "See all three",
      allDone: "Well done, all three in order!",
      again: "Play again",
      slot: (i: number) => `Stage ${i}`,
      cards: "Stages still to place",
    },
    quiz: {
      correct: "That's right!",
      wrong: "Not quite, try again",
      score: (s: number, n: number) => `${s} of ${n} right`,
      perfect: "Brilliant, all of them right!",
      reset: "Play again",
    },
    skip: "Skip to content",
    again: "Watch from the start",
    madeBy: "Made by",
    moreLessons: "More lessons",
  },
};
