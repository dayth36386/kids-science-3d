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
    id: "dark",
    title: { th: "ฟ้ามืดแล้ว", en: "Night falls" },
    intro: {
      th: "พอดวงอาทิตย์ตก ฟ้าค่อยๆ มืดลง แล้วดาวก็ค่อยๆ ปรากฏขึ้นทีละดวง",
      en: "After the Sun sets, the sky slowly gets dark, and the stars come out one by one.",
    },
    steps: [
      {
        key: "dusk",
        title: { th: "ดาวอยู่บนฟ้าตลอดเวลา", en: "The stars are always there" },
        body: {
          th: "ตอนกลางวันดาวก็อยู่บนฟ้า แต่แสงอาทิตย์สว่างกลบจนมองไม่เห็น พอฟ้ามืด ดาวดวงที่สว่างที่สุดจะโผล่มาให้เห็นก่อน แล้วดวงที่จางกว่าจึงตามมา",
          en: "The stars are in the sky by day too, but sunlight is so bright it hides them. As the sky darkens, the brightest stars show first, then the fainter ones.",
        },
      },
      {
        key: "stars",
        title: { th: "ดาวคือดวงอาทิตย์ที่อยู่ไกลมาก", en: "Stars are faraway suns" },
        body: {
          th: "ดาวแต่ละดวงเป็นดาวฤกษ์ ร้อนและส่องแสงเองเหมือนดวงอาทิตย์ แต่อยู่ไกลมากจึงเห็นเป็นจุดเล็กๆ ดาวกะพริบเพราะแสงต้องผ่านอากาศที่ไหวไปมาก่อนเข้าตาเรา",
          en: "Each star is a sun, hot and shining by itself, but so far away it looks like a tiny dot. Stars twinkle because their light passes through moving air before it reaches us.",
        },
      },
    ],
    fact: {
      th: "แสงจากดาวฤกษ์ที่ใกล้เราที่สุดรองจากดวงอาทิตย์ ต้องเดินทางมากว่า 4 ปีจึงถึงโลก",
      en: "Light from the nearest star after the Sun travels for more than 4 years to reach us.",
    },
  },
  {
    id: "moon",
    title: { th: "ดวงจันทร์สว่างได้อย่างไร", en: "How the Moon shines" },
    intro: {
      th: "บนโต๊ะมีของเล่นจำลอง โคมไฟคือดวงอาทิตย์ ลูกบอลสีฟ้าคือโลก ลูกบอลสีเทาคือดวงจันทร์",
      en: "On the table is a model: the lamp is the Sun, the blue ball is Earth, and the grey ball is the Moon.",
    },
    steps: [
      {
        key: "mirror",
        title: {
          th: "ดวงจันทร์ไม่มีแสงในตัว",
          en: "The Moon has no light of its own",
        },
        body: {
          th: "ดวงจันทร์เป็นก้อนหินกลมๆ ไม่ได้ส่องแสงเอง ที่เราเห็นสว่างเพราะแสงอาทิตย์ส่องไปกระทบ แล้วสะท้อนมาเข้าตาเรา",
          en: "The Moon is a round ball of rock that makes no light. We see it because sunlight shines on it and bounces back to our eyes.",
        },
      },
      {
        key: "half",
        title: { th: "สว่างครึ่งดวงเสมอ", en: "Always half lit" },
        body: {
          th: "ดวงจันทร์โคจรรอบโลก ไม่ว่าจะอยู่ตรงไหน ด้านที่หันหาดวงอาทิตย์จะสว่างครึ่งดวงเสมอ แต่จากโลกเราเห็นด้านสว่างนั้นมากบ้างน้อยบ้าง แล้วแต่ว่าดวงจันทร์อยู่ตรงไหน",
          en: "The Moon goes round Earth. Wherever it is, the half facing the Sun is always lit. But from Earth we see more or less of that lit half, depending on where the Moon is.",
        },
      },
    ],
    fact: {
      th: "ดวงจันทร์หันด้านเดิมเข้าหาโลกเสมอ เราจึงไม่เคยเห็นด้านหลังของดวงจันทร์จากบนโลกเลย",
      en: "The Moon always keeps the same face towards Earth, so from here we never see its far side.",
    },
    note: {
      th: "ในภาพนี้ดวงจันทร์บนฟ้าถูกวาดให้ใหญ่กว่าที่ตาเห็นจริงราว 4 เท่า",
      en: "Here the Moon in the sky is drawn about four times as big as it really looks.",
    },
  },
  {
    id: "phases",
    title: { th: "ข้างขึ้น ข้างแรม", en: "Waxing and waning" },
    intro: {
      th: "ดวงจันทร์เปลี่ยนรูปไปทีละน้อยทุกคืน จากมืดทั้งดวง เป็นเสี้ยว เป็นครึ่งดวง จนเต็มดวง แล้วค่อยๆ เล็กลงอีก",
      en: "Night by night the Moon changes shape: from dark to a thin sliver, to half, to full, and then back again.",
    },
    steps: [
      {
        key: "waxing",
        title: { th: "ข้างขึ้น ดวงจันทร์โตขึ้น", en: "Waxing: the Moon grows" },
        body: {
          th: "หลังคืนเดือนดับ ดวงจันทร์เริ่มเป็นเสี้ยวบางๆ ทางทิศตะวันตกตอนหัวค่ำ แล้วโตขึ้นทุกคืน จนถึงคืนวันเพ็ญที่เต็มดวง ช่วงนี้เรียกว่าข้างขึ้น",
          en: "After the new moon, a thin crescent shows low in the west after sunset. It grows night after night until it's full. This is called waxing.",
        },
      },
      {
        key: "waning",
        title: { th: "ข้างแรม ดวงจันทร์เล็กลง", en: "Waning: the Moon shrinks" },
        body: {
          th: "หลังวันเพ็ญ ด้านสว่างค่อยๆ หดเล็กลงทีละคืน ดวงจันทร์ขึ้นช้าลงเรื่อยๆ จนเป็นเสี้ยวที่เห็นทางทิศตะวันออกตอนใกล้รุ่ง ช่วงนี้เรียกว่าข้างแรม",
          en: "After the full moon, the lit part shrinks night by night. The Moon rises later and later, until it's a crescent in the east just before dawn. This is called waning.",
        },
      },
    ],
    fact: {
      th: "เมืองไทยอยู่ใกล้เส้นศูนย์สูตร ดวงจันทร์เสี้ยวตอนหัวค่ำจึงมักนอนหงายเหมือนเรือ หรือเหมือนรอยยิ้ม",
      en: "Thailand is near the equator, so the evening crescent often lies on its back, like a boat or a smile.",
    },
  },
  {
    id: "calendar",
    title: { th: "ปฏิทินดวงจันทร์", en: "The Moon's calendar" },
    intro: {
      th: "คนไทยนับวันตามดวงจันทร์มาแต่โบราณ เรียกว่าขึ้นกี่ค่ำ แรมกี่ค่ำ",
      en: "Thai people have long counted days by the Moon, night by night through waxing and waning.",
    },
    steps: [
      {
        key: "month",
        title: { th: "ครบรอบใน 29 วันครึ่ง", en: "Round in 29 and a half days" },
        body: {
          th: "ดวงจันทร์โคจรรอบโลกจนกลับมารูปเดิมในราว 29 วันครึ่ง นับเป็นหนึ่งเดือนทางจันทรคติ ข้างขึ้นมี 15 ค่ำ ข้างแรมมี 14 หรือ 15 ค่ำ",
          en: "The Moon goes round Earth and back to the same shape in about 29 and a half days: one lunar month. Thai counting gives the waxing half 15 nights and the waning half 14 or 15.",
        },
      },
      {
        key: "festival",
        title: { th: "คืนวันเพ็ญ", en: "Full moon night" },
        body: {
          th: "ขึ้น 15 ค่ำคือคืนวันเพ็ญ ดวงจันทร์เต็มดวงขึ้นทางทิศตะวันออกตอนพระอาทิตย์ตก วันลอยกระทงคือคืนวันเพ็ญเดือน 12 ที่ผู้คนลอยกระทงใต้แสงจันทร์",
          en: "On the 15th waxing night the full Moon rises in the east as the Sun sets. Loy Krathong is the full moon of the 12th Thai month, when people float krathong in its light.",
        },
      },
    ],
    fact: {
      th: "ดวงจันทร์ขึ้นช้ากว่าคืนก่อนประมาณวันละ 50 นาที วันพระของไทยก็นับจากดวงจันทร์ คือวันขึ้นและแรม 8 ค่ำ กับ 15 ค่ำ",
      en: "The Moon rises about 50 minutes later each night. Thai Buddhist holy days follow it too: the 8th and 15th nights of waxing and waning.",
    },
  },
  {
    id: "patterns",
    title: { th: "กลุ่มดาว", en: "Star patterns" },
    intro: {
      th: "คนสมัยก่อนลากเส้นต่อจุดระหว่างดาว ให้เป็นรูปสัตว์หรือสิ่งของ เพื่อจำและใช้บอกเวลากับฤดูกาล",
      en: "Long ago people joined the stars up into pictures of animals and things, to remember them and to tell the time and the seasons.",
    },
    steps: [
      {
        key: "orion",
        title: {
          th: "ดาวเต่า ดาวไถ ดาวลูกไก่",
          en: "The turtle, the plough and the chicks",
        },
        body: {
          th: "หัวค่ำช่วงหน้าหนาว มองไปทางทิศตะวันออกจะเห็นดาวสามดวงเรียงกันเป็นแถว คนไทยเรียกว่าดาวไถ อยู่ในกลุ่มดาวเต่า ถัดขึ้นไปเป็นดาวดวงเล็กจับกลุ่มกัน เรียกว่าดาวลูกไก่",
          en: "On winter evenings, look east for three stars in a row. Thai farmers call them the plough, part of a turtle. Above them is a little huddle of stars called the chicks. In English they are Orion's Belt, Orion and the Pleiades.",
        },
      },
      {
        key: "north",
        title: { th: "ดาวเหนือบอกทิศ", en: "The Pole Star shows north" },
        body: {
          th: "ดาวจระเข้มี 7 ดวงเป็นรูปทัพพี ลากเส้นจากสองดวงที่ปลายออกไปจะเจอดาวเหนือ ซึ่งอยู่ทางทิศเหนือเสมอ จากเมืองไทยเห็นอยู่ต่ำใกล้ขอบฟ้า",
          en: "The crocodile, as Thai people call it, is seven stars shaped like a ladle (the Big Dipper). Follow the two stars at its end and they lead to the Pole Star, which always marks north. From Thailand it sits low, near the horizon.",
        },
      },
    ],
    fact: {
      th: "นักดาราศาสตร์แบ่งท้องฟ้าเป็น 88 กลุ่มดาว จากเมืองไทยยังเห็นกลุ่มดาวกางเขนใต้อยู่ต่ำๆ ทางทิศใต้ได้ด้วย",
      en: "Astronomers split the sky into 88 constellations. From Thailand you can even see the Southern Cross, low in the south.",
    },
  },
  {
    id: "turning",
    title: { th: "ท้องฟ้าหมุน", en: "The turning sky" },
    intro: {
      th: "ถ้านั่งดูดาวทั้งคืน จะเห็นดาวทั้งฟ้าค่อยๆ เคลื่อนไปพร้อมกัน",
      en: "Watch the stars all night and you'll see the whole sky slowly move together.",
    },
    steps: [
      {
        key: "trails",
        title: {
          th: "ดาวขึ้นทางตะวันออก ตกทางตะวันตก",
          en: "Stars rise in the east and set in the west",
        },
        body: {
          th: "โลกหมุนรอบตัวเองจากทิศตะวันตกไปทิศตะวันออก เราจึงเห็นดาวขึ้นทางทิศตะวันออกแล้วตกทางทิศตะวันตก เหมือนดวงอาทิตย์ ดาวแถวทิศเหนือจะวนรอบดาวเหนือเป็นวงกลม",
          en: "Earth spins from west to east, so we see the stars rise in the east and set in the west, just like the Sun. The stars in the north circle round the Pole Star.",
        },
      },
      {
        key: "milky",
        title: {
          th: "ทางช้างเผือกและดาวตก",
          en: "The Milky Way and shooting stars",
        },
        body: {
          th: "แถบฝ้าจางๆ พาดฟ้าคือทางช้างเผือก ดาวนับแสนล้านดวงในกาแล็กซีของเรา ส่วนดาวตกไม่ใช่ดาว แต่เป็นฝุ่นจากอวกาศที่ลุกไหม้ตอนพุ่งเข้ามาในอากาศ",
          en: "The faint band across the sky is the Milky Way: hundreds of billions of stars in our galaxy. Shooting stars aren't stars at all, but specks of space dust burning up as they dive into our air.",
        },
      },
    ],
    fact: {
      th: "ทุกกลางเดือนธันวาคมมีฝนดาวตกเจมินิดส์ ถ้าไปดูในที่มืดไกลจากแสงไฟเมือง อาจเห็นดาวตกได้หลายสิบดวงต่อชั่วโมง",
      en: "Every mid-December brings the Geminid meteor shower. Somewhere dark, far from city lights, you might see dozens of shooting stars an hour.",
    },
  },
];

