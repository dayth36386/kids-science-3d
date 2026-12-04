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
    id: "stuff",
    title: { th: "ของในครัวทำจากอะไร", en: "What things are made of" },
    intro: {
      th: "ช้อน หม้อ ยางรัดของ แก้วน้ำ ของในครัวทำจากวัสดุต่างกัน และวัสดุแต่ละอย่างก็มีนิสัยของตัวเอง",
      en: "Spoons, pots, rubber bands and glasses: kitchen things are made of different materials, and each material behaves in its own way.",
    },
    steps: [
      {
        key: "wood",
        title: { th: "ไม้", en: "Wood" },
        body: {
          th: "ทัพพีไม้แข็งแรงแต่เบา ลอยน้ำได้ และไม่ร้อนง่าย เราจึงใช้คนแกงร้อนๆ ได้โดยไม่ลวกมือ",
          en: "A wooden spoon is strong but light. It floats, and it doesn't get hot easily, so you can stir hot soup with it without burning your hand.",
        },
      },
      {
        key: "metal",
        title: { th: "โลหะ", en: "Metal" },
        body: {
          th: "หม้อและช้อนโลหะแข็งแรงและเป็นมันวาว ความร้อนเดินทางผ่านโลหะได้ดีมาก หม้อจึงร้อนเร็วเวลาตั้งไฟ แต่ช้อนโลหะที่แช่ในแกงก็ร้อนจนจับไม่ได้",
          en: "Metal pots and spoons are strong and shiny. Heat travels through metal very well, so a pot heats up fast on the stove, but a metal spoon left in hot soup gets too hot to hold.",
        },
      },
      {
        key: "rubber",
        title: { th: "ยาง", en: "Rubber" },
        body: {
          th: "ยางยืดได้ และพอปล่อยก็หดกลับเป็นรูปเดิม ยางยังกันน้ำและไม่ลื่น จึงใช้ทำยางรัดของ ถุงมือล้างจาน และไม้พายยาง",
          en: "Rubber stretches, and springs back when you let go. It keeps water out and doesn't slip, so it's used for rubber bands, washing-up gloves and spatulas.",
        },
      },
      {
        key: "glass",
        title: { th: "แก้วกับพลาสติก", en: "Glass and plastic" },
        body: {
          th: "แก้วใสจนมองทะลุได้ แต่ทำตกแล้วแตก พลาสติกก็ใสได้ แต่เบากว่าและตกไม่แตก เราจึงเลือกวัสดุให้เหมาะกับงาน",
          en: "Glass is clear enough to see through, but it breaks if you drop it. Plastic can be clear too, but it's lighter and bounces instead of breaking. So we pick the material that suits the job.",
        },
      },
    ],
    fact: {
      th: "ด้ามกระทะส่วนใหญ่ทำจากไม้หรือพลาสติก เพราะวัสดุพวกนี้ไม่พาความร้อนมาถึงมือเรา",
      en: "Most pan handles are wood or plastic, because those materials don't carry the heat to your hand.",
    },
  },
  {
    id: "melt",
    title: { th: "ร้อนก็ละลาย เย็นก็แข็ง", en: "Melt it, set it" },
    intro: {
      th: "ของบางอย่างเปลี่ยนจากของแข็งเป็นของเหลว แล้วกลับเป็นของแข็งได้อีก แค่เพิ่มหรือลดความร้อน",
      en: "Some things turn from solid to liquid and back again. All it takes is a little heat, or a little cold.",
    },
    steps: [
      {
        key: "choc",
        title: { th: "ช็อกโกแลตละลาย", en: "Chocolate melts" },
        body: {
          th: "ช็อกโกแลตเป็นของแข็ง มีรูปร่างของตัวเอง พอโดนความร้อนจะค่อยๆ เปลี่ยนเป็นของเหลว ไหลไปตามรูปกระทะ เราเรียกว่าการหลอมเหลว",
          en: "Chocolate is a solid: it keeps its own shape. Warm it up and it slowly turns into a liquid that runs to fill the pan. This is called melting.",
        },
      },
      {
        key: "mould",
        title: { th: "เย็นแล้วแข็งตัว", en: "Cold sets it" },
        body: {
          th: "เทช็อกโกแลตเหลวลงพิมพ์แล้วแช่ตู้เย็น มันจะแข็งตัวกลับเป็นของแข็งในรูปร่างใหม่ และยังเป็นช็อกโกแลตเหมือนเดิม เราเรียกว่าการแข็งตัว",
          en: "Pour the runny chocolate into a mould and chill it. It sets back into a solid with a new shape, and it's still chocolate. Turning from liquid back to solid is called freezing, even when nothing is icy.",
        },
      },
      {
        key: "candle",
        title: { th: "เทียนก็เหมือนกัน", en: "Candle wax too" },
        body: {
          th: "ไขเทียนตรงใกล้เปลวไฟละลายเป็นของเหลว พอไหลลงมาไกลจากไฟก็เย็นลงแล้วแข็งตัวอีกครั้ง เนยในกระทะร้อนก็ละลายแบบเดียวกัน",
          en: "Wax near the flame melts into a liquid. As it runs down, away from the heat, it cools and sets again. Butter melts in a hot pan the same way.",
        },
      },
      {
        key: "egg",
        title: {
          th: "บางอย่างย้อนกลับไม่ได้",
          en: "Some changes can't be undone",
        },
        body: {
          th: "ความร้อนทำให้ไข่ดิบสุก ไข่ขาวใสๆ กลายเป็นสีขาวทึบ แต่ปล่อยให้เย็นแค่ไหนก็ไม่กลับเป็นไข่ดิบ เพราะความร้อนทำให้เกิดสารใหม่ ต่างจากช็อกโกแลตที่แค่เปลี่ยนสถานะ",
          en: "Heat cooks a raw egg: the clear white turns solid white. Cool it down and it still won't turn raw again, because the heat made something new. Melted chocolate only changed state.",
        },
      },
    ],
    fact: {
      th: "ช็อกโกแลตละลายในปากได้ เพราะมันเริ่มละลายที่อุณหภูมิต่ำกว่าร่างกายของเรานิดเดียว",
      en: "Chocolate melts in your mouth because it starts to melt just below the temperature of your body.",
    },
    note: {
      th: "ต้องมีผู้ใหญ่อยู่ด้วยทุกครั้งที่ใช้เตาหรือจุดเทียน",
      en: "Always have a grown-up with you when you use the stove or light a candle.",
    },
  },
  {
    id: "dissolve",
    title: { th: "ละลายหายไปไหน", en: "Where did it go?" },
    intro: {
      th: "ใส่เกลือลงในน้ำแล้วคน เกลือหายไป แต่น้ำกลับเค็ม มาดูกันว่าเกิดอะไรขึ้น",
      en: "Stir salt into water and it vanishes, yet the water tastes salty. Let's see what happened.",
    },
    steps: [
      {
        key: "drop",
        title: { th: "น้องเกลือกระโดดลงน้ำ", en: "In jumps Pinch" },
        body: {
          th: "เกลือแตกออกเป็นชิ้นเล็กมากจนมองไม่เห็น แล้วกระจายไปทั่วน้ำ กลายเป็นน้ำเกลือ ของผสมที่มีของละลายอยู่ในน้ำแบบนี้ เราเรียกว่าสารละลาย",
          en: "The salt breaks into bits far too small to see, and they spread all through the water to make salt water. A mixture like this, with something dissolved in it, is called a solution.",
        },
      },
      {
        key: "stir",
        title: { th: "คนแล้วละลายเร็วขึ้น", en: "Stirring speeds it up" },
        body: {
          th: "น้ำตาลก็ละลายน้ำได้ ถ้าคนหรือใช้น้ำอุ่นจะละลายเร็วขึ้น แต่ถ้าใส่มากเกินไป ส่วนที่เกินจะกองอยู่ก้นแก้ว เพราะน้ำรับไม่ไหวแล้ว",
          en: "Sugar dissolves too. Stirring, or using warm water, makes it dissolve faster. But add too much and the extra just sits at the bottom, because the water can't take any more.",
        },
      },
      {
        key: "sand",
        title: {
          th: "ทรายกับน้ำมันไม่ละลาย",
          en: "Sand and oil don't dissolve",
        },
        body: {
          th: "ทรายจมลงก้นแก้ว ส่วนน้ำมันลอยเป็นชั้นอยู่ข้างบน คนแรงแค่ไหนก็ไม่หายไป พอวางไว้สักพักก็แยกกันเหมือนเดิม",
          en: "Sand sinks to the bottom, and oil floats in a layer on top. However hard you stir, they don't vanish, and after a moment they separate again.",
        },
      },
    ],
    fact: {
      th: "น้ำทะเลเค็มเพราะมีเกลือละลายอยู่ น้ำทะเล 1 ลิตรมีเกลือราว 35 กรัม หรือประมาณ 2 ช้อนโต๊ะ",
      en: "Sea water is salty because salt is dissolved in it: about 35 grams, or 2 tablespoons, in every litre.",
    },
  },
  {
    id: "separate",
    title: { th: "แยกออกจากกัน", en: "Sorting it out" },
    intro: {
      th: "ของที่ผสมกันอยู่แยกออกจากกันได้ ถ้าเลือกวิธีให้เหมาะกับของแต่ละอย่าง",
      en: "Things that are mixed together can be separated again, if you pick the right way for each one.",
    },
    steps: [
      {
        key: "sieve",
        title: { th: "ร่อนด้วยตะแกรง", en: "Sieve it" },
        body: {
          th: "ตะแกรงหรือกระชอนมีรูเล็กๆ ของที่เล็กกว่ารูลอดผ่านไปได้ ส่วนของชิ้นใหญ่ค้างอยู่ข้างบน เช่น ใช้กระชอนช้อนถั่วขึ้นจากน้ำ หรือร่อนแป้งให้ก้อนแป้งค้างไว้",
          en: "A sieve has small holes. Things smaller than the holes fall through, and bigger things stay on top: beans lifted out of water, or lumps sifted out of flour.",
        },
      },
      {
        key: "filter",
        title: { th: "กรองให้ใส", en: "Filter it" },
        body: {
          th: "เทน้ำขุ่นผ่านกระดาษกรองหรือผ้าขาวบาง น้ำซึมผ่านรูเล็กจิ๋วได้ แต่เม็ดทรายผ่านไม่ได้ จึงค้างอยู่บนกระดาษ ได้น้ำใสไหลออกมา",
          en: "Pour muddy water through filter paper or a thin cloth. Water seeps through the tiny holes but the grains of sand can't, so they stay on the paper and clear water comes out.",
        },
      },
      {
        key: "settle",
        title: { th: "ตั้งไว้ให้ตกตะกอน", en: "Let it settle" },
        body: {
          th: "ตั้งน้ำขุ่นทิ้งไว้ ทรายหนักกว่าน้ำจะค่อยๆ จมลงไปกองที่ก้น เรียกว่าการตกตะกอน แล้วค่อยๆ รินน้ำใสด้านบนออก",
          en: "Leave muddy water to stand. Sand is heavier than water, so it slowly sinks and gathers at the bottom. This is called settling. Then gently pour the clear water off the top.",
        },
      },
      {
        key: "magnet",
        title: { th: "ดูดด้วยแม่เหล็ก", en: "Use a magnet" },
        body: {
          th: "แม่เหล็กดูดเหล็กได้ แต่ไม่ดูดทราย เกลือ หรือไม้ เราจึงใช้แม่เหล็กแยกผงเหล็กออกจากทรายได้ในพริบตา",
          en: "A magnet pulls on iron, but not on sand, salt or wood. So a magnet can pick iron filings out of sand in a blink.",
        },
      },
      {
        key: "dry",
        title: { th: "ให้น้ำระเหยไป", en: "Dry it out" },
        body: {
          th: "เกลือละลายอยู่ในน้ำ กรองยังไงก็ไม่ออก แต่ถ้าตั้งน้ำเกลือไว้กลางแดดหรืออุ่นให้ร้อน น้ำจะระเหยไปจนหมด เหลือเกล็ดเกลือไว้ และน้องเกลือก็กลับมาแล้ว",
          en: "Salt is dissolved in the water, so no filter can catch it. But leave salt water in the sun, or warm it, and the water evaporates away, leaving salt crystals behind. And Pinch is back!",
        },
      },
    ],
    fact: {
      th: "นาเกลือที่สมุทรสาครและสมุทรสงครามปล่อยน้ำทะเลเข้านา แล้วให้แดดกับลมช่วยระเหยน้ำจนเหลือแต่เกลือ",
      en: "Salt farms in Samut Sakhon and Samut Songkhram let sea water into shallow fields, then the sun and wind dry it until only salt is left.",
    },
    note: {
      th: "น้ำที่กรองหรือตกตะกอนแล้วอาจยังมีเชื้อโรค ต้องต้มให้เดือดก่อนดื่ม",
      en: "Water that has been filtered or settled can still have germs in it. Boil it before you drink it.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const ITEMS = ["salt", "sand", "iron", "beans"] as const;
export type ItemId = (typeof ITEMS)[number];
export const METHODS = ["sieve", "filter", "settle", "magnet", "dry"] as const;
export type MethodId = (typeof METHODS)[number];

/** does it work: yes, yes but there's a quicker way, or no */
export type Verdict = "yes" | "slow" | "no";

export const ITEM: Record<ItemId, { name: Text }> = {
  salt: { name: { th: "เกลือ", en: "Salt" } },
  sand: { name: { th: "ทราย", en: "Sand" } },
  iron: { name: { th: "ผงเหล็ก", en: "Iron filings" } },
  beans: { name: { th: "ถั่วเขียว", en: "Mung beans" } },
};

export const METHOD: Record<MethodId, { name: Text }> = {
  sieve: { name: { th: "ร่อนด้วยกระชอน", en: "Sieve it" } },
  filter: { name: { th: "กรอง", en: "Filter it" } },
  settle: { name: { th: "ตั้งให้ตกตะกอน", en: "Let it settle" } },
  magnet: { name: { th: "ใช้แม่เหล็ก", en: "Use a magnet" } },
  dry: { name: { th: "ให้น้ำระเหย", en: "Dry it out" } },
};

const SLOW: Text = {
  th: "ได้คืนมา แต่ต้องรอน้ำระเหยนานมาก กรองหรือตกตะกอนเร็วกว่า",
  en: "You get it back, but waiting for the water to evaporate takes ages. Filtering or settling is quicker.",
};

/** What happens for each thing in the water and each way of getting it back. */
export const OUTCOME: Record<
  ItemId,
  Record<MethodId, { verdict: Verdict; why: Text }>
> = {
  salt: {
    sieve: {
      verdict: "no",
      why: {
        th: "เกลือละลายเป็นชิ้นเล็กจิ๋ว ลอดรูกระชอนไปกับน้ำหมด",
        en: "The dissolved salt is far smaller than the holes, so it goes straight through with the water.",
      },
    },
    filter: {
      verdict: "no",
      why: {
        th: "เกลือที่ละลายแล้วเล็กกว่ารูของกระดาษกรอง จึงผ่านไปกับน้ำ น้ำที่ได้ยังเค็มอยู่",
        en: "Dissolved salt is smaller than the holes in filter paper, so it passes through. The water that comes out is still salty.",
      },
    },
    settle: {
      verdict: "no",
      why: {
        th: "เกลือที่ละลายแล้วไม่จมลงก้น ตั้งไว้นานแค่ไหนน้ำก็ยังเค็ม",
        en: "Dissolved salt never sinks. However long you wait, the water stays salty.",
      },
    },
    magnet: {
      verdict: "no",
      why: { th: "แม่เหล็กไม่ดูดเกลือ", en: "Magnets don't pull on salt." },
    },
    dry: {
      verdict: "yes",
      why: {
        th: "น้ำระเหยไป เหลือเกล็ดเกลือไว้ในจาน แบบเดียวกับนาเกลือ",
        en: "The water evaporates and leaves the salt crystals in the dish, just like a salt farm.",
      },
    },
  },
  sand: {
    sieve: {
      verdict: "no",
      why: {
        th: "เม็ดทรายเล็กกว่ารูกระชอน จึงลอดผ่านไปพร้อมน้ำ",
        en: "Grains of sand are smaller than the holes, so they go through with the water.",
      },
    },
    filter: {
      verdict: "yes",
      why: {
        th: "กระดาษกรองกันเม็ดทรายไว้ ปล่อยให้น้ำใสไหลผ่านไป",
        en: "The filter paper holds back the sand and lets clear water through.",
      },
    },
    settle: {
      verdict: "yes",
      why: {
        th: "ทรายหนักกว่าน้ำ จึงจมลงก้น แล้วรินน้ำใสออกได้",
        en: "Sand is heavier than water, so it sinks and you can pour the clear water off.",
      },
    },
    magnet: {
      verdict: "no",
      why: { th: "แม่เหล็กไม่ดูดทราย", en: "Magnets don't pull on sand." },
    },
    dry: { verdict: "slow", why: SLOW },
  },
  iron: {
    sieve: {
      verdict: "no",
      why: {
        th: "ผงเหล็กเล็กกว่ารูกระชอน ลอดผ่านไปได้",
        en: "Iron filings are smaller than the holes, so they slip through.",
      },
    },
    filter: {
      verdict: "yes",
      why: {
        th: "กระดาษกรองกันผงเหล็กไว้ได้",
        en: "The filter paper holds the iron filings back.",
      },
    },
    settle: {
      verdict: "yes",
      why: {
        th: "เหล็กหนักกว่าน้ำมาก จมลงก้นอย่างรวดเร็ว",
        en: "Iron is much heavier than water, so it sinks quickly.",
      },
    },
    magnet: {
      verdict: "yes",
      why: {
        th: "แม่เหล็กดูดผงเหล็กขึ้นมาหมดในพริบตา เป็นวิธีที่เร็วที่สุด",
        en: "The magnet pulls every bit of iron out in a blink. It's the quickest way of all.",
      },
    },
    dry: { verdict: "slow", why: SLOW },
  },
  beans: {
    sieve: {
      verdict: "yes",
      why: {
        th: "เม็ดถั่วใหญ่กว่ารูกระชอน จึงค้างอยู่ ส่วนน้ำไหลผ่านไป",
        en: "The beans are bigger than the holes, so they stay in the sieve and the water runs through.",
      },
    },
    filter: {
      verdict: "slow",
      why: {
        th: "ได้ผล แต่ถั่วเม็ดใหญ่ ใช้กระชอนง่ายและเร็วกว่า",
        en: "It works, but beans are big: a sieve is quicker and easier.",
      },
    },
    settle: {
      verdict: "yes",
      why: {
        th: "ถั่วจมลงก้น จึงรินน้ำออกได้",
        en: "The beans sink, so you can pour the water off.",
      },
    },
    magnet: {
      verdict: "no",
      why: { th: "แม่เหล็กไม่ดูดถั่ว", en: "Magnets don't pull on beans." },
    },
    dry: { verdict: "slow", why: SLOW },
  },
};

export const PLAY = {
  title: { th: "ลองแยกดูเอง", en: "Your turn to sort it" },
  intro: {
    th: "เลือกของที่จะใส่ลงในน้ำ แล้วเลือกวิธีเอามันกลับคืน วิธีไหนได้ผล วิธีไหนไม่ได้ผล",
    en: "Pick something to mix into water, then pick a way to get it back out. Which ways work, and which don't?",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าในครัววิทยาศาสตร์เราทดลองอะไรกันไปบ้าง",
    en: "Can you remember what we tried out in the Kitchen Lab?",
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
      th: "ถ้าจะคนแกงร้อนๆ แล้วไม่ให้ร้อนมือ ควรใช้ทัพพีแบบไหน",
      en: "Which spoon should you stir hot soup with so your hand stays cool?",
    },
    choices: [
      { th: "ทัพพีโลหะ", en: "A metal spoon" },
      { th: "ทัพพีไม้", en: "A wooden spoon" },
      { th: "แบบไหนก็ร้อนเท่ากัน", en: "They get just as hot" },
    ],
    answer: 1,
    why: {
      th: "ความร้อนเดินทางผ่านไม้ได้ไม่ดี ด้ามทัพพีไม้จึงไม่ร้อน ส่วนโลหะพาความร้อนมาถึงมือ",
      en: "Heat doesn't travel well through wood, so the handle stays cool. Metal carries the heat up to your hand.",
    },
  },
  {
    q: {
      th: "เอาช็อกโกแลตที่ละลายแล้วไปแช่ตู้เย็น จะเกิดอะไรขึ้น",
      en: "What happens when you chill melted chocolate in the fridge?",
    },
    choices: [
      { th: "แข็งตัวเป็นของแข็งอีกครั้ง", en: "It sets into a solid again" },
      { th: "กลายเป็นแก๊ส", en: "It turns into a gas" },
      { th: "กลายเป็นสารใหม่", en: "It turns into something new" },
    ],
    answer: 0,
    why: {
      th: "ความเย็นทำให้ช็อกโกแลตเหลวแข็งตัว มันเปลี่ยนแค่สถานะ ยังเป็นช็อกโกแลตเหมือนเดิม",
      en: "The cold sets the runny chocolate. It only changes state, and it's still chocolate.",
    },
  },
  {
    q: {
      th: "ข้อไหนเปลี่ยนแล้วย้อนกลับไม่ได้",
      en: "Which change can't be undone?",
    },
    choices: [
      { th: "เทียนละลาย", en: "Candle wax melting" },
      { th: "ช็อกโกแลตละลาย", en: "Chocolate melting" },
      { th: "ทอดไข่ให้สุก", en: "Frying an egg" },
    ],
    answer: 2,
    why: {
      th: "ความร้อนทำให้ไข่กลายเป็นสารใหม่ ปล่อยให้เย็นก็ไม่กลับเป็นไข่ดิบ",
      en: "Heat turns the egg into something new. Cooling it won't make it raw again.",
    },
  },
  {
    q: { th: "ของอะไรละลายน้ำได้", en: "Which of these dissolves in water?" },
    choices: [
      { th: "ทราย", en: "Sand" },
      { th: "น้ำตาล", en: "Sugar" },
      { th: "น้ำมัน", en: "Oil" },
    ],
    answer: 1,
    why: {
      th: "น้ำตาลแตกเป็นชิ้นเล็กจิ๋วกระจายไปทั่วน้ำ ส่วนทรายจมและน้ำมันลอย",
      en: "Sugar breaks into tiny bits that spread through the water. Sand sinks and oil floats.",
    },
  },
  {
    q: {
      th: "อยากได้เกลือคืนจากน้ำเกลือ ต้องทำอย่างไร",
      en: "How do you get salt back out of salt water?",
    },
    choices: [
      { th: "กรองด้วยกระดาษกรอง", en: "Filter it" },
      { th: "ใช้แม่เหล็กดูด", en: "Use a magnet" },
      { th: "ให้น้ำระเหยไป", en: "Let the water evaporate" },
    ],
    answer: 2,
    why: {
      th: "เกลือละลายอยู่ในน้ำจนผ่านกระดาษกรองได้ ต้องให้น้ำระเหยไป เกลือจึงเหลืออยู่",
      en: "Dissolved salt goes right through a filter. Only when the water evaporates is the salt left behind.",
    },
  },
];

export const FINALE = {
  title: { th: "ครัวของเราคือห้องทดลอง", en: "Every kitchen is a lab" },
  body: {
    th: "ทุกครั้งที่ละลายน้ำตาล หุงข้าว หรือล้างผักในกระชอน เรากำลังทดลองวิทยาศาสตร์อยู่ ชวนผู้ใหญ่ที่บ้านมาลองทดลองด้วยกันนะ",
    en: "Every time you stir in sugar, cook rice or rinse vegetables in a sieve, you're doing science. Ask a grown-up at home to try some experiments with you.",
  },
};
