import type { Text } from "./i18n";
import type { KeyName } from "./keys";
import { breeze, clockHour, fogAt, landTemp, seaTemp } from "./weather";

export type Step = { key: KeyName; title: Text; body: Text };

export type Section = {
  id: string;
  title: Text;
  intro: Text;
  /** sections told step by step as the reader scrolls */
  steps?: Step[];
  fact?: Text;
  /** small print: safety, or that the picture is simplified */
  note?: Text;
};

export const LESSONS: Section[] = [
  {
    id: "air",
    title: { th: "อากาศอยู่รอบตัว", en: "Air is all around" },
    intro: {
      th: "เรามองไม่เห็นอากาศ แต่อากาศอยู่รอบตัวเราทุกที่ และเมื่ออากาศเคลื่อนที่ เราก็เรียกว่าลม",
      en: "We can't see air, but it's all around us, everywhere. And when air moves, we call it wind.",
    },
    steps: [
      {
        key: "air",
        title: { th: "อากาศต้องการที่อยู่", en: "Air takes up space" },
        body: {
          th: "ลูกบอลชายหาดที่เป่าจนพองตึง ข้างในมีแต่อากาศ อากาศจึงเป็นของจริงที่ต้องการที่อยู่ เพียงแต่ใสจนมองไม่เห็น",
          en: "A beach ball blown up tight has nothing inside but air. So air is real stuff that takes up space. It's just too clear to see.",
        },
      },
      {
        key: "wind",
        title: { th: "ลมคืออากาศที่เคลื่อนที่", en: "Wind is moving air" },
        body: {
          th: "เมื่ออากาศเคลื่อนที่ เราเรียกว่าลม ลมพัดกังหันให้หมุน และพัดถุงลมให้ชี้ไปทางที่ลมพัดไป ลมยิ่งแรง กังหันยิ่งหมุนเร็ว ถุงลมยิ่งตั้งตรง",
          en: "When air moves, we call it wind. Wind spins a pinwheel and blows a windsock so it points the way the wind is going. The stronger the wind, the faster the pinwheel spins and the straighter the windsock flies.",
        },
      },
    ],
    fact: {
      th: "คนเรียกชื่อลมตามทิศที่ลมพัดมา ลมที่พัดมาจากทะเลจึงเรียกว่าลมทะเล ถึงมันจะพัดไปทางบกก็ตาม",
      en: "Winds are named after where they come from. A wind that comes from the sea is a sea breeze, even though it blows towards the land.",
    },
  },
  {
    id: "warm",
    title: { th: "อากาศร้อนลอยขึ้น", en: "Warm air rises" },
    intro: {
      th: "ลมเกิดจากอะไร คำตอบเริ่มที่แสงแดด แดดทำให้ที่บางที่ร้อนกว่าที่อื่น แล้วอากาศก็เริ่มเคลื่อนที่",
      en: "What makes the wind blow? It starts with sunshine. The Sun warms some places more than others, and then the air starts to move.",
    },
    steps: [
      {
        key: "heat",
        title: { th: "แดดเผาทรายจนร้อน", en: "The Sun heats the sand" },
        body: {
          th: "ตอนเที่ยง แดดส่องทรายจนร้อนเท้า ทรายที่ร้อนทำให้อากาศที่อยู่ติดกับมันอุ่นขึ้นด้วย จนเห็นอากาศเหนือพื้นทรายสั่นระยิบ",
          en: "At midday the Sun makes the sand hot enough to burn your feet. The hot sand warms the air just above it, so much that the air over the sand seems to shimmer.",
        },
      },
      {
        key: "rise",
        title: { th: "อากาศร้อนเบากว่า", en: "Warm air is lighter" },
        body: {
          th: "อากาศร้อนขยายตัวจนเบากว่าอากาศเย็นรอบๆ จึงลอยขึ้น บอลลูนลอยได้ก็เพราะหัวเผาทำให้อากาศข้างในร้อน",
          en: "Warm air spreads out and becomes lighter than the cool air around it, so it rises. A hot-air balloon flies because its burner heats the air inside.",
        },
      },
      {
        key: "fill",
        title: { th: "อากาศเย็นไหลเข้าแทนที่", en: "Cool air rushes in" },
        body: {
          th: "เมื่ออากาศร้อนลอยขึ้นไป อากาศเย็นข้างๆ ก็ไหลเข้ามาแทนที่ การไหลของอากาศนี้แหละคือลม ลมจึงพัดจากที่เย็นไปหาที่ร้อนเสมอ",
          en: "As the warm air rises, cooler air from nearby flows in to take its place. That flow of air is wind. So wind always blows from somewhere cooler towards somewhere warmer.",
        },
      },
    ],
    note: {
      th: "ภาพลูกศรในบทนี้เป็นภาพจำลอง ของจริงเรามองไม่เห็นอากาศ แต่เห็นได้จากสิ่งที่ลมพัด",
      en: "The arrows in this lesson are only a picture. In real life you can't see the air, only what it blows.",
    },
  },
  {
    id: "day",
    title: { th: "ลมทะเล", en: "The sea breeze" },
    intro: {
      th: "ที่ชายทะเล บ่ายๆ มักมีลมเย็นพัดจากทะเลเข้าหาฝั่ง เพราะกลางวันพื้นดินร้อนเร็วกว่าน้ำทะเลมาก",
      en: "At the seaside on a sunny afternoon, a cool breeze often blows in off the sea. That's because by day the land warms up much faster than the sea.",
    },
    steps: [
      {
        key: "seaBreeze",
        title: { th: "กลางวัน บนบกร้อนกว่า", en: "By day, the land is warmer" },
        body: {
          th: "แดดเผาพื้นดินจนร้อน แต่น้ำทะเลอุ่นขึ้นช้ากว่า อากาศเหนือพื้นดินจึงร้อนและลอยขึ้น อากาศเย็นเหนือทะเลไหลเข้ามาแทน เกิดเป็นลมทะเลพัดเข้าฝั่ง",
          en: "The Sun bakes the land, but the sea warms up much more slowly. So the air over the land gets warm and rises, and cool air from over the sea flows in to take its place. That's a sea breeze, blowing onto the shore.",
        },
      },
      {
        key: "kite",
        title: { th: "บ่ายนี้เล่นว่าวกัน", en: "Kite time" },
        body: {
          th: "ลมทะเลแรงที่สุดตอนบ่าย เด็กๆ ริมทะเลจึงชอบเล่นว่าวตอนนี้ ว่าวลอยไปทางบก ธงก็สะบัดชี้เข้าฝั่ง",
          en: "The sea breeze blows hardest in the afternoon, which is why children at the beach love flying kites then. The kites fly out over the land, and the flags flap towards the shore.",
        },
      },
    ],
    fact: {
      th: "ลมทะเลทำให้ชายหาดเย็นสบายกว่าในเมืองที่อยู่ห่างทะเล แม้ในวันที่แดดจัดที่สุด",
      en: "The sea breeze keeps the beach cooler than towns further inland, even on the sunniest days.",
    },
  },
  {
    id: "night",
    title: { th: "ลมบก", en: "The land breeze" },
    intro: {
      th: "พอตกค่ำ ทุกอย่างกลับกัน พื้นดินเย็นลงเร็ว แต่น้ำทะเลยังอุ่นอยู่ ลมจึงเปลี่ยนทิศ",
      en: "After dark, everything turns around. The land cools down quickly, but the sea stays warm, so the wind changes direction.",
    },
    steps: [
      {
        key: "landBreeze",
        title: {
          th: "กลางคืน ทะเลอุ่นกว่า",
          en: "At night, the sea is warmer",
        },
        body: {
          th: "กลางคืนพื้นดินคายความร้อนจนเย็นลงเร็ว ส่วนน้ำทะเลเก็บความร้อนไว้ได้นาน อากาศเหนือทะเลจึงอุ่นกว่าและลอยขึ้น อากาศเย็นจากบกไหลออกไปแทน เกิดเป็นลมบกพัดออกจากฝั่ง",
          en: "At night the land loses its heat and cools quickly, while the sea holds on to its warmth for a long time. So the air over the sea is warmer and rises, and cool air from the land flows out to take its place. That's a land breeze, blowing out to sea.",
        },
      },
      {
        key: "boats",
        title: { th: "เรือออกหาปลา", en: "Out to fish" },
        body: {
          th: "สมัยก่อนชาวประมงใช้เรือใบ พวกเขาออกเรือตอนกลางคืนไปกับลมบก แล้วแล่นกลับเข้าฝั่งตอนกลางวันด้วยลมทะเล",
          en: "Long ago fishermen sailed boats with no engines. They set off at night with the land breeze behind them, and sailed home in the daytime on the sea breeze.",
        },
      },
    ],
    fact: {
      th: "ลมบกมักอ่อนกว่าลมทะเล เพราะตอนกลางคืนบกกับทะเลร้อนต่างกันน้อยกว่าตอนกลางวัน",
      en: "A land breeze is usually gentler than a sea breeze, because at night the land and the sea are closer in warmth than they are by day.",
    },
  },
  {
    id: "dawn",
    title: { th: "เช้ามืด", en: "Early morning" },
    intro: {
      th: "ก่อนพระอาทิตย์ขึ้น เป็นเวลาที่อากาศเย็นที่สุดของวัน ลมสงบ และมีของที่เจอได้เฉพาะตอนเช้า",
      en: "Just before sunrise is the coolest time of the day. The wind drops, and there are things you can only find early in the morning.",
    },
    steps: [
      {
        key: "dew",
        title: { th: "น้ำค้าง", en: "Dew" },
        body: {
          th: "ตลอดคืนใบไม้เย็นลงเรื่อยๆ ไอน้ำในอากาศที่สัมผัสใบไม้เย็นๆ จึงกลายเป็นหยดน้ำเกาะอยู่ เรียกว่าน้ำค้าง พอแดดออก น้ำค้างก็ระเหยหายไป",
          en: "All night long the leaves get colder. Water vapour in the air touches the cold leaves and turns into tiny drops of water. That's dew. When the Sun comes up, the dew dries away.",
        },
      },
      {
        key: "fog",
        title: { th: "หมอก", en: "Fog" },
        body: {
          th: "เมื่ออากาศใกล้พื้นเย็นลงมาก ไอน้ำก็กลายเป็นละอองน้ำเล็กๆ ลอยอยู่ต่ำๆ เหมือนเมฆที่ลงมาอยู่ติดพื้น เรียกว่าหมอก แดดสายๆ ทำให้อากาศอุ่นขึ้น หมอกก็ค่อยๆ จางหายไป",
          en: "When the air near the ground gets very cool, water vapour turns into tiny drops that float low down, like a cloud sitting on the ground. That's fog. As the morning Sun warms the air, the fog slowly fades away.",
        },
      },
    ],
    fact: {
      th: "หมอกชอบอยู่ในที่ลุ่มและหุบเขา เพราะอากาศเย็นหนักกว่า จึงไหลลงไปรวมกันอยู่ในที่ต่ำ",
      en: "Fog likes low ground and valleys, because cool air is heavier, so it slides downhill and pools in low places.",
    },
  },
  {
    id: "season",
    title: { th: "ลมประจำฤดู", en: "Winds of the seasons" },
    intro: {
      th: "ลมบกลมทะเลเปลี่ยนทิศทุกวัน แต่ยังมีลมที่ใหญ่กว่านั้นมาก พัดทิศเดียวกันนานหลายเดือน เรียกว่าลมมรสุม",
      en: "Land and sea breezes change every day. But there are much bigger winds that blow the same way for months at a time. They're called monsoons.",
    },
    steps: [
      {
        key: "southwest",
        title: {
          th: "มรสุมตะวันตกเฉียงใต้",
          en: "The southwest monsoon",
        },
        body: {
          th: "ราวเดือนพฤษภาคมถึงตุลาคม ลมพัดมาจากมหาสมุทรทางทิศตะวันตกเฉียงใต้ หอบเอาความชื้นจากทะเลมาด้วย ประเทศไทยจึงมีฝนตกมาก เป็นฤดูฝน",
          en: "From about May to October, the wind blows in from the ocean to the southwest, carrying damp sea air with it. So Thailand gets lots of rain: the rainy season.",
        },
      },
      {
        key: "northeast",
        title: {
          th: "มรสุมตะวันออกเฉียงเหนือ",
          en: "The northeast monsoon",
        },
        body: {
          th: "ราวเดือนพฤศจิกายนถึงกุมภาพันธ์ ลมเปลี่ยนมาพัดจากแผ่นดินใหญ่ทางทิศตะวันออกเฉียงเหนือ ลมนี้เย็นและแห้ง ฟ้าจึงใส อากาศเย็นสบาย เป็นฤดูหนาว",
          en: "From about November to February, the wind turns round and blows from the mainland to the northeast. This wind is cool and dry, so the skies are clear and the air is cool: the cool season.",
        },
      },
    ],
    fact: {
      th: "ลมมรสุมเกิดแบบเดียวกับลมบกลมทะเล แต่ใหญ่กว่ามาก คือระหว่างทั้งทวีปกับทั้งมหาสมุทร และเปลี่ยนทิศตามฤดูแทนที่จะเปลี่ยนทุกวัน",
      en: "A monsoon works like a land or sea breeze, only far bigger: between a whole continent and a whole ocean, and it turns round with the seasons instead of every day.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const PLAY_HOURS = [6, 11, 15, 20, 23] as const;
export type PlayHour = (typeof PLAY_HOURS)[number];

/** What each time of day is called. */
export const HOUR_NAME: Record<PlayHour, Text> = {
  6: { th: "เช้ามืด", en: "Dawn" },
  11: { th: "สาย", en: "Morning" },
  15: { th: "บ่าย", en: "Afternoon" },
  20: { th: "หัวค่ำ", en: "Evening" },
  23: { th: "กลางคืน", en: "Night" },
};

/** The clock time, as it is written in each language. */
export const clock = (h: number): Text => {
  const c = Math.round(clockHour(h));
  return {
    th: `${String(c).padStart(2, "0")}.00 น.`,
    en: `${c % 12 === 0 ? 12 : c % 12} ${c < 12 ? "am" : "pm"}`,
  };
};

/** What the reader sees at the hour they picked, and why. */
export function result(hour: PlayHour) {
  const land = landTemp(hour);
  const sea = seaTemp(hour);
  const wind = breeze(hour);
  const fog = fogAt(hour) > 0.5;
  const kind: "sea" | "land" | "calm" =
    wind > 0.25 ? "sea" : wind < -0.25 ? "land" : "calm";
  const verdict: Text =
    kind === "sea"
      ? { th: "ลมทะเลพัดเข้าฝั่ง", en: "A sea breeze blows in" }
      : kind === "land"
        ? { th: "ลมบกพัดออกทะเล", en: "A land breeze blows out" }
        : { th: "ลมสงบ", en: "Hardly any wind" };
  const why: Text =
    kind === "sea"
      ? {
          th: "พื้นดินร้อนกว่าทะเล อากาศเหนือบกจึงลอยขึ้น อากาศเย็นจากทะเลไหลเข้ามาแทน",
          en: "The land is warmer than the sea, so the air over the land rises and cool sea air flows in.",
        }
      : kind === "land"
        ? {
            th: "ทะเลอุ่นกว่าพื้นดิน อากาศเหนือทะเลจึงลอยขึ้น อากาศเย็นจากบกไหลออกไปแทน",
            en: "The sea is warmer than the land, so the air over the sea rises and cool air from the land flows out.",
          }
        : {
            th: "บกกับทะเลร้อนพอๆ กัน อากาศจึงไม่ค่อยเคลื่อนที่ ลมกำลังจะเปลี่ยนทิศ",
            en: "The land and the sea are about as warm as each other, so the air hardly moves. The wind is about to turn round.",
          };
  const extra: Text | null = fog
    ? {
        th: "อากาศเย็นที่สุดของวัน มีหมอกลอยต่ำและน้ำค้างเกาะใบไม้",
        en: "It's the coolest time of day: fog hangs low and dew covers the leaves.",
      }
    : null;
  return { land, sea, wind, kind, verdict, why, extra };
}

export const PLAY = {
  title: { th: "หมุนเวลาดูลม", en: "Turn the day" },
  intro: {
    th: "เลือกเวลาของวัน แล้วดูว่าพื้นดินกับทะเลร้อนแค่ไหน ลมพัดไปทางไหน และชายหาดเป็นอย่างไร",
    en: "Pick a time of day, then see how warm the land and the sea are, which way the wind blows, and what the beach looks like.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าลมพัดมาจากไหน",
    en: "How much do you remember about the wind?",
  },
};

export type Question = {
  q: Text;
  choices: Text[];
  answer: number;
  why: Text;
};

export const QUIZ: Question[] = [
  {
    q: { th: "ลมคืออะไร", en: "What is wind?" },
    choices: [
      { th: "อากาศที่เคลื่อนที่", en: "Moving air" },
      { th: "ไอน้ำในเมฆ", en: "Water vapour in clouds" },
      { th: "เสียงของต้นไม้", en: "The sound trees make" },
    ],
    answer: 0,
    why: {
      th: "อากาศอยู่รอบตัวเรา เมื่ออากาศเคลื่อนที่ เราเรียกว่าลม",
      en: "Air is all around us. When it moves, we call it wind.",
    },
  },
  {
    q: {
      th: "อากาศร้อนกับอากาศเย็น อะไรลอยขึ้น",
      en: "Which rises, warm air or cool air?",
    },
    choices: [
      { th: "อากาศเย็น", en: "Cool air" },
      { th: "อากาศร้อน", en: "Warm air" },
      { th: "ลอยขึ้นพอๆ กัน", en: "Both the same" },
    ],
    answer: 1,
    why: {
      th: "อากาศร้อนขยายตัวและเบากว่า จึงลอยขึ้น อากาศเย็นไหลเข้ามาแทนที่",
      en: "Warm air spreads out and is lighter, so it rises, and cool air flows in underneath.",
    },
  },
  {
    q: {
      th: "ตอนบ่ายที่ชายทะเล ลมมักพัดไปทางไหน",
      en: "On a sunny afternoon at the beach, which way does the breeze usually blow?",
    },
    choices: [
      { th: "จากบกออกไปทะเล", en: "From the land out to sea" },
      { th: "จากทะเลเข้าหาฝั่ง", en: "From the sea onto the land" },
      { th: "ขึ้นตรงๆ สู่ท้องฟ้า", en: "Straight up into the sky" },
    ],
    answer: 1,
    why: {
      th: "กลางวันพื้นดินร้อนกว่าทะเล อากาศเย็นจากทะเลจึงพัดเข้าฝั่ง เรียกว่าลมทะเล",
      en: "By day the land is warmer than the sea, so cool sea air blows onto the shore: a sea breeze.",
    },
  },
  {
    q: {
      th: "ทำไมกลางคืนจึงเกิดลมบก",
      en: "Why is there a land breeze at night?",
    },
    choices: [
      {
        th: "พื้นดินเย็นลงเร็วกว่าน้ำทะเล",
        en: "The land cools down faster than the sea",
      },
      { th: "ดวงจันทร์ดึงลมออกไป", en: "The Moon pulls the wind out" },
      { th: "คลื่นพัดอากาศไป", en: "The waves push the air" },
    ],
    answer: 0,
    why: {
      th: "กลางคืนทะเลอุ่นกว่าบก อากาศเหนือทะเลลอยขึ้น อากาศเย็นจากบกจึงไหลออกไปแทน",
      en: "At night the sea is warmer than the land, so the air over the sea rises and cool land air flows out.",
    },
  },
  {
    q: {
      th: "หมอกและน้ำค้างมักเกิดตอนไหน",
      en: "When do fog and dew usually form?",
    },
    choices: [
      { th: "ตอนเที่ยงที่แดดจัด", en: "At noon, in bright sunshine" },
      { th: "ตอนบ่ายที่ลมแรง", en: "In the afternoon, when it's windy" },
      { th: "ตอนเช้ามืดที่อากาศเย็น", en: "Early in the morning, when it's cool" },
    ],
    answer: 2,
    why: {
      th: "เช้ามืดเป็นเวลาที่อากาศเย็นที่สุด ไอน้ำจึงกลายเป็นละอองน้ำเป็นหมอก และเกาะใบไม้เป็นน้ำค้าง",
      en: "Early morning is the coolest time of day, so water vapour turns into tiny drops: fog in the air, and dew on the leaves.",
    },
  },
  {
    q: {
      th: "ลมมรสุมตะวันตกเฉียงใต้ทำให้ประเทศไทยเป็นอย่างไร",
      en: "What does the southwest monsoon bring to Thailand?",
    },
    choices: [
      { th: "ฤดูหนาวที่ฟ้าใส", en: "A cool season with clear skies" },
      { th: "ฤดูฝนที่ฝนตกมาก", en: "A rainy season with lots of rain" },
      { th: "หิมะตก", en: "Snow" },
    ],
    answer: 1,
    why: {
      th: "ลมนี้พัดมาจากมหาสมุทร หอบความชื้นมาด้วย จึงทำให้ฝนตกมาก",
      en: "It blows in from the ocean, carrying damp air, so it brings lots of rain.",
    },
  },
];

export const FINALE = {
  title: { th: "ลองสังเกตลม", en: "Go wind-watching" },
  body: {
    th: "ลองทำกังหันกระดาษหรือผูกริบบิ้นไว้ที่ไม้ แล้วสังเกตทุกเช้า เที่ยง และเย็นว่าลมพัดไปทางไหน แรงแค่ไหน ถ้าได้ไปทะเล ลองดูว่าตอนบ่ายกับตอนค่ำลมเปลี่ยนทิศจริงไหม",
    en: "Make a paper pinwheel or tie a ribbon to a stick, and check it every morning, noon and evening: which way is the wind blowing, and how hard? If you go to the beach, see whether the wind really turns round between the afternoon and the night.",
  },
};