/* ------------------------------------------------------------------ tonight's moon */

export const PHASES = [
  "new",
  "crescent",
  "first",
  "gibbous",
  "full",
  "waningGibbous",
  "last",
  "waningCrescent",
] as const;
export type Phase = (typeof PHASES)[number];

/** Each pick in the playground: its night of the month, how much is lit, when to look, and something to notice. */
export const MOONS: Record<
  Phase,
  { name: Text; night: Text; lit: number; when: Text; note: Text }
> = {
  new: {
    name: { th: "เดือนดับ", en: "New moon" },
    night: { th: "แรม 15 ค่ำ หรือ 14 ค่ำ", en: "The last night of waning" },
    lit: 0,
    when: {
      th: "อยู่บนฟ้าตอนกลางวันใกล้ดวงอาทิตย์ จึงมองไม่เห็น",
      en: "Up in the daytime, close to the Sun, so it can't be seen",
    },
    note: {
      th: "คืนเดือนดับฟ้ามืดที่สุด เหมาะกับการดูดาว",
      en: "The darkest nights of the month: best for stargazing.",
    },
  },
  crescent: {
    name: { th: "เสี้ยวข้างขึ้น", en: "Waxing crescent" },
    night: { th: "ขึ้น 4 ค่ำ", en: "The 4th waxing night" },
    lit: 15,
    when: {
      th: "หัวค่ำ ทางทิศตะวันตก",
      en: "Early evening, in the west",
    },
    note: {
      th: "ดูดีๆ อาจเห็นด้านมืดเรืองจางๆ เพราะแสงที่สะท้อนจากโลก",
      en: "Look closely and the dark part glows faintly, lit by light bouncing off Earth.",
    },
  },
  first: {
    name: { th: "ครึ่งดวงข้างขึ้น", en: "First quarter" },
    night: { th: "ขึ้น 8 ค่ำ", en: "The 8th waxing night" },
    lit: 50,
    when: {
      th: "หัวค่ำ สูงกลางฟ้า ตกตอนเที่ยงคืน",
      en: "Evening, high in the sky; it sets around midnight",
    },
    note: {
      th: "เป็นวันพระ และเหมาะส่องกล้องดูหลุมบนดวงจันทร์ที่สุด",
      en: "A Buddhist holy day, and the best night to see the Moon's craters through a telescope.",
    },
  },
  gibbous: {
    name: { th: "ค่อนดวงข้างขึ้น", en: "Waxing gibbous" },
    night: { th: "ขึ้น 11 ค่ำ", en: "The 11th waxing night" },
    lit: 85,
    when: {
      th: "ขึ้นตอนบ่าย เห็นตั้งแต่หัวค่ำจนดึก",
      en: "Rises in the afternoon; seen from dusk until late at night",
    },
    note: {
      th: "อีก 4 คืนก็จะเต็มดวง",
      en: "Four more nights until it's full.",
    },
  },
  full: {
    name: { th: "เต็มดวง", en: "Full moon" },
    night: { th: "ขึ้น 15 ค่ำ", en: "The 15th waxing night" },
    lit: 100,
    when: {
      th: "ขึ้นทางทิศตะวันออกตอนพระอาทิตย์ตก เห็นได้ทั้งคืน",
      en: "Rises in the east at sunset; seen all night",
    },
    note: {
      th: "สว่างจนเห็นเงาของตัวเองบนพื้นได้",
      en: "Bright enough to cast your shadow on the ground.",
    },
  },
  waningGibbous: {
    name: { th: "ค่อนดวงข้างแรม", en: "Waning gibbous" },
    night: { th: "แรม 4 ค่ำ", en: "The 4th waning night" },
    lit: 85,
    when: {
      th: "ขึ้นตอนสามทุ่มกว่า เห็นจนถึงเช้า",
      en: "Rises after nine at night; seen until morning",
    },
    note: {
      th: "ทุกคืนดวงจันทร์ขึ้นช้าลงราว 50 นาที",
      en: "Each night it rises about 50 minutes later.",
    },
  },
  last: {
    name: { th: "ครึ่งดวงข้างแรม", en: "Last quarter" },
    night: { th: "แรม 8 ค่ำ", en: "The 8th waning night" },
    lit: 50,
    when: {
      th: "ขึ้นตอนเที่ยงคืน เห็นสูงกลางฟ้าตอนเช้า",
      en: "Rises around midnight; high in the sky at dawn",
    },
    note: {
      th: "ด้านสว่างอยู่คนละข้างกับครึ่งดวงข้างขึ้น",
      en: "The lit half is on the other side from the first quarter.",
    },
  },
  waningCrescent: {
    name: { th: "เสี้ยวข้างแรม", en: "Waning crescent" },
    night: { th: "แรม 11 ค่ำ", en: "The 11th waning night" },
    lit: 15,
    when: {
      th: "ใกล้รุ่ง ทางทิศตะวันออก",
      en: "Just before dawn, in the east",
    },
    note: {
      th: "ต้องตื่นเช้ามืดจึงจะเห็น",
      en: "You have to be up before sunrise to see it.",
    },
  },
};

