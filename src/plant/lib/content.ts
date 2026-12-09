import type { Text } from "./i18n";
import type { KeyName } from "./keys";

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
    id: "team",
    title: { th: "ทีมของต้นไม้", en: "Meet the team" },
    intro: {
      th: "ต้นทานตะวันต้นนี้ปลูกในกระบะกระจก เราจึงมองเห็นรากใต้ดินด้วย ต้นไม้มีหลายส่วน แต่ละส่วนมีหน้าที่ของตัวเอง",
      en: "This sunflower grows in a glass-sided box, so you can see its roots under the soil too. A plant has several parts, and each has its own job.",
    },
    steps: [
      {
        key: "parts",
        title: { th: "ราก ลำต้น ใบ ดอก", en: "Roots, stem, leaves, flower" },
        body: {
          th: "รากอยู่ใต้ดิน ลำต้นตั้งตรงขึ้นมา ใบแผ่ออกรับแดด และดอกบานอยู่ที่ยอด ต้นไม้ส่วนใหญ่มีส่วนเหล่านี้เหมือนกัน",
          en: "The roots are under the soil, the stem stands up tall, the leaves spread out in the sun, and the flower opens at the top. Most plants have these same parts.",
        },
      },
      {
        key: "together",
        title: { th: "ส่งต่อกันเป็นทีม", en: "Passing things along" },
        body: {
          th: "น้ำเดินทางจากรากขึ้นไปตามลำต้นถึงใบ ส่วนอาหารที่ใบทำได้ถูกส่งลงมาเลี้ยงทุกส่วน แม้แต่รากใต้ดิน ขาดส่วนไหนไป ต้นไม้ก็อยู่ไม่ได้",
          en: "Water travels from the roots up the stem to the leaves, and the food the leaves make is sent back down to every part, even the roots under the soil. Without any one part, the plant can't live.",
        },
      },
    ],
    fact: {
      th: "ต้นทานตะวันที่สูงที่สุดในโลกสูงกว่า 9 เมตร สูงกว่าบ้าน 2 ชั้นเสียอีก",
      en: "The tallest sunflower ever grown was over 9 metres tall, taller than a two-storey house.",
    },
  },
  {
    id: "roots",
    title: { th: "ราก", en: "Roots" },
    intro: {
      th: "รากชอนไชลงไปในดิน คอยยึดต้นไม้ไว้ และดูดน้ำกับแร่ธาตุจากดินขึ้นมา",
      en: "Roots grow down into the soil. They hold the plant in place and drink up water and minerals from the soil.",
    },
    steps: [
      {
        key: "hold",
        title: { th: "รากยึดต้นไว้", en: "Roots hold on" },
        body: {
          th: "ลมจากพัดลมพัดต้นทานตะวันจนเอน แต่รากที่แผ่ไปทั่วดินยึดต้นไว้แน่น ต้นจึงโยกไปมาแล้วกลับมาตั้งตรง ไม่ล้ม",
          en: "The fan's wind pushes the sunflower over, but its roots spread through the soil and hold on tight. So it sways and springs back up instead of falling over.",
        },
      },
      {
        key: "drink",
        title: { th: "รากดูดน้ำ", en: "Roots drink" },
        body: {
          th: "พอรดน้ำ น้ำจะซึมลงไปในดิน รากมีขนรากเล็กๆ จำนวนมากคอยดูดน้ำเข้าไป แล้วส่งขึ้นไปตามลำต้น",
          en: "When you water the plant, the water soaks down into the soil. Roots are covered in tiny root hairs that soak it up and send it on up the stem.",
        },
      },
    ],
    fact: {
      th: "แครอท หัวไชเท้า และมันเทศ คือรากที่เรากินได้ รากพวกนี้อ้วนเพราะเก็บอาหารสำรองไว้ให้ต้น",
      en: "Carrots, radishes and sweet potatoes are roots we eat. They are fat because they store food for the plant.",
    },
  },
  {
    id: "stem",
    title: { th: "ลำต้น", en: "The stem" },
    intro: {
      th: "ลำต้นชูใบและดอกขึ้นไปรับแสง และเป็นเหมือนท่อ ส่งน้ำจากรากขึ้นไป และส่งอาหารจากใบลงมา",
      en: "The stem holds the leaves and flowers up to the light. It's also like a pipe: it carries water up from the roots and food down from the leaves.",
    },
    steps: [
      {
        key: "pipe",
        title: { th: "ท่อส่งน้ำ", en: "A pipe for water" },
        body: {
          th: "ปักดอกไม้สีขาวไว้ในน้ำสีฟ้ากับน้ำสีแดง ก้านดอกดูดน้ำสีขึ้นไปจนถึงกลีบ ผ่านไปสักพักกลีบดอกก็เปลี่ยนสีตามน้ำ",
          en: "Stand white flowers in blue water and red water. Their stems draw the coloured water all the way up to the petals, and after a while the petals change colour.",
        },
      },
      {
        key: "reach",
        title: { th: "ชูใบเข้าหาแสง", en: "Reaching for the light" },
        body: {
          th: "ต้นถั่วในกระถางเอนลำต้นไปทางที่มีแสง พอหมุนกระถางกลับด้าน ลำต้นจะค่อยๆ โค้งกลับไปหาแสงอีก เพราะใบต้องได้รับแสงแดด",
          en: "The bean plant in the pot leans towards the light. Turn the pot round and the stem slowly bends back towards the light, because the leaves need sunlight.",
        },
      },
    ],
    fact: {
      th: "ไผ่บางชนิดโตเร็วมาก สูงขึ้นได้เกือบ 1 เมตรในวันเดียว",
      en: "Some kinds of bamboo grow so fast they can get almost a metre taller in a single day.",
    },
  },
  {
    id: "leaves",
    title: { th: "ใบ", en: "Leaves" },
    intro: {
      th: "ใบเป็นเหมือนห้องครัวของต้นไม้ ใบใช้แสงแดดเปลี่ยนน้ำกับอากาศให้กลายเป็นอาหาร",
      en: "Leaves are the plant's kitchen. They use sunlight to turn water and air into food.",
    },
    steps: [
      {
        key: "kitchen",
        title: { th: "ใบทำอาหาร", en: "Leaves make food" },
        body: {
          th: "ใบรับแสงแดด รับน้ำที่ส่งมาจากราก และรับแก๊สคาร์บอนไดออกไซด์จากอากาศ แล้วทำเป็นน้ำตาลซึ่งเป็นอาหารของต้นไม้ พร้อมปล่อยแก๊สออกซิเจนที่เราใช้หายใจออกมา เรียกว่าการสังเคราะห์ด้วยแสง",
          en: "A leaf takes in sunlight, water from the roots and carbon dioxide from the air, and makes sugar, the plant's food. It lets out oxygen, the gas we breathe. This is called photosynthesis.",
        },
      },
      {
        key: "dark",
        title: { th: "ไม่มีแสง ทำอาหารไม่ได้", en: "No light, no food" },
        body: {
          th: "ต้นถั่วสองต้นนี้ปลูกวันเดียวกัน ต้นที่อยู่กลางแดดเขียวและแข็งแรง ต้นที่อยู่ในตู้มืดซีดเหลือง ผอม และลำต้นยืดยาวเพื่อหาแสง",
          en: "These two bean plants were sown on the same day. The one in the sun is green and strong. The one kept in a dark cupboard is pale yellow and thin, and has stretched up tall looking for light.",
        },
      },
    ],
    fact: {
      th: "ใบไม้มีสีเขียวเพราะมีสารสีเขียวชื่อคลอโรฟิลล์ ซึ่งคอยรับแสงแดดมาใช้ทำอาหาร",
      en: "Leaves are green because they contain a green substance called chlorophyll, which catches sunlight for making food.",
    },
  },
  {
    id: "flower",
    title: { th: "ดอก ผล และเมล็ด", en: "Flowers, fruit and seeds" },
    intro: {
      th: "ดอกคือจุดเริ่มต้นของต้นไม้ต้นใหม่ ดอกจะกลายเป็นผล และในผลมีเมล็ด",
      en: "Flowers are where new plants begin. A flower turns into a fruit, and inside the fruit are seeds.",
    },
    steps: [
      {
        key: "pollen",
        title: { th: "ผึ้งช่วยพาละอองเรณู", en: "Bees carry pollen" },
        body: {
          th: "น้องผึ้งบินมาเกาะดอกมะเขือเทศ ละอองเรณูสีเหลืองติดขนปุยๆ ของผึ้ง พอบินไปเกาะอีกดอก ละอองเรณูก็หล่นติดดอกนั้น เรียกว่าการถ่ายละอองเรณู",
          en: "Bumble lands on a tomato flower and yellow pollen sticks to her fuzzy body. When she visits the next flower, some of it rubs off there. This is called pollination.",
        },
      },
      {
        key: "fruit",
        title: { th: "ดอกกลายเป็นผล", en: "The flower becomes a fruit" },
        body: {
          th: "หลังถ่ายละอองเรณูแล้ว กลีบดอกจะร่วง โคนดอกพองโตขึ้นเป็นมะเขือเทศลูกเล็กสีเขียว แล้วค่อยๆ โตและสุกเป็นสีแดง ผ่าดูข้างในจะเห็นเมล็ดเต็มไปหมด",
          en: "After pollination the petals fall off and the bottom of the flower swells into a small green tomato. It grows and ripens to red. Cut it open and it's full of seeds.",
        },
      },
      {
        key: "sprout",
        title: { th: "เมล็ดงอกเป็นต้นใหม่", en: "A seed grows a new plant" },
        body: {
          th: "เมล็ดที่ได้น้ำและอากาศจะงอก รากงอกออกมาก่อนแล้วชอนลงข้างล่าง จากนั้นยอดอ่อนจึงชูขึ้นข้างบน และคลี่ใบคู่แรกออกรับแสง กลายเป็นต้นไม้ต้นใหม่",
          en: "Given water and air, a seed sprouts. First a root pokes out and grows down, then a shoot climbs up and opens its first pair of leaves to the light. A new plant has begun.",
        },
      },
    ],
    fact: {
      th: "มะพร้าวคือเมล็ดขนาดยักษ์ ลอยน้ำข้ามทะเลไปงอกบนเกาะอื่นได้",
      en: "A coconut is a giant seed. It can float across the sea and sprout on another island.",
    },
    note: {
      th: "ผึ้งต่อยได้ ถ้าผึ้งบินมาใกล้ ให้อยู่นิ่งๆ แล้วค่อยๆ เดินออกมา อย่าตีผึ้ง",
      en: "Bees can sting. If one comes near, stay calm and walk slowly away. Never swat it.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const LIGHTS = ["sun", "shade", "dark"] as const;
export type LightId = (typeof LIGHTS)[number];
export const WATERS = ["dry", "right", "soggy"] as const;
export type WaterId = (typeof WATERS)[number];

/** Where the pot can stand. */
export const LIGHT: Record<LightId, { name: Text }> = {
  sun: { name: { th: "กลางแดด", en: "In the sun" } },
  shade: { name: { th: "ในร่ม", en: "In the shade" } },
  dark: { name: { th: "ในกล่องมืด", en: "In a dark box" } },
};

/** How much it is watered. */
export const WATER: Record<WaterId, { name: Text }> = {
  dry: { name: { th: "ไม่รดน้ำเลย", en: "No water" } },
  right: { name: { th: "รดพอดีทุกวัน", en: "A little every day" } },
  soggy: { name: { th: "รดจนน้ำขัง", en: "Soaking wet" } },
};

type Outcome = { verdict: Text; why: Text };

/** Too little or too much water spoils the bean whatever its light; with just enough, the light decides. */
const OUTCOMES = {
  dry: {
    verdict: { th: "เหี่ยวเฉา", en: "Wilted" },
    why: {
      th: "ดินแห้ง รากไม่มีน้ำให้ดูด ต้นจึงเหี่ยวและใบห้อยลง",
      en: "The soil is dry, so the roots have no water to drink. The plant wilts and its leaves droop.",
    },
  },
  soggy: {
    verdict: { th: "ใบเหลือง รากเน่า", en: "Yellow leaves, rotting roots" },
    why: {
      th: "น้ำขังจนดินแฉะ รากไม่ได้อากาศหายใจและเริ่มเน่า ใบจึงเหลือง",
      en: "Water fills every gap in the soil, so the roots can't get air and start to rot. The leaves turn yellow.",
    },
  },
  sun: {
    verdict: { th: "โตสวย ใบเขียว", en: "Green and strong" },
    why: {
      th: "ได้ทั้งแสงแดดและน้ำพอดี ใบทำอาหารได้เต็มที่ ต้นจึงโตเร็วและแข็งแรง",
      en: "With sunshine and just enough water, the leaves make plenty of food, so the plant grows fast and strong.",
    },
  },
  shade: {
    verdict: { th: "เขียว แต่โตช้า", en: "Green, but slower" },
    why: {
      th: "ในร่มมีแสงน้อย ใบทำอาหารได้น้อยลง ต้นจึงยังเขียวแต่โตช้ากว่า",
      en: "There's less light in the shade, so the leaves make less food. The plant stays green but grows more slowly.",
    },
  },
  dark: {
    verdict: { th: "ซีด ผอม ยืดยาว", en: "Pale, thin and tall" },
    why: {
      th: "ในกล่องมืดไม่มีแสง ใบทำอาหารไม่ได้ ต้นจึงซีดเหลือง ผอม และยืดยาวขึ้นเพื่อหาแสง",
      en: "There's no light in the box, so the leaves can't make food. The plant turns pale and thin, and stretches up looking for light.",
    },
  },
} satisfies Record<string, Outcome>;

/** What a week does to the bean: with just enough water the light decides, otherwise the water does. */
export function outcome(light: LightId, water: WaterId): Outcome {
  return water === "right" ? OUTCOMES[light] : OUTCOMES[water];
}

export const PLAY = {
  title: { th: "ลองปลูกเอง", en: "Grow one yourself" },
  intro: {
    th: "ต้นถั่วต้นนี้เพิ่งงอก เลือกที่ตั้งกระถางกับปริมาณน้ำ แล้วดูว่าผ่านไปหนึ่งสัปดาห์ ต้นถั่วจะเป็นอย่างไร",
    en: "This bean has just sprouted. Choose where its pot stands and how much water it gets, then see how it looks a week later.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าแต่ละส่วนของต้นไม้ทำหน้าที่อะไร",
    en: "How much do you remember about a plant's team?",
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
    q: {
      th: "ส่วนไหนของต้นไม้ดูดน้ำจากดิน",
      en: "Which part of a plant takes in water from the soil?",
    },
    choices: [
      { th: "ใบ", en: "The leaves" },
      { th: "ราก", en: "The roots" },
      { th: "ดอก", en: "The flowers" },
    ],
    answer: 1,
    why: {
      th: "รากมีขนรากเล็กๆ คอยดูดน้ำและแร่ธาตุจากดิน แล้วส่งขึ้นไปตามลำต้น",
      en: "Roots have tiny root hairs that soak up water and minerals from the soil and send them up the stem.",
    },
  },
  {
    q: {
      th: "ใบต้องใช้อะไรในการทำอาหาร",
      en: "What do leaves need to make food?",
    },
    choices: [
      { th: "แสงแดด น้ำ และอากาศ", en: "Sunlight, water and air" },
      { th: "ดินกับก้อนหิน", en: "Soil and stones" },
      { th: "ความมืดกับความเย็น", en: "Darkness and cold" },
    ],
    answer: 0,
    why: {
      th: "ใบใช้แสงแดดเปลี่ยนน้ำกับแก๊สคาร์บอนไดออกไซด์จากอากาศให้กลายเป็นน้ำตาล",
      en: "Leaves use sunlight to turn water and carbon dioxide from the air into sugar.",
    },
  },
  {
    q: {
      th: "หลังการถ่ายละอองเรณู ดอกจะกลายเป็นอะไร",
      en: "After pollination, what does a flower turn into?",
    },
    choices: [
      { th: "ราก", en: "A root" },
      { th: "ผล", en: "A fruit" },
      { th: "ใบ", en: "A leaf" },
    ],
    answer: 1,
    why: {
      th: "โคนดอกพองโตขึ้นเป็นผล และในผลมีเมล็ดที่จะงอกเป็นต้นใหม่",
      en: "The bottom of the flower swells into a fruit, with seeds inside that can grow into new plants.",
    },
  },
  {
    q: {
      th: "ต้นถั่วที่โตในตู้มืดจะมีลักษณะอย่างไร",
      en: "What does a bean plant grown in a dark cupboard look like?",
    },
    choices: [
      { th: "เขียวและแข็งแรง", en: "Green and strong" },
      { th: "ซีด ผอม และยืดยาว", en: "Pale, thin and stretched" },
      { th: "มีดอกเต็มต้น", en: "Covered in flowers" },
    ],
    answer: 1,
    why: {
      th: "ไม่มีแสง ใบทำอาหารไม่ได้ ต้นจึงซีดและยืดยาวขึ้นเพื่อหาแสง",
      en: "Without light the leaves can't make food, so it turns pale and stretches up looking for light.",
    },
  },
  {
    q: {
      th: "ผึ้งช่วยต้นไม้อย่างไร",
      en: "How do bees help plants?",
    },
    choices: [
      { th: "รดน้ำให้ต้นไม้", en: "They water them" },
      {
        th: "พาละอองเรณูจากดอกหนึ่งไปอีกดอก",
        en: "They carry pollen from flower to flower",
      },
      { th: "กินใบที่แห้งแล้ว", en: "They eat the dead leaves" },
    ],
    answer: 1,
    why: {
      th: "ละอองเรณูติดตัวผึ้งไปหล่นบนดอกถัดไป ดอกจึงกลายเป็นผลและเมล็ดได้",
      en: "Pollen sticks to the bee and rubs off on the next flower, so the flowers can turn into fruit and seeds.",
    },
  },
];

export const FINALE = {
  title: { th: "ลองเพาะถั่วเขียวดู", en: "Sprout some mung beans" },
  body: {
    th: "วางถั่วเขียวสักหยิบมือบนสำลีชุบน้ำในแก้ว ตั้งไว้ข้างหน้าต่าง และคอยพรมน้ำให้สำลีชื้นอยู่เสมอ อีกไม่กี่วันจะเห็นรากงอกออกมาก่อน ตามด้วยยอดอ่อนและใบคู่แรก",
    en: "Put a few mung beans on damp cotton wool in a cup by a window, and keep the cotton wool damp. In a few days you'll see the roots come out first, then the shoots and the first pair of leaves.",
  },
};
