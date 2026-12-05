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
    id: "travel",
    title: { th: "แสงเดินทางเป็นเส้นตรง", en: "Light travels in straight lines" },
    intro: {
      th: "ไฟฉาย ดวงอาทิตย์ และหิ่งห้อย มีแสงในตัวเอง เราเรียกสิ่งเหล่านี้ว่าแหล่งกำเนิดแสง แสงที่ออกจากแหล่งกำเนิดแสงเดินทางเป็นเส้นตรงเสมอ",
      en: "A torch, the Sun and a firefly all make their own light. Things like these are called light sources. Light from a light source always travels in straight lines.",
    },
    steps: [
      {
        key: "beam",
        title: { th: "เปิดไฟฉาย", en: "Switch on the torch" },
        body: {
          th: "ในห้องมืด แสงจากไฟฉายพุ่งตรงไปถึงผนัง เกิดเป็นวงสว่าง ทุกเส้นทางที่แสงเดินทางเป็นเส้นตรง ไม่โค้ง ไม่งอ",
          en: "In the dark room, light from the torch shoots straight across to the wall and makes a bright circle. Every path the light takes is a straight line, with no curves or bends.",
        },
      },
      {
        key: "cards",
        title: { th: "รูต้องตรงกัน", en: "The holes must line up" },
        body: {
          th: "เจาะรูกระดาษแข็ง 3 แผ่นให้ตรงกัน แสงลอดผ่านรูทั้งสามไปถึงผนังได้ แต่พอเลื่อนแผ่นกลางออกนิดเดียว แสงก็ไปไม่ถึง เพราะแสงเลี้ยวอ้อมไม่ได้",
          en: "Three cards with a hole in each stand in a row. When the holes line up, light gets through all three to the wall. Slide the middle card just a little and the light can't get there, because light can't bend round corners.",
        },
      },
    ],
    fact: {
      th: "แสงเดินทางเร็วมาก หนึ่งวินาทีไปได้ไกลราว 300,000 กิโลเมตร แสงจากดวงอาทิตย์ใช้เวลาประมาณ 8 นาทีกว่าจะมาถึงโลก",
      en: "Light is incredibly fast: about 300,000 kilometres every second. Sunlight takes about 8 minutes to reach the Earth.",
    },
  },
  {
    id: "through",
    title: { th: "แสงผ่านอะไรได้บ้าง", en: "What can light get through?" },
    intro: {
      th: "ลองเอาของ 3 อย่างมาขวางแสงไฟฉายทีละอย่าง บางอย่างให้แสงผ่านไปได้เกือบหมด บางอย่างผ่านได้บางส่วน บางอย่างแสงผ่านไม่ได้เลย",
      en: "Put three things in the torch's beam, one at a time. Some let almost all the light through, some let a little through, and some let none through at all.",
    },
    steps: [
      {
        key: "clear",
        title: { th: "โปร่งใส", en: "Transparent" },
        body: {
          th: "แสงผ่านแผ่นกระจกใสไปได้เกือบหมด ผนังข้างหลังยังสว่าง และมองทะลุเห็นของข้างหลังได้ชัด ของแบบนี้เรียกว่าตัวกลางโปร่งใส เช่น กระจกใส น้ำใส และอากาศ",
          en: "Almost all the light goes through the clear glass. The wall behind stays bright, and you can see clearly through it. Things like this are transparent, like clear glass, clean water and air.",
        },
      },
      {
        key: "frosted",
        title: { th: "โปร่งแสง", en: "Translucent" },
        body: {
          th: "กระดาษไขให้แสงผ่านไปได้บางส่วน แสงที่ผ่านไปกระจายออก ผนังข้างหลังจึงสลัวลง และมองผ่านเห็นแค่ลางๆ ของแบบนี้เรียกว่าตัวกลางโปร่งแสง เช่น กระดาษไข และกระจกฝ้า",
          en: "Tracing paper lets some of the light through and spreads it out. The wall behind goes dimmer, and you can only see blurry shapes through it. Things like this are translucent, like tracing paper and frosted glass.",
        },
      },
      {
        key: "solid",
        title: { th: "ทึบแสง", en: "Opaque" },
        body: {
          th: "แสงผ่านแผ่นไม้ไม่ได้เลย ข้างหลังแผ่นไม้จึงมืด เกิดเป็นเงาบนผนัง ของแบบนี้เรียกว่าวัตถุทึบแสง เช่น ไม้ เหล็ก หนังสือ และตัวเราเอง",
          en: "No light gets through the wooden board at all, so it's dark behind it and a shadow appears on the wall. Things like this are opaque, like wood, metal, books, and you.",
        },
      },
    ],
    fact: {
      th: "หน้าต่างห้องน้ำมักใช้กระจกฝ้าซึ่งโปร่งแสง แสงแดดส่องเข้ามาได้ แต่คนข้างนอกมองเข้ามาไม่เห็น",
      en: "Bathroom windows often use frosted glass. It's translucent: sunlight gets in, but nobody outside can see in.",
    },
  },
  {
    id: "shadow",
    title: { th: "เงาเกิดขึ้นได้อย่างไร", en: "How shadows form" },
    intro: {
      th: "เงาเกิดขึ้นเมื่อวัตถุทึบแสงขวางทางเดินของแสง แสงผ่านวัตถุไม่ได้และเลี้ยวอ้อมไม่ได้ ข้างหลังวัตถุจึงมืด",
      en: "A shadow forms when something opaque gets in the way of light. The light can't go through it and can't bend round it, so behind it, it's dark.",
    },
    steps: [
      {
        key: "block",
        title: {
          th: "เงาอยู่ฝั่งตรงข้ามกับแสง",
          en: "Shadows fall away from the light",
        },
        body: {
          th: "กระต่ายกระดาษแข็งยืนขวางแสงอยู่ เงาของมันไปตกบนผนังข้างหลัง อยู่ฝั่งตรงข้ามกับไฟฉายเสมอ น้องหิ่งห้อยบินเข้าไปหลบหลังกระต่าย ตรงนั้นมืดเพราะแสงส่องไปไม่ถึง",
          en: "A cardboard rabbit stands in the beam. Its shadow falls on the wall behind it, always on the side away from the torch. Flick flies in behind the rabbit, where it's dark because the light can't reach.",
        },
      },
      {
        key: "shape",
        title: {
          th: "เงามีรูปร่างตามขอบ",
          en: "A shadow has the thing's outline",
        },
        body: {
          th: "กระต่าย นก และแมว ต่างก็มีเงารูปร่างเหมือนขอบนอกของตัวเอง แต่เงาไม่มีสีและไม่มีหน้าตา เพราะเงาเป็นแค่บริเวณที่แสงส่องไปไม่ถึง",
          en: "A rabbit, a bird and a cat: each one's shadow has the same outline as its edges. But a shadow has no colours and no face, because it's just the place the light can't reach.",
        },
      },
      {
        key: "turn",
        title: {
          th: "หมุนวัตถุ เงาเปลี่ยนรูป",
          en: "Turn it, and the shadow changes",
        },
        body: {
          th: "หันหมวกปาร์ตี้ด้านข้างเข้าหาไฟฉาย เงาเป็นรูปสามเหลี่ยม พอหันปลายแหลมเข้าหาไฟฉาย เงากลายเป็นวงกลม ของชิ้นเดียวกันจึงทำเงาได้หลายแบบ",
          en: "With its side to the torch, a party hat's shadow is a triangle. Turn its point towards the torch and the shadow becomes a circle. One thing can make lots of different shadows.",
        },
      },
    ],
    fact: {
      th: "หนังตะลุงทางภาคใต้ใช้ตัวหนังฉลุลายขวางแสงไฟ ให้เงาไปเล่นเป็นเรื่องราวบนจอผ้าขาว",
      en: "Nang talung, the shadow puppet theatre of southern Thailand, uses puppets cut from leather to block a lamp's light, so their shadows act out stories on a white cloth screen.",
    },
  },
  {
    id: "size",
    title: { th: "เงาเล็ก เงาใหญ่", en: "Big shadows, small shadows" },
    intro: {
      th: "วัตถุชิ้นเดิมทำเงาได้หลายขนาด ขึ้นอยู่กับว่าวัตถุอยู่ห่างจากแหล่งกำเนิดแสงแค่ไหน และแสงส่องมาจากทางไหน",
      en: "The same thing can make shadows of different sizes. It depends on how far it is from the light, and which way the light comes from.",
    },
    steps: [
      {
        key: "near",
        title: { th: "ใกล้ไฟ เงาใหญ่", en: "Nearer the light, bigger shadow" },
        body: {
          th: "ตุ๊กตาหมีเลื่อนเข้าใกล้ไฟฉาย บังแสงไว้มากขึ้น เงาบนผนังก็ใหญ่ขึ้น พอเลื่อนกลับไปใกล้ผนัง เงาก็เล็กลงจนเกือบเท่าตัวจริง",
          en: "As the teddy slides towards the torch, it blocks more of the light and its shadow on the wall grows. Slide it back towards the wall and the shadow shrinks to almost its real size.",
        },
      },
      {
        key: "long",
        title: { th: "แสงต่ำ เงายาว", en: "Low light, long shadow" },
        body: {
          th: "ไฟฉายอยู่สูงเหนือหัวตุ๊กตาไม้ เงาสั้นนิดเดียว พอไฟฉายต่ำลง เงาก็ยาวขึ้นเรื่อยๆ เงาของเราก็เป็นแบบนี้ ตอนเที่ยงเงาสั้น ตอนเช้ากับตอนเย็นเงายาว",
          en: "With the torch high above the wooden doll, its shadow is tiny. As the torch goes lower, the shadow grows longer and longer. Your shadow does the same: short at midday, long in the morning and evening.",
        },
      },
    ],
    fact: {
      th: "คนสมัยก่อนดูเวลาจากเงา เงาบนนาฬิกาแดดจะค่อยๆ หมุนไปและเปลี่ยนความยาวตลอดทั้งวัน",
      en: "Long ago, people told the time with shadows: a sundial's shadow swings round and changes length through the day.",
    },
  },
  {
    id: "bounce",
    title: { th: "แสงสะท้อน", en: "Light bounces" },
    intro: {
      th: "แสงเดินทางเป็นเส้นตรง แต่เมื่อตกกระทบวัตถุ แสงจะสะท้อนออกมา ผิวที่เรียบและมันวาวอย่างกระจกเงาสะท้อนแสงได้ดีที่สุด",
      en: "Light travels in straight lines, but when it hits something it bounces off. Smooth, shiny surfaces like mirrors bounce it best.",
    },
    steps: [
      {
        key: "mirror",
        title: {
          th: "กระจกเงาพาแสงเลี้ยว",
          en: "A mirror sends light round a corner",
        },
        body: {
          th: "ตุ๊กตาหมีซ่อนอยู่หลังกล่อง ไฟฉายส่องไปไม่ถึง แต่พอส่องไฟฉายไปที่กระจกเงาบนผนัง แสงสะท้อนออกมาเป็นเส้นตรงเส้นใหม่ ไปตกที่ตุ๊กตาหมีพอดี",
          en: "The teddy is hiding behind a box where the torch can't reach. Shine the torch at the mirror on the wall, and the light bounces off in a new straight line, right onto the teddy.",
        },
      },
      {
        key: "see",
        title: {
          th: "เรามองเห็นได้เพราะแสงเข้าตา",
          en: "We see when light reaches our eyes",
        },
        body: {
          th: "แสงจากไฟฉายตกกระทบตุ๊กตาหมี แล้วสะท้อนเข้าตาน้องหิ่งห้อย น้องหิ่งห้อยจึงมองเห็นตุ๊กตา พอปิดไฟฉาย ไม่มีแสงสะท้อนเข้าตา ก็มองไม่เห็น แต่เรายังเห็นน้องหิ่งห้อย เพราะหิ่งห้อยมีแสงในตัวเอง",
          en: "Torchlight lands on the teddy and bounces into Flick's eyes, so Flick sees the teddy. Switch the torch off and no light bounces into Flick's eyes, so the teddy can't be seen. But you can still see Flick, because a firefly makes its own light.",
        },
      },
    ],
    fact: {
      th: "แผ่นสะท้อนแสงบนจักรยานและเสื้อสะท้อนแสง สะท้อนแสงไฟหน้ารถกลับไปเข้าตาคนขับ คนขับจึงมองเห็นเราได้ชัดในที่มืด",
      en: "Reflectors on bikes and safety vests bounce car headlights straight back to the driver, so the driver can see you clearly in the dark.",
    },
    note: {
      th: "อย่าส่องไฟฉายหรือแสงเลเซอร์เข้าตาใคร และอย่ามองดวงอาทิตย์โดยตรง",
      en: "Never shine a torch or a laser into anyone's eyes, and never look straight at the Sun.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const MATERIALS = ["glass", "paper", "wood"] as const;
export type MaterialId = (typeof MATERIALS)[number];
export const SPOTS = ["near", "middle", "far"] as const;
export type SpotId = (typeof SPOTS)[number];

/** What each material does to the torch's light, and the shadow it leaves. */
export const MATERIAL: Record<
  MaterialId,
  { name: Text; verdict: Text; why: Text }
> = {
  glass: {
    name: { th: "กระจกใส", en: "Clear glass" },
    verdict: { th: "แทบไม่มีเงา", en: "Hardly any shadow" },
    why: {
      th: "กระจกใสเป็นตัวกลางโปร่งใส แสงผ่านไปได้เกือบหมด จึงแทบไม่เกิดเงา เห็นแค่เงาของไม้ที่ถือดาวไว้",
      en: "Clear glass is transparent: almost all the light goes straight through, so there's hardly any shadow, just the shadow of the stick holding the star.",
    },
  },
  paper: {
    name: { th: "กระดาษไข", en: "Tracing paper" },
    verdict: { th: "เงาจางๆ", en: "A pale shadow" },
    why: {
      th: "กระดาษไขเป็นตัวกลางโปร่งแสง แสงผ่านไปได้บางส่วน เงาจึงจาง",
      en: "Tracing paper is translucent: some of the light gets through, so the shadow is pale.",
    },
  },
  wood: {
    name: { th: "ไม้", en: "Wood" },
    verdict: { th: "เงาเข้ม", en: "A dark shadow" },
    why: {
      th: "ไม้เป็นวัตถุทึบแสง แสงผ่านไม่ได้เลย จึงเกิดเงาเข้ม",
      en: "Wood is opaque: no light gets through at all, so it makes a dark shadow.",
    },
  },
};

/** Where the star stands, and how big that makes its shadow next to the star itself. */
export const SPOT: Record<SpotId, { name: Text; size: Text }> = {
  near: {
    name: { th: "ใกล้ไฟฉาย", en: "Near the torch" },
    size: {
      th: "ดาวอยู่ใกล้ไฟฉาย บังแสงไว้มาก เงาจึงใหญ่กว่าดาวตั้งสามเท่า",
      en: "Near the torch, the star blocks a lot of the light, so its shadow is more than three times its size.",
    },
  },
  middle: {
    name: { th: "ตรงกลาง", en: "In the middle" },
    size: {
      th: "ดาวอยู่ตรงกลาง เงาใหญ่กว่าดาวราวสองเท่า",
      en: "Halfway along, the shadow is about twice the star's size.",
    },
  },
  far: {
    name: { th: "ใกล้ผนัง", en: "Near the wall" },
    size: {
      th: "ดาวอยู่ใกล้ผนัง เงาใหญ่กว่าดาวนิดเดียว และขอบคมชัด",
      en: "Near the wall, the shadow is only a little bigger than the star, with sharp edges.",
    },
  },
};

/** For the glass star, wherever it stands. */
export const GLASS_ANYWHERE: Text = {
  th: "จะวางใกล้หรือไกล ดาวกระจกใสก็แทบไม่มีเงาเหมือนกัน",
  en: "Near or far, the glass star still makes hardly any shadow.",
};

export const PLAY = {
  title: { th: "ลองส่องดูเอง", en: "Try it yourself" },
  intro: {
    th: "เลือกว่าดาวทำจากอะไร และวางห่างจากไฟฉายแค่ไหน แล้วดูเงาของดาวบนผนัง",
    en: "Choose what the star is made of and how far from the torch it stands, then look at its shadow on the wall.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าแสงกับเงาทำอะไรได้บ้าง",
    en: "How much do you remember about light and shadows?",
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
    q: { th: "ข้อไหนเป็นแหล่งกำเนิดแสง", en: "Which of these is a light source?" },
    choices: [
      { th: "กระจกเงา", en: "A mirror" },
      { th: "หิ่งห้อย", en: "A firefly" },
      { th: "ดวงจันทร์", en: "The Moon" },
    ],
    answer: 1,
    why: {
      th: "หิ่งห้อยสร้างแสงได้เอง ส่วนกระจกเงากับดวงจันทร์แค่สะท้อนแสงที่มาจากที่อื่น",
      en: "A firefly makes its own light. A mirror and the Moon only bounce back light that comes from somewhere else.",
    },
  },
  {
    q: { th: "ข้อไหนเป็นวัตถุทึบแสง", en: "Which of these is opaque?" },
    choices: [
      { th: "กระจกใส", en: "Clear glass" },
      { th: "กระดาษไข", en: "Tracing paper" },
      { th: "หนังสือ", en: "A book" },
    ],
    answer: 2,
    why: {
      th: "แสงผ่านหนังสือไม่ได้เลย ส่วนกระจกใสโปร่งใส และกระดาษไขโปร่งแสง",
      en: "No light gets through a book. Clear glass is transparent and tracing paper is translucent.",
    },
  },
  {
    q: {
      th: "ส่องไฟฉายจากทางซ้ายของแจกัน เงาจะไปตกทางไหน",
      en: "A torch shines on a vase from the left. Where does the shadow fall?",
    },
    choices: [
      { th: "ทางซ้ายของแจกัน", en: "To the left of the vase" },
      { th: "ทางขวาของแจกัน", en: "To the right of the vase" },
      { th: "บนแจกัน", en: "On top of the vase" },
    ],
    answer: 1,
    why: {
      th: "เงาอยู่ฝั่งตรงข้ามกับแหล่งกำเนิดแสงเสมอ แสงมาจากทางซ้าย เงาจึงไปทางขวา",
      en: "A shadow is always on the side away from the light. Light from the left means a shadow to the right.",
    },
  },
  {
    q: {
      th: "อยากให้เงามือบนผนังใหญ่ขึ้น ต้องทำอย่างไร",
      en: "How can you make your hand's shadow on the wall bigger?",
    },
    choices: [
      { th: "ยื่นมือเข้าใกล้ไฟฉาย", en: "Move your hand nearer the torch" },
      { th: "ยื่นมือเข้าใกล้ผนัง", en: "Move your hand nearer the wall" },
      { th: "ปิดไฟฉาย", en: "Switch the torch off" },
    ],
    answer: 0,
    why: {
      th: "มือยิ่งอยู่ใกล้ไฟฉาย ยิ่งบังแสงไว้มาก เงาจึงใหญ่ขึ้น",
      en: "The nearer your hand is to the torch, the more light it blocks, so the shadow gets bigger.",
    },
  },
  {
    q: {
      th: "ทำไมเราจึงมองเห็นหนังสือบนโต๊ะ",
      en: "Why can you see a book on a table?",
    },
    choices: [
      { th: "ตาของเราส่งแสงไปที่หนังสือ", en: "Your eyes shine light at it" },
      {
        th: "แสงสะท้อนจากหนังสือเข้าตาเรา",
        en: "Light bounces off it into your eyes",
      },
      { th: "หนังสือมีแสงในตัวเอง", en: "The book makes its own light" },
    ],
    answer: 1,
    why: {
      th: "แสงจากหลอดไฟหรือดวงอาทิตย์ตกกระทบหนังสือ แล้วสะท้อนเข้าตาเรา เราจึงมองเห็น",
      en: "Light from a lamp or the Sun lands on the book and bounces into your eyes. That's how you see it.",
    },
  },
];

export const FINALE = {
  title: { th: "ออกไปตามหาเงากัน", en: "Go shadow hunting" },
  body: {
    th: "พรุ่งนี้ลองดูเงาของตัวเองตอนเช้า ตอนเที่ยง และตอนเย็น ว่ายาวแค่ไหน และชี้ไปทางไหน หรือคืนนี้ลองเอาไฟฉายมาทำเงามือเป็นรูปสัตว์บนผนังดูสิ",
    en: "Tomorrow, look at your shadow in the morning, at midday and in the evening. How long is it, and which way does it point? Or tonight, grab a torch and make animal shadows on the wall with your hands.",
  },
};