export const PLAY = {
  title: { th: "ดวงจันทร์คืนนี้", en: "Tonight's Moon" },
  intro: {
    th: "เลือกคืนที่อยากดู แล้วน้องฮูกจะพาไปดูว่าดวงจันทร์คืนนั้นมีรูปร่างอย่างไร และต้องมองตอนไหน ทางไหน",
    en: "Pick a night and Huk the owl will show you what the Moon looks like then, and when and where to look.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำเรื่องฟ้ายามค่ำคืนได้ไหม",
    en: "How well do you know the night sky?",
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
      th: "ทำไมตอนกลางวันเรามองไม่เห็นดาว",
      en: "Why can't we see stars in the daytime?",
    },
    choices: [
      { th: "ดาวไปอยู่อีกฝั่งของโลก", en: "They go round the other side of Earth" },
      { th: "แสงอาทิตย์สว่างกลบดาว", en: "Sunlight is so bright it hides them" },
      { th: "ดาวดับตอนกลางวัน", en: "Stars switch off by day" },
    ],
    answer: 1,
    why: {
      th: "ดาวอยู่บนฟ้าตลอด แต่แสงอาทิตย์สว่างมากจนกลบแสงดาวไป",
      en: "The stars are always there, but sunlight is far brighter and drowns them out.",
    },
  },
  {
    q: { th: "ดวงจันทร์สว่างได้เพราะอะไร", en: "Why does the Moon look bright?" },
    choices: [
      { th: "สะท้อนแสงอาทิตย์", en: "It reflects sunlight" },
      { th: "มีไฟลุกอยู่ข้างใน", en: "There's fire inside it" },
      { th: "มีแสงในตัวเองเหมือนดาวฤกษ์", en: "It makes light like a star" },
    ],
    answer: 0,
    why: {
      th: "ดวงจันทร์ไม่มีแสงในตัว แสงอาทิตย์ส่องไปกระทบแล้วสะท้อนมาเข้าตาเรา",
      en: "The Moon makes no light. Sunlight shines on it and bounces back to our eyes.",
    },
  },
  {
    q: {
      th: "ดวงจันทร์เต็มดวงตรงกับคืนไหน",
      en: "Which night has a full moon?",
    },
    choices: [
      { th: "แรม 8 ค่ำ", en: "The 8th waning night" },
      { th: "ขึ้น 8 ค่ำ", en: "The 8th waxing night" },
      { th: "ขึ้น 15 ค่ำ", en: "The 15th waxing night" },
    ],
    answer: 2,
    why: {
      th: "ขึ้น 15 ค่ำคือคืนวันเพ็ญ ส่วนขึ้นและแรม 8 ค่ำ ดวงจันทร์สว่างครึ่งดวง",
      en: "The 15th waxing night is full moon night. On the 8th nights the Moon is half lit.",
    },
  },
  {
    q: {
      th: "ดวงจันทร์ใช้เวลาเท่าไรจึงกลับมามีรูปร่างเดิม",
      en: "How long until the Moon comes back to the same shape?",
    },
    choices: [
      { th: "1 วัน", en: "1 day" },
      { th: "7 วัน", en: "7 days" },
      { th: "ราว 29 วันครึ่ง", en: "About 29 and a half days" },
    ],
    answer: 2,
    why: {
      th: "ดวงจันทร์โคจรรอบโลกจนกลับมารูปเดิมในราว 29 วันครึ่ง คือหนึ่งเดือนทางจันทรคติ",
      en: "It takes about 29 and a half days to go round and come back to the same shape: one lunar month.",
    },
  },
  {
    q: {
      th: "ถ้าหลงทางตอนกลางคืน ดาวดวงไหนช่วยบอกทิศเหนือได้",
      en: "Lost at night? Which star shows the way north?",
    },
    choices: [
      { th: "ดาวเหนือ", en: "The Pole Star" },
      { th: "ดาวลูกไก่", en: "The chicks (Pleiades)" },
      { th: "ดาวตก", en: "A shooting star" },
    ],
    answer: 0,
    why: {
      th: "ดาวเหนืออยู่ทางทิศเหนือเสมอ หาได้โดยลากเส้นจากดาวสองดวงที่ปลายกลุ่มดาวจระเข้",
      en: "The Pole Star always marks north. Find it by following the two end stars of the Big Dipper.",
    },
  },
  {
    q: { th: "ดาวตกคืออะไร", en: "What is a shooting star?" },
    choices: [
      { th: "ดาวฤกษ์ที่ร่วงลงมา", en: "A star falling down" },
      { th: "ฝุ่นจากอวกาศที่ลุกไหม้ในอากาศ", en: "Space dust burning up in our air" },
      { th: "เครื่องบินที่บินกลางคืน", en: "A plane flying at night" },
    ],
    answer: 1,
    why: {
      th: "ดาวตกคือเม็ดฝุ่นหรือหินเล็กๆ จากอวกาศ ที่ลุกไหม้เป็นแสงวาบตอนพุ่งเข้ามาในอากาศของโลก",
      en: "A shooting star is a speck of space dust or rock that burns up in a flash as it dives into Earth's air.",
    },
  },
];

export const FINALE = {
  title: { th: "ออกไปดูดาวกัน", en: "Go stargazing" },
  body: {
    th: "คืนนี้ลองชวนผู้ใหญ่ออกไปดูฟ้า ปิดไฟให้มืด รอสักครู่ให้ตาชิน แล้วดูว่าดวงจันทร์เป็นรูปอะไร และหาดาวไถหรือดาวลูกไก่เจอไหม",
    en: "Tonight, ask a grown-up to look at the sky with you. Turn off the lights, wait a little for your eyes to get used to the dark, then see what shape the Moon is, and whether you can find Orion's Belt or the Pleiades.",
  },
};
