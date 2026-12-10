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
  /** small print: safety, or a word for the teacher */
  note?: Text;
};

export const LESSONS: Section[] = [
  {
    id: "attract",
    title: { th: "แม่เหล็กดูดอะไรได้บ้าง", en: "What do magnets pick up?" },
    intro: {
      th: "งานวัดคืนนี้มีซุ้มตกปลาแม่เหล็ก น้องแม็กจะพาไปดูว่าทำไมบางอย่างดูดติด แต่บางอย่างไม่ติด",
      en: "The temple fair has a magnet fishing stall tonight. Mag will show you why some things stick to a magnet and others don't.",
    },
    steps: [
      {
        key: "fish",
        title: { th: "ตกปลาแม่เหล็ก", en: "Magnet fishing" },
        body: {
          th: "ปลายเบ็ดมีแม่เหล็กผูกไว้ ส่วนปากปลาแต่ละตัวมีห่วงเหล็กเล็กๆ พอแม่เหล็กเข้าใกล้ห่วง ปลาก็ถูกดูดติดขึ้นมาเลย โดยไม่ต้องมีตะขอสักอัน",
          en: "There's a magnet tied to the end of the line, and every fish has a little iron ring on its mouth. When the magnet comes close to the ring, the fish sticks to it and comes up. No hook needed.",
        },
      },
      {
        key: "sort",
        title: { th: "ติดหรือไม่ติด", en: "Sticks or not?" },
        body: {
          th: "แม่เหล็กดูดของที่ทำจากเหล็ก เช่น ตะปู คลิปหนีบกระดาษ และฝาขวดน้ำอัดลม แต่ไม่ดูดยางลบ ไม้ หรือแก้ว และไม่ใช่โลหะทุกชนิดที่ดูดติด กระป๋องอะลูมิเนียมก็เป็นโลหะ แต่แม่เหล็กไม่ดูด",
          en: "Magnets pull on things made of iron, like nails, paper clips and bottle caps. They don't pull on rubber, wood or glass. And not every metal sticks: a drink can is metal too, but it's aluminium, so the magnet leaves it alone.",
        },
      },
    ],
    fact: {
      th: "นอกจากเหล็กแล้ว แม่เหล็กยังดูดนิกเกิลกับโคบอลต์ได้ด้วย และในธรรมชาติก็มีหินที่เป็นแม่เหล็กอยู่แล้ว เรียกว่าหินแม่เหล็ก",
      en: "Besides iron, magnets also pull on nickel and cobalt. Some rocks are magnets all by themselves: they're called lodestones.",
    },
  },
  {
    id: "poles",
    title: { th: "แม่เหล็กมีสองขั้ว", en: "Two ends, two poles" },
    intro: {
      th: "แม่เหล็กทุกแท่งมีปลายสองข้างที่ไม่เหมือนกัน เรียกว่าขั้วเหนือ (N) กับขั้วใต้ (S)",
      en: "Every magnet has two different ends, called the north pole (N) and the south pole (S).",
    },
    steps: [
      {
        key: "ends",
        title: { th: "ดูดแรงที่สุดตรงขั้ว", en: "Strongest at the poles" },
        body: {
          th: "เอาแม่เหล็กแท่งจุ่มลงในกองคลิปหนีบกระดาษ แล้วยกขึ้นมาดู คลิปจะเกาะเป็นพวงที่ปลายทั้งสองข้าง ส่วนตรงกลางแทบไม่มีเลย เพราะแรงแม่เหล็กแรงที่สุดที่ขั้ว",
          en: "Dip a bar magnet into a pile of paper clips and lift it out. The clips hang in bunches from both ends, and hardly any cling to the middle, because a magnet pulls hardest at its poles.",
        },
      },
      {
        key: "push",
        title: {
          th: "ขั้วต่างดูด ขั้วเหมือนผลัก",
          en: "Opposites pull, sames push",
        },
        body: {
          th: "รถของเล่นสองคันมีแม่เหล็กติดอยู่ ถ้าหันขั้วต่างกันเข้าหากัน คือ N กับ S รถจะวิ่งเข้าหากันแล้วติดกัน ถ้าหันขั้วเหมือนกัน คือ N กับ N หรือ S กับ S รถจะถูกผลักให้ถอยออกจากกัน",
          en: "Two toy cars each carry a magnet. Turn different poles to face each other, N to S, and the cars roll together and stick. Turn the same poles to face each other, N to N or S to S, and the cars push each other away.",
        },
      },
    ],
    fact: {
      th: "ถ้าหักแม่เหล็กแท่งออกเป็นสองท่อน จะได้แม่เหล็กใหม่สองแท่ง และแต่ละแท่งมีทั้งขั้ว N และขั้ว S ครบ",
      en: "Snap a bar magnet in half and you get two new magnets, each with its own N and S pole.",
    },
  },
  {
    id: "field",
    title: { th: "แรงที่มองไม่เห็น", en: "A force you can't see" },
    intro: {
      th: "แม่เหล็กดึงของได้โดยไม่ต้องแตะเลย เพราะรอบตัวแม่เหล็กมีบริเวณที่แรงแม่เหล็กไปถึง",
      en: "A magnet can pull things without touching them, because there's a space all round it that its pull reaches.",
    },
    steps: [
      {
        key: "filings",
        title: { th: "ผงตะไบเหล็กวาดเส้น", en: "Iron dust draws the lines" },
        body: {
          th: "วางกระดาษทับแม่เหล็ก แล้วโรยผงตะไบเหล็กลงไป เคาะกระดาษเบาๆ ผงเหล็กจะเรียงเป็นเส้นโค้งจากขั้ว N ไปขั้ว S บริเวณที่เส้นเหล่านี้ไปถึงเรียกว่าสนามแม่เหล็ก",
          en: "Put a sheet of paper over a magnet, sprinkle iron filings on it and tap the paper gently. The filings line up in curves from the N pole round to the S pole. The space those lines fill is called the magnetic field.",
        },
      },
      {
        key: "through",
        title: {
          th: "ดึงผ่านแก้วและน้ำ",
          en: "Pulling through glass and water",
        },
        body: {
          th: "หย่อนคลิปลงในแก้วน้ำ แล้วเลื่อนแม่เหล็กขึ้นไปตามด้านนอกแก้ว คลิปจะเลื่อนตามขึ้นมาจนพ้นน้ำ แรงแม่เหล็กผ่านแก้ว น้ำ และกระดาษได้โดยไม่ต้องแตะคลิปเลย จึงเรียกว่าแรงไม่สัมผัส",
          en: "Drop a paper clip into a glass of water and slide a magnet up the outside of the glass. The clip follows it all the way up and out of the water. A magnet pulls through glass, water and paper without touching, so it's a non-contact force.",
        },
      },
    ],
    fact: {
      th: "ยิ่งอยู่ห่างจากแม่เหล็ก แรงก็ยิ่งอ่อนลง ลองค่อยๆ เลื่อนแม่เหล็กเข้าหาคลิป คลิปจะกระโดดเข้าหาเมื่ออยู่ใกล้พอ",
      en: "The further away, the weaker the pull. Slide a magnet slowly towards a clip and it jumps across once it's close enough.",
    },
  },
  {
    id: "compass",
    title: { th: "เข็มทิศชี้ทิศเหนือ", en: "A compass points north" },
    intro: {
      th: "แม่เหล็กที่หมุนได้อย่างอิสระจะหันไปทางเดิมเสมอ คนจึงใช้แม่เหล็กหาทิศมานานหลายร้อยปี",
      en: "A magnet that can turn freely always ends up facing the same way, so people have used magnets to find their way for hundreds of years.",
    },
    steps: [
      {
        key: "north",
        title: { th: "แม่เหล็กหันหาทิศเหนือ", en: "A magnet that finds north" },
        body: {
          th: "แขวนแม่เหล็กแท่งด้วยเชือกให้หมุนได้ มันจะแกว่งไปมาสักพักแล้วหยุด โดยขั้ว N หันไปทางทิศเหนือทุกครั้ง เข็มทิศก็คือแม่เหล็กเล็กๆ บางๆ ที่หมุนได้นั่นเอง",
          en: "Hang a bar magnet on a string so it can turn. It swings to and fro, then settles with its N pole facing north, every time. A compass needle is just a small, thin magnet that can spin.",
        },
      },
      {
        key: "earth",
        title: { th: "โลกเป็นแม่เหล็กยักษ์", en: "The Earth is a giant magnet" },
        body: {
          th: "ข้างในโลกมีเหล็กหลอมเหลวไหลวนอยู่ ทำให้โลกทั้งใบเป็นเหมือนแม่เหล็กยักษ์ สนามแม่เหล็กของโลกดึงเข็มทิศทุกอันให้ชี้ไปทางเหนือ ลูกเสือ ชาวเรือ และนักบินจึงใช้เข็มทิศหาทาง",
          en: "Deep inside the Earth, melted iron swirls round, so the whole planet acts like a giant magnet. Its field turns every compass to point north, which is how scouts, sailors and pilots find their way.",
        },
      },
    ],
    fact: {
      th: "สนามแม่เหล็กโลกช่วยกันอนุภาคจากดวงอาทิตย์ไว้ให้เรา อนุภาคที่หลุดเข้ามาใกล้ขั้วโลกทำให้ท้องฟ้าเรืองแสงสีเขียว เรียกว่าแสงเหนือ",
      en: "The Earth's field also shields us from particles from the Sun. Those that slip in near the poles make the sky glow: the northern lights.",
    },
    note: {
      th: "สำหรับครู: ขั้วแม่เหล็กของโลกที่อยู่ทางเหนือ ทำตัวเป็นขั้ว S จึงดึงขั้ว N ของเข็มทิศเข้าหา",
      en: "For teachers: the Earth's magnetic pole in the north acts as an S pole, so it pulls a compass's N pole.",
    },
  },
  {
    id: "uses",
    title: { th: "แม่เหล็กรอบตัวเรา", en: "Magnets all around us" },
    intro: {
      th: "แม่เหล็กซ่อนอยู่ในของใช้หลายอย่าง ทั้งในบ้านและที่ร้านรับซื้อของเก่าหลังงานวัด",
      en: "Magnets are hiding in lots of everyday things, at home and at the scrap shop behind the fair.",
    },
    steps: [
      {
        key: "home",
        title: { th: "ในบ้านของเรา", en: "In your home" },
        body: {
          th: "ขอบยางประตูตู้เย็นมีแถบแม่เหล็กซ่อนอยู่ ประตูจึงดูดปิดสนิทเอง ความเย็นไม่รั่วออกมา แม่เหล็กติดตู้เย็นช่วยติดกระดาษโน้ต และกล่องดินสอหลายแบบก็ใช้แม่เหล็กปิดฝา",
          en: "The rubber seal round a fridge door has a strip of magnet hidden inside, so the door pulls itself shut and keeps the cold in. Fridge magnets hold up notes, and lots of pencil cases close with a magnet.",
        },
      },
      {
        key: "crane",
        title: { th: "เครนแม่เหล็กไฟฟ้า", en: "A crane with a magnet" },
        body: {
          th: "ร้านรับซื้อของเก่าใช้แม่เหล็กแยกเหล็กออกจากอะลูมิเนียม เครนมีแม่เหล็กไฟฟ้า เปิดไฟแล้วดูดกระป๋องเหล็กขึ้นมาทั้งกอง ปิดไฟก็ปล่อยลง ส่วนกระป๋องอะลูมิเนียมยังอยู่ที่เดิม",
          en: "Scrap shops sort iron from aluminium with an electromagnet: switch it on and the crane lifts a heap of steel cans, switch it off and it drops them. The aluminium cans stay put.",
        },
      },
    ],
    fact: {
      th: "คนรับซื้อของเก่ามักพกแม่เหล็กไว้ทดสอบ ถ้าดูดติดคือเหล็ก ถ้าไม่ติดอาจเป็นอะลูมิเนียม ทองแดง หรือทองเหลือง ซึ่งขายได้ราคาดีกว่า",
      en: "Scrap buyers carry a magnet to test things. If it sticks, it's iron; if not, it may be aluminium, copper or brass, which sell for more.",
    },
    note: {
      th: "แม่เหล็กเม็ดเล็กๆ ห้ามเอาเข้าปาก ถ้ากลืนลงไปสองเม็ด มันจะดูดกันในท้องและเป็นอันตรายมาก",
      en: "Never put small magnets in your mouth. If two are swallowed they can pull together inside your tummy, which is very dangerous.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const ITEMS = [
  "nail",
  "clip",
  "cap",
  "can",
  "eraser",
  "ruler",
  "marble",
] as const;
export type Item = (typeof ITEMS)[number];

/** The things on the tray at the testing stall, and whether a magnet picks each one up. */
export const ITEM: Record<Item, { name: Text; sticks: boolean; why: Text }> = {
  nail: {
    name: { th: "ตะปู", en: "Nail" },
    sticks: true,
    why: {
      th: "ตะปูทำจากเหล็ก แม่เหล็กจึงดูดติด",
      en: "A nail is made of iron, so the magnet picks it up.",
    },
  },
  clip: {
    name: { th: "คลิปหนีบกระดาษ", en: "Paper clip" },
    sticks: true,
    why: {
      th: "คลิปหนีบกระดาษทำจากลวดเหล็ก แม่เหล็กจึงดูดติด",
      en: "A paper clip is steel wire, and steel is mostly iron.",
    },
  },
  cap: {
    name: { th: "ฝาขวดน้ำอัดลม", en: "Bottle cap" },
    sticks: true,
    why: {
      th: "ฝาขวดแบบจีบทำจากแผ่นเหล็กบางๆ ถึงจะทาสีสวยแต่ข้างในก็เป็นเหล็ก",
      en: "A crown cap is thin steel under its paint, so it sticks.",
    },
  },
  can: {
    name: { th: "กระป๋องอะลูมิเนียม", en: "Drink can" },
    sticks: false,
    why: {
      th: "กระป๋องน้ำอัดลมเป็นโลหะก็จริง แต่ทำจากอะลูมิเนียม ซึ่งแม่เหล็กไม่ดูด",
      en: "It's metal, but it's aluminium, and magnets don't pull on aluminium.",
    },
  },
  eraser: {
    name: { th: "ยางลบ", en: "Eraser" },
    sticks: false,
    why: {
      th: "ยางลบทำจากยางและพลาสติก ไม่มีเหล็ก แม่เหล็กจึงไม่ดูด",
      en: "An eraser is rubber and plastic, with no iron in it.",
    },
  },
  ruler: {
    name: { th: "ไม้บรรทัดไม้", en: "Wooden ruler" },
    sticks: false,
    why: {
      th: "ไม้ไม่มีเหล็กอยู่เลย แม่เหล็กจึงไม่ดูด",
      en: "Wood has no iron in it, so the magnet can't pull it.",
    },
  },
  marble: {
    name: { th: "ลูกแก้ว", en: "Marble" },
    sticks: false,
    why: {
      th: "ลูกแก้วทำจากแก้ว แม่เหล็กไม่ดูด",
      en: "A marble is glass, and magnets don't pull on glass.",
    },
  },
};

export const PLAY = {
  title: { th: "ทายก่อน แล้วลองดู", en: "Guess, then test" },
  intro: {
    th: "เลือกของหนึ่งชิ้นจากถาด ให้ทั้งห้องช่วยกันทายว่าแม่เหล็กจะดูดติดไหม แล้วกดปุ่มลองดูดเพื่อดูคำตอบ",
    en: "Pick one thing from the tray and get the whole class to guess whether the magnet will pick it up. Then press the test button to find out.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าแม่เหล็กทำอะไรได้บ้าง",
    en: "Can you remember what magnets can do?",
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
      th: "แม่เหล็กดูดของข้อใดติด",
      en: "Which of these will a magnet pick up?",
    },
    choices: [
      { th: "กระป๋องอะลูมิเนียม", en: "An aluminium can" },
      { th: "ตะปูเหล็ก", en: "An iron nail" },
      { th: "ยางลบ", en: "An eraser" },
    ],
    answer: 1,
    why: {
      th: "แม่เหล็กดูดของที่ทำจากเหล็ก ส่วนอะลูมิเนียมถึงเป็นโลหะก็ไม่ติด",
      en: "Magnets pull on iron. Aluminium is a metal, but it doesn't stick.",
    },
  },
  {
    q: {
      th: "ถ้านำขั้ว N ของแม่เหล็กแท่งหนึ่งเข้าใกล้ขั้ว N ของอีกแท่ง จะเกิดอะไรขึ้น",
      en: "What happens if you bring the N pole of one magnet up to the N pole of another?",
    },
    choices: [
      { th: "ดูดติดกัน", en: "They stick together" },
      { th: "ผลักออกจากกัน", en: "They push apart" },
      { th: "ไม่เกิดอะไรขึ้น", en: "Nothing happens" },
    ],
    answer: 1,
    why: {
      th: "ขั้วเหมือนกันผลักกัน ขั้วต่างกันดูดกัน",
      en: "The same poles push each other away; different poles pull together.",
    },
  },
  {
    q: {
      th: "แม่เหล็กแท่งดูดคลิปได้มากที่สุดตรงไหน",
      en: "Where does a bar magnet pick up the most paper clips?",
    },
    choices: [
      { th: "ตรงกลางแท่ง", en: "In the middle" },
      { th: "ทุกตรงเท่ากันหมด", en: "The same all along it" },
      { th: "ที่ปลายทั้งสองข้าง", en: "At both ends" },
    ],
    answer: 2,
    why: {
      th: "ปลายทั้งสองข้างคือขั้ว N กับขั้ว S ซึ่งเป็นที่ที่แรงแม่เหล็กแรงที่สุด",
      en: "The ends are the N and S poles, where a magnet pulls hardest.",
    },
  },
  {
    q: {
      th: "คลิปในแก้วน้ำเลื่อนตามแม่เหล็กที่อยู่นอกแก้ว แสดงว่าอะไร",
      en: "A clip in a glass of water follows a magnet outside the glass. What does that show?",
    },
    choices: [
      {
        th: "แรงแม่เหล็กผ่านแก้วและน้ำได้ โดยไม่ต้องสัมผัส",
        en: "A magnet's pull goes through glass and water without touching",
      },
      { th: "น้ำเป็นแม่เหล็ก", en: "Water is a magnet" },
      { th: "แก้วดูดคลิป", en: "The glass pulls the clip" },
    ],
    answer: 0,
    why: {
      th: "แรงแม่เหล็กเป็นแรงไม่สัมผัส ส่งผ่านแก้ว น้ำ และกระดาษได้",
      en: "Magnetism is a non-contact force: it reaches through glass, water and paper.",
    },
  },
  {
    q: {
      th: "ทำไมเข็มทิศจึงชี้ไปทางทิศเหนือเสมอ",
      en: "Why does a compass always point north?",
    },
    choices: [
      { th: "เพราะลมพัดเข็ม", en: "Because the wind blows the needle" },
      {
        th: "เพราะเข็มเป็นแม่เหล็ก และโลกเป็นเหมือนแม่เหล็กยักษ์",
        en: "Because the needle is a magnet, and the Earth is like a giant magnet",
      },
      {
        th: "เพราะปลายเข็มข้างหนึ่งหนักกว่า",
        en: "Because one end of the needle is heavier",
      },
    ],
    answer: 1,
    why: {
      th: "สนามแม่เหล็กของโลกดึงเข็มแม่เหล็กของเข็มทิศให้หันไปทางเหนือ",
      en: "The Earth's magnetic field turns the compass's magnetic needle to face north.",
    },
  },
];

export const FINALE = {
  title: {
    th: "ล่าของติดแม่เหล็กในห้องเรียน",
    en: "A magnet hunt in your classroom",
  },
  body: {
    th: "ใช้แม่เหล็กติดตู้เย็นหนึ่งอัน จดชื่อของในห้อง 10 อย่าง ให้แต่ละกลุ่มทายก่อนว่าดูดติดไหม แล้วทดสอบทีละชิ้น มีกี่อย่างที่ทายถูก และมีโลหะชิ้นไหนบ้างที่ไม่ติด",
    en: "Take a fridge magnet and list 10 things in the room. Have each group guess whether each one will stick, then test them one by one. How many guesses were right, and which metal things didn't stick?",
  },
};
