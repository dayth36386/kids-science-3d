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
    id: "chain",
    title: { th: "โซ่อาหาร", en: "A food chain" },
    intro: {
      th: "ในทุ่งหญ้าข้างนา ทุกชีวิตต้องกินอาหาร พลังงานจากอาหารจึงถูกส่งต่อจากตัวหนึ่งไปอีกตัว ต่อกันเป็นโซ่ยาว",
      en: "In the meadow by the rice fields, everything that lives needs food. The energy in food passes from one living thing to the next, link by link, like a chain.",
    },
    steps: [
      {
        key: "grass",
        title: { th: "ทุกอย่างเริ่มที่พืช", en: "It starts with plants" },
        body: {
          th: "หญ้าใช้แสงแดดทำอาหารเองได้ จึงเรียกว่าผู้ผลิต สัตว์ทำอาหารเองไม่ได้ ต้องกินพืชหรือกินสัตว์ตัวอื่น จึงเรียกว่าผู้บริโภค",
          en: "Grass makes its own food from sunlight, so it's called a producer. Animals can't make their own food. They have to eat plants or other animals, so they're called consumers.",
        },
      },
      {
        key: "chain",
        title: { th: "ใครกินใคร", en: "Who eats whom" },
        body: {
          th: "ตั๊กแตนกินหญ้า กบกินตั๊กแตน งูกินกบ แล้วเหยี่ยวก็กินงู ลูกศรชี้จากอาหารไปหาผู้กิน บอกว่าพลังงานส่งต่อไปทางไหน",
          en: "The grasshopper eats the grass, the frog eats the grasshopper, the snake eats the frog, and the hawk eats the snake. Each arrow points from the food to whoever eats it, showing which way the energy goes.",
        },
      },
    ],
    fact: {
      th: "ตาของเหยี่ยวคมกว่าตาคนหลายเท่า มันจึงมองเห็นหนูตัวเล็กๆ ในหญ้าได้จากบนฟ้า",
      en: "A hawk's eyes are several times sharper than ours, so it can spot a little mouse in the grass from high in the sky.",
    },
  },
  {
    id: "eaters",
    title: { th: "ผู้บริโภค", en: "Eaters" },
    intro: {
      th: "สัตว์แต่ละชนิดกินอาหารไม่เหมือนกัน บางตัวกินแต่พืช บางตัวกินแต่สัตว์ และบางตัวกินทั้งสองอย่าง",
      en: "Animals don't all eat the same things. Some eat only plants, some eat only animals, and some eat both.",
    },
    steps: [
      {
        key: "herb",
        title: { th: "สัตว์กินพืช", en: "Plant eaters" },
        body: {
          th: "ควายเล็มหญ้าทั้งวัน ฟันกรามแบนๆ ของมันเหมาะกับการบดหญ้าให้ละเอียด ตั๊กแตนก็กินแต่ใบหญ้าใบไม้เหมือนกัน",
          en: "The water buffalo grazes all day. Its wide, flat back teeth are just right for grinding up grass. Grasshoppers eat only leaves and grass too.",
        },
      },
      {
        key: "meat",
        title: { th: "สัตว์กินสัตว์", en: "Meat eaters" },
        body: {
          th: "กบนั่งนิ่งๆ รอจนแมลงบินมาใกล้ แล้วตวัดลิ้นยาวเหนียวๆ ออกไปจับกินในพริบตา กบไม่กินพืชเลย",
          en: "The frog sits very still until an insect comes close, then flicks out its long, sticky tongue and catches it in a blink. Frogs don't eat plants at all.",
        },
      },
      {
        key: "both",
        title: { th: "กินทั้งพืชและสัตว์", en: "Eaters of both" },
        body: {
          th: "แม่ไก่จิกกินทั้งเมล็ดข้าวและไส้เดือน คนเราก็กินทั้งผักและเนื้อสัตว์เหมือนกัน",
          en: "The hen pecks up rice grains and earthworms alike. We eat both too: vegetables and meat.",
        },
      },
    ],
    fact: {
      th: "ควายตัวหนึ่งกินหญ้าสดได้วันละราว 30 กิโลกรัม หนักพอๆ กับเด็กหนึ่งคน",
      en: "A water buffalo can eat about 30 kilograms of fresh grass a day, about as heavy as a child.",
    },
  },
  {
    id: "decomposers",
    title: { th: "ผู้ย่อยสลาย", en: "Decomposers" },
    intro: {
      th: "เมื่อใบไม้ร่วงหรือต้นไม้ล้มตาย ซากของมันไม่ได้หายไปเฉยๆ ผู้ย่อยสลายคอยย่อยมันจนกลับกลายเป็นดิน",
      en: "When leaves fall or a tree dies, it doesn't just vanish. Decomposers break it down until it turns back into soil.",
    },
    steps: [
      {
        key: "rot",
        title: { th: "เห็ดกับรา", en: "Mushrooms and mould" },
        body: {
          th: "เห็ดขึ้นบนขอนไม้ที่ล้มอยู่ ราขึ้นบนใบไม้ที่ร่วงหล่น พวกมันค่อยๆ ย่อยไม้และใบไม้จนเปื่อยยุ่ยและแตกเป็นชิ้นเล็กๆ",
          en: "Mushrooms grow on the fallen log, and mould grows on the dead leaves. Bit by bit they break the wood and leaves down until they're soft and crumbly.",
        },
      },
      {
        key: "loop",
        title: { th: "กลับคืนสู่ดิน", en: "Back to the soil" },
        body: {
          th: "สิ่งที่ถูกย่อยกลายเป็นธาตุอาหารอยู่ในดิน รากของต้นไม้ดูดไปใช้ได้อีก โซ่อาหารจึงวนกลับมาเริ่มที่พืชใหม่อีกครั้ง",
          en: "What they break down becomes nutrients in the soil, and the roots of plants take them up again. So the food chain comes round in a circle, back to the plants.",
        },
      },
    ],
    fact: {
      th: "เห็ดที่เราเห็นเป็นแค่ส่วนเล็กๆ ใต้ดินและในเนื้อไม้ยังมีเส้นใยของมันแผ่ไปทั่ว",
      en: "The mushroom you see is only a small part. Under the ground and inside the wood, its fine threads spread out a long way.",
    },
  },
  {
    id: "web",
    title: { th: "สายใยอาหาร", en: "A food web" },
    intro: {
      th: "ในนาข้าวจริงๆ สัตว์ตัวหนึ่งกินอาหารได้หลายอย่าง และถูกสัตว์ได้หลายชนิดกิน โซ่อาหารหลายเส้นจึงสานกันเป็นสายใย",
      en: "In a real rice paddy, an animal eats more than one kind of food, and more than one kind of animal eats it. Lots of food chains weave together into a web.",
    },
    steps: [
      {
        key: "web",
        title: {
          th: "โซ่หลายเส้นสานกัน",
          en: "Many chains, woven together",
        },
        body: {
          th: "หนูกินข้าว ตั๊กแตนก็กินข้าว กบกินตั๊กแตน งูกินทั้งหนูและกบ ส่วนเหยี่ยวกินทั้งงูและหนู ลองไล่ตามเส้นดูว่าพลังงานจากต้นข้าวไปถึงใครได้บ้าง",
          en: "Mice eat rice, and so do grasshoppers. Frogs eat grasshoppers, snakes eat both mice and frogs, and the hawk eats snakes and mice. Follow the lines and see who the energy in the rice can reach.",
        },
      },
      {
        key: "balance",
        title: { th: "ถ้ากบหายไป", en: "If the frogs disappear" },
        body: {
          th: "ไม่มีกบคอยกินตั๊กแตน ตั๊กแตนก็เพิ่มขึ้นเรื่อยๆ จนกัดกินต้นข้าวเสียหาย ทุกชีวิตในสายใยเกี่ยวข้องกันหมด ขาดตัวหนึ่งไป ตัวอื่นก็เดือดร้อน",
          en: "With no frogs to eat them, the grasshoppers multiply until they chew the rice to pieces. Everything in the web is connected: lose one, and the others feel it.",
        },
      },
    ],
    fact: {
      th: "ชาวนาบางแห่งปล่อยเป็ดลงนา ให้เป็ดช่วยกินแมลงและหอยที่มากัดกินต้นข้าว",
      en: "Some farmers let ducks into their rice paddies, so the ducks eat the insects and snails that would eat the rice.",
    },
  },
  {
    id: "homes",
    title: { th: "การปรับตัว", en: "Built for home" },
    intro: {
      th: "สัตว์แต่ละชนิดมีร่างกายที่เหมาะกับที่อยู่ของมัน ช่วยให้หากินและเอาตัวรอดได้ เรียกว่าการปรับตัว",
      en: "Every animal has a body that suits the place it lives, so it can find food and stay safe there. This is called adaptation.",
    },
    steps: [
      {
        key: "pond",
        title: { th: "อยู่ในน้ำ", en: "Living in water" },
        body: {
          th: "ปลามีครีบไว้ว่ายน้ำ และมีเหงือกไว้หายใจใต้น้ำ เป็ดมีพังผืดระหว่างนิ้วเท้า ใช้พุ้ยน้ำได้เหมือนไม้พาย",
          en: "The fish has fins for swimming and gills for breathing underwater. The duck has skin stretched between its toes, so its feet push through the water like paddles.",
        },
      },
      {
        key: "hide",
        title: { th: "สีกลมกลืน", en: "Hiding in plain sight" },
        body: {
          th: "ตั๊กแตนสีเขียวเกาะอยู่บนใบหญ้า ผีเสื้อกลางคืนสีน้ำตาลเกาะอยู่บนเปลือกไม้ สีตัวที่กลมกลืนกับที่เกาะทำให้ผู้ล่ามองหาได้ยาก",
          en: "A green grasshopper sits on a blade of grass, and a brown moth rests on tree bark. Colours that match where they sit make them hard for hunters to spot.",
        },
      },
    ],
    fact: {
      th: "ปลาหายใจด้วยเหงือก ซึ่งดึงออกซิเจนที่ละลายอยู่ในน้ำออกมาใช้",
      en: "Fish breathe with their gills, which take the oxygen that is dissolved in the water.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

/** Who disappears from the paddy, if anyone. */
export const GONE = ["none", "hoppers", "frogs", "snakes"] as const;
export type GoneId = (typeof GONE)[number];

/** How many of each live in the paddy, and how well the rice grows (1 is a good crop). */
export type Counts = {
  hoppers: number;
  frogs: number;
  snakes: number;
  rice: number;
};

export const PICKS: Record<
  GoneId,
  { name: Text; counts: Counts; verdict: Text; why: Text }
> = {
  none: {
    name: { th: "ไม่มีใครหายไป", en: "Nobody" },
    counts: { hoppers: 6, frogs: 3, snakes: 1, rice: 1 },
    verdict: { th: "สมดุลดี", en: "In balance" },
    why: {
      th: "ทุกตัวมีอาหารพอดี ต้นข้าวงาม ตั๊กแตน กบ และงูมีจำนวนพอเหมาะ",
      en: "Everyone has just enough to eat. The rice grows well, and there are just enough grasshoppers, frogs and snakes.",
    },
  },
  hoppers: {
    name: { th: "ตั๊กแตน", en: "Grasshoppers" },
    counts: { hoppers: 0, frogs: 1, snakes: 1, rice: 1.08 },
    verdict: { th: "กบหิว", en: "Hungry frogs" },
    why: {
      th: "ไม่มีตั๊กแตนให้กิน กบมีอาหารน้อยลงจึงเหลือน้อยตัว ส่วนต้นข้าวไม่ถูกกิน จึงขึ้นงามเต็มนา",
      en: "With no grasshoppers to eat, the frogs go hungry and few are left. Nothing chews the rice, so it grows thick across the paddy.",
    },
  },
  frogs: {
    name: { th: "กบ", en: "Frogs" },
    counts: { hoppers: 16, frogs: 0, snakes: 1, rice: 0.35 },
    verdict: { th: "ตั๊กแตนบุกนา", en: "Grasshoppers everywhere" },
    why: {
      th: "ไม่มีกบคอยกิน ตั๊กแตนเพิ่มขึ้นมากมายจนกัดกินต้นข้าวเสียหาย งูก็หิวเพราะไม่มีกบให้กิน",
      en: "With no frogs to eat them, the grasshoppers multiply and chew the rice to pieces. The snake goes hungry too, with no frogs to eat.",
    },
  },
  snakes: {
    name: { th: "งู", en: "Snakes" },
    counts: { hoppers: 2, frogs: 7, snakes: 0, rice: 1 },
    verdict: { th: "กบเต็มนา", en: "Frogs everywhere" },
    why: {
      th: "ไม่มีงูคอยกิน กบเพิ่มขึ้นเยอะ ตั๊กแตนจึงถูกกินจนเหลือน้อย",
      en: "With no snakes to eat them, the frogs multiply, and they eat so many grasshoppers that only a few are left.",
    },
  },
};

export const PLAY = {
  title: { th: "ลองเอาออกหนึ่งชนิด", en: "Take one away" },
  intro: {
    th: "นาข้าวแปลงนี้สมดุลดี เลือกสัตว์ที่จะหายไปจากนา แล้วดูว่าสัตว์ตัวอื่นและต้นข้าวจะเป็นอย่างไร",
    en: "This rice paddy is in balance. Choose an animal to disappear from it, and see what happens to the other animals and the rice.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าใครกินใคร",
    en: "How much do you remember about who eats whom?",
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
    q: { th: "ข้อใดเป็นผู้ผลิต", en: "Which one is a producer?" },
    choices: [
      { th: "กบ", en: "A frog" },
      { th: "หญ้า", en: "Grass" },
      { th: "เหยี่ยว", en: "A hawk" },
    ],
    answer: 1,
    why: {
      th: "หญ้าใช้แสงแดดทำอาหารเองได้ ส่วนสัตว์ต้องกินสิ่งอื่น",
      en: "Grass makes its own food from sunlight. Animals have to eat something else.",
    },
  },
  {
    q: {
      th: "ในโซ่อาหาร หญ้า → ตั๊กแตน → กบ → งู ใครกินกบ",
      en: "In the food chain grass → grasshopper → frog → snake, who eats the frog?",
    },
    choices: [
      { th: "ตั๊กแตน", en: "The grasshopper" },
      { th: "งู", en: "The snake" },
      { th: "หญ้า", en: "The grass" },
    ],
    answer: 1,
    why: {
      th: "ลูกศรชี้จากอาหารไปหาผู้กิน กบชี้ไปที่งู แปลว่างูกินกบ",
      en: "The arrows point from the food to whoever eats it. The frog's arrow points to the snake, so the snake eats the frog.",
    },
  },
  {
    q: {
      th: "สัตว์ข้อใดกินทั้งพืชและสัตว์",
      en: "Which animal eats both plants and animals?",
    },
    choices: [
      { th: "ควาย", en: "A water buffalo" },
      { th: "ไก่", en: "A hen" },
      { th: "กบ", en: "A frog" },
    ],
    answer: 1,
    why: {
      th: "ไก่จิกกินทั้งเมล็ดข้าวและไส้เดือน ควายกินแต่พืช กบกินแต่สัตว์",
      en: "A hen eats rice grains and earthworms. A buffalo eats only plants, and a frog eats only animals.",
    },
  },
  {
    q: {
      th: "เห็ดทำหน้าที่อะไรในธรรมชาติ",
      en: "What do mushrooms do in nature?",
    },
    choices: [
      {
        th: "ย่อยซากให้กลับเป็นดิน",
        en: "Break dead things down into soil",
      },
      { th: "ทำอาหารจากแสงแดด", en: "Make food from sunlight" },
      { th: "ล่าแมลงเป็นอาหาร", en: "Hunt insects" },
    ],
    answer: 0,
    why: {
      th: "เห็ดเป็นผู้ย่อยสลาย ย่อยไม้และใบไม้ที่ตายให้กลายเป็นธาตุอาหารในดิน",
      en: "Mushrooms are decomposers. They break dead wood and leaves down into nutrients in the soil.",
    },
  },
  {
    q: {
      th: "ถ้ากบในนาหายไปหมด จะเกิดอะไรขึ้น",
      en: "If all the frogs left the paddy, what would happen?",
    },
    choices: [
      {
        th: "ตั๊กแตนเพิ่มขึ้นจนกินข้าวเสียหาย",
        en: "Grasshoppers would multiply and eat the rice",
      },
      { th: "ต้นข้าวงามขึ้น", en: "The rice would grow better" },
      { th: "งูมีอาหารมากขึ้น", en: "The snakes would have more food" },
    ],
    answer: 0,
    why: {
      th: "ไม่มีกบคอยกินตั๊กแตน ตั๊กแตนจึงเพิ่มขึ้นและกินต้นข้าว ส่วนงูกลับมีอาหารน้อยลง",
      en: "No frogs eat the grasshoppers, so there are more of them to eat the rice, and the snakes have less to eat.",
    },
  },
  {
    q: {
      th: "อะไรช่วยให้เป็ดว่ายน้ำได้เก่ง",
      en: "What helps a duck swim so well?",
    },
    choices: [
      { th: "ตีนที่มีพังผืด", en: "Webbed feet" },
      { th: "ปากแหลมยาว", en: "A long, sharp beak" },
      { th: "ขนสีเขียว", en: "Green feathers" },
    ],
    answer: 0,
    why: {
      th: "พังผืดระหว่างนิ้วเท้าทำให้ตีนเป็ดพุ้ยน้ำได้เหมือนไม้พาย",
      en: "The skin between its toes turns each foot into a paddle that pushes through the water.",
    },
  },
];

export const FINALE = {
  title: { th: "ลองหาโซ่อาหารรอบบ้าน", en: "Find a food chain near home" },
  body: {
    th: "ลองสังเกตสวนหรือสนามหญ้าใกล้บ้านดูว่ามีใครกินใครบ้าง จิ้งจกกินแมลง นกจิกกินหนอน แล้ววาดลูกศรต่อกันเป็นโซ่อาหารของบ้านเราเอง",
    en: "Look round a garden or a park near home. Who eats whom? Geckos eat insects, and birds eat caterpillars. Draw arrows from each food to its eater to make your own food chain.",
  },
};
