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
    id: "loop",
    title: { th: "วงจรไฟฟ้า", en: "A loop for electricity" },
    intro: {
      th: "ไฟฟ้าจะไหลได้ก็ต่อเมื่อมีทางให้มันไหลออกจากถ่าน ผ่านหลอดไฟ แล้ววนกลับเข้าถ่านได้ครบรอบ ทางที่ครบรอบนี้เรียกว่าวงจรไฟฟ้า",
      en: "Electricity can only flow when it has a path out of the battery, through the bulb and all the way back into the battery. A path that goes all the way round is called a circuit.",
    },
    steps: [
      {
        key: "cell",
        title: { th: "ถ่านไฟฉาย", en: "A battery" },
        body: {
          th: "ถ่านไฟฉายเก็บพลังงานไว้ข้างในและดันให้ไฟฟ้าไหลได้ หัวด้านที่มีปุ่มนูนคือขั้วบวก (+) ส่วนด้านที่แบนเรียบคือขั้วลบ (−)",
          en: "A battery stores energy and pushes electricity round a circuit. The end with the little bump is the positive end (+). The flat end is the negative end (−).",
        },
      },
      {
        key: "gap",
        title: { th: "สายขาด ไฟไม่ติด", en: "A gap: no light" },
        body: {
          th: "ต่อสายไฟจากขั้วบวกไปที่หลอดไฟ แต่อีกเส้นไม่ได้ต่อกลับเข้าขั้วลบ ทางมีช่องขาด ไฟฟ้าจึงไหลไม่ได้ หลอดไฟก็ไม่ติด",
          en: "One wire joins the + end to the bulb, but the other wire isn't joined back to the − end. There's a gap in the path, so electricity can't flow and the bulb stays dark.",
        },
      },
      {
        key: "loop",
        title: { th: "ครบวง ไฟติด!", en: "A full loop: light!" },
        body: {
          th: "พอต่อสายเส้นที่สองกลับเข้าขั้วลบ ทางก็ครบรอบ ไฟฟ้าไหลออกจากขั้วบวก ผ่านหลอดไฟ แล้ววนกลับเข้าขั้วลบ หลอดไฟจึงสว่าง",
          en: "Join the second wire back to the − end and the path goes all the way round. Electricity flows out of the + end, through the bulb and back into the − end, and the bulb lights up.",
        },
      },
      {
        key: "bulb",
        title: { th: "ข้างในหลอดไฟ", en: "Inside the bulb" },
        body: {
          th: "หลอดไฟแบบนี้มีลวดเส้นเล็กมากอยู่ข้างใน เรียกว่าไส้หลอด เมื่อไฟฟ้าไหลผ่าน ไส้หลอดจะร้อนจัดจนเปล่งแสงออกมา",
          en: "This kind of bulb has a very thin wire inside called a filament. When electricity flows through it, the filament gets so hot that it glows.",
        },
      },
    ],
    fact: {
      th: "หิ่งห้อยกะพริบแสงได้โดยไม่ต้องใช้ไฟฟ้าเลย แสงของมันเกิดจากสารเคมีในท้อง และแทบไม่ร้อนเลย",
      en: "Fireflies flash without any electricity at all. Their light comes from chemicals in their tails, and it hardly gets warm.",
    },
  },
  {
    id: "switch",
    title: { th: "สวิตช์", en: "Switches" },
    intro: {
      th: "สวิตช์คือประตูของวงจร เปิดประตูให้ไฟฟ้าผ่าน หรือปิดให้มีช่องขาด เราจึงเปิดปิดไฟได้โดยไม่ต้องถอดสายไฟ",
      en: "A switch is a gate in the circuit. It closes the gap to let electricity through, or opens one to stop it, so you can turn a light on and off without pulling out a wire.",
    },
    steps: [
      {
        key: "off",
        title: { th: "ปิดสวิตช์", en: "Switch off" },
        body: {
          th: "เมื่อยกคันโยกของสวิตช์ขึ้น วงจรจะมีช่องขาดตรงสวิตช์ ไฟฟ้าไหลไม่ครบรอบ หลอดไฟจึงดับ",
          en: "Lift the switch's lever and it leaves a gap in the circuit. Electricity can't get all the way round, so the bulb goes out.",
        },
      },
      {
        key: "on",
        title: { th: "เปิดสวิตช์", en: "Switch on" },
        body: {
          th: "กดคันโยกลงให้แตะกัน ช่องขาดก็หายไป วงจรครบรอบอีกครั้ง หลอดไฟสว่างทันที สวิตช์ไฟในบ้านก็ทำงานแบบเดียวกัน",
          en: "Press the lever down so it touches and the gap is closed. The circuit is a full loop again and the bulb lights at once. The light switches at home work the same way.",
        },
      },
    ],
    fact: {
      th: "ไฟฟ้าวิ่งเร็วมาก พอเรากดสวิตช์ หลอดไฟก็สว่างแทบจะทันที ไม่ต้องรอเลย",
      en: "Electricity works incredibly fast. Press a switch and the bulb lights almost straight away, with no waiting at all.",
    },
  },
  {
    id: "conduct",
    title: { th: "ตัวนำ ฉนวน", en: "Conductors and insulators" },
    intro: {
      th: "ของบางอย่างยอมให้ไฟฟ้าไหลผ่าน เรียกว่าตัวนำไฟฟ้า บางอย่างไม่ยอมให้ไหลผ่าน เรียกว่าฉนวนไฟฟ้า เรามาลองทดสอบกัน",
      en: "Some things let electricity flow through them. They're called conductors. Others don't, and they're called insulators. Let's test some.",
    },
    steps: [
      {
        key: "test",
        title: { th: "ลองทดสอบ", en: "Test them" },
        body: {
          th: "วางของแต่ละชิ้นให้แตะปลายสายทั้งสองข้าง ช้อนเหล็ก กุญแจ และคลิปหนีบกระดาษทำให้หลอดไฟติด เพราะเป็นโลหะ ส่วนยางลบ ไม้ และพลาสติกทำให้ไฟไม่ติด",
          en: "Put each thing across the two ends of the wires. A metal spoon, a key and a paper clip make the bulb light, because they're metal. A rubber eraser, a wooden block and a plastic ruler don't.",
        },
      },
      {
        key: "cord",
        title: { th: "ข้างในสายไฟ", en: "Inside a cable" },
        body: {
          th: "สายไฟมีลวดทองแดงอยู่ข้างใน ทองแดงเป็นตัวนำที่ดี ไฟฟ้าจึงไหลไปตามลวด ส่วนข้างนอกหุ้มด้วยพลาสติกซึ่งเป็นฉนวน กันไม่ให้ไฟฟ้ารั่วออกมาถึงมือเรา",
          en: "A cable has copper wire inside. Copper is a good conductor, so electricity flows along it. The outside is covered in plastic, an insulator, which stops the electricity getting out to your hands.",
        },
      },
    ],
    fact: {
      th: "น้ำที่เราใช้กันทั่วไปก็นำไฟฟ้าได้ เพราะมีเกลือแร่ละลายอยู่ จึงห้ามจับสวิตช์หรือปลั๊กตอนมือเปียก",
      en: "Ordinary tap water conducts electricity too, because it has a little salt dissolved in it. That's why you should never touch a switch or a plug with wet hands.",
    },
  },
  {
    id: "more",
    title: { th: "เพิ่มถ่าน เพิ่มหลอด", en: "More batteries, more bulbs" },
    intro: {
      th: "ถ้าเพิ่มถ่าน หรือเพิ่มหลอดไฟ ความสว่างจะเปลี่ยนไป และวิธีต่อก็สำคัญด้วย",
      en: "Add batteries or bulbs and the light changes, and the way you join them matters too.",
    },
    steps: [
      {
        key: "cells",
        title: { th: "ถ่านสองก้อน", en: "Two batteries" },
        body: {
          th: "เอาถ่านสองก้อนมาต่อกัน โดยให้ขั้วบวกของก้อนหนึ่งแตะขั้วลบของอีกก้อน ถ่านจะดันไฟฟ้าแรงขึ้น หลอดไฟจึงสว่างกว่าใช้ถ่านก้อนเดียว",
          en: "Join two batteries with the + end of one touching the − end of the other. Together they push the electricity harder, so the bulb shines brighter than with one battery.",
        },
      },
      {
        key: "series",
        title: { th: "ต่อแบบอนุกรม", en: "Bulbs in a row" },
        body: {
          th: "ต่อหลอดไฟสองดวงเรียงกันในทางเดียว เรียกว่าต่อแบบอนุกรม ไฟฟ้าต้องผ่านทั้งสองดวง หลอดจึงสว่างน้อยลง และถ้าถอดดวงหนึ่งออก ทางขาด อีกดวงก็ดับด้วย",
          en: "Two bulbs one after the other on a single path are in series. The electricity has to go through both, so each is dimmer. Take one out and the path is broken, so the other goes out too.",
        },
      },
      {
        key: "parallel",
        title: { th: "ต่อแบบขนาน", en: "Bulbs side by side" },
        body: {
          th: "ต่อหลอดไฟสองดวงแยกกันคนละทาง เรียกว่าต่อแบบขนาน แต่ละดวงมีทางของตัวเอง จึงสว่างเต็มที่ และถ้าถอดดวงหนึ่งออก อีกดวงก็ยังสว่างอยู่ ไฟในบ้านเราต่อแบบนี้",
          en: "Two bulbs on paths of their own are in parallel. Each has its own path, so each shines brightly. Take one out and the other stays on. The lights in your home are joined like this.",
        },
      },
    ],
    fact: {
      th: "ไฟประดับแบบเก่าต่อแบบอนุกรม หลอดเสียดวงเดียวก็ดับทั้งสาย",
      en: "Old strings of fairy lights had their bulbs in series. If one bulb broke the whole string went out, and you had to check every bulb to find the broken one.",
    },
  },
  {
    id: "safe",
    title: { th: "ใช้ไฟฟ้าอย่างปลอดภัย", en: "Staying safe" },
    intro: {
      th: "ถ่านไฟฉายปลอดภัยสำหรับทดลอง แต่ไฟฟ้าในบ้านแรงกว่ามาก อาจทำให้เราบาดเจ็บหรือเกิดไฟไหม้ได้",
      en: "Batteries are safe to experiment with, but the electricity in your home is far stronger. It can hurt you badly or start a fire.",
    },
    steps: [
      {
        key: "socket",
        title: { th: "เต้ารับที่ผนัง", en: "The wall socket" },
        body: {
          th: "ไฟบ้านแรงกว่าถ่านไฟฉายหลายร้อยเท่า ห้ามเอาของแหย่รูเต้ารับเด็ดขาด เวลาถอดปลั๊ก ให้จับที่หัวปลั๊ก อย่าดึงที่สาย",
          en: "Mains electricity is hundreds of times stronger than a battery. Never poke anything into a socket. To unplug something, hold the plug itself, not the cable.",
        },
      },
      {
        key: "frayed",
        title: { th: "สายไฟชำรุด", en: "A worn cable" },
        body: {
          th: "ถ้าเห็นสายไฟที่พลาสติกฉีกจนเห็นลวดข้างใน อย่าจับ และอย่าให้โดนน้ำ รีบบอกผู้ใหญ่ให้ถอดปลั๊กแล้วเปลี่ยนสายใหม่",
          en: "If you see a cable whose plastic is split so the wire shows, don't touch it and keep water away. Tell a grown-up straight away, so they can unplug it and replace it.",
        },
      },
    ],
    note: {
      th: "ทดลองวงจรไฟฟ้ากับถ่านไฟฉายเท่านั้น และไม่ต่อสายจากขั้วบวกไปขั้วลบตรงๆ โดยไม่มีหลอดไฟ เพราะถ่านจะร้อนมาก",
      en: "Only experiment with batteries. And never join a wire straight from + to − with no bulb in between, because the battery gets very hot.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const ITEMS = ["spoon", "clip", "eraser", "wood", "plastic"] as const;
export type ItemId = (typeof ITEMS)[number];
export const COUNTS = [1, 2] as const;
export type Count = (typeof COUNTS)[number];

/** The things to put in the gap: what each is called, whether it lets electricity through, and its colour. */
export const ITEM: Record<
  ItemId,
  { name: Text; conducts: boolean; stuff: Text }
> = {
  spoon: {
    name: { th: "ช้อนเหล็ก", en: "Metal spoon" },
    conducts: true,
    stuff: { th: "โลหะ", en: "metal" },
  },
  clip: {
    name: { th: "คลิปหนีบกระดาษ", en: "Paper clip" },
    conducts: true,
    stuff: { th: "โลหะ", en: "metal" },
  },
  eraser: {
    name: { th: "ยางลบ", en: "Eraser" },
    conducts: false,
    stuff: { th: "ยาง", en: "rubber" },
  },
  wood: {
    name: { th: "ไม้", en: "Wooden block" },
    conducts: false,
    stuff: { th: "ไม้", en: "wood" },
  },
  plastic: {
    name: { th: "ไม้บรรทัดพลาสติก", en: "Plastic ruler" },
    conducts: false,
    stuff: { th: "พลาสติก", en: "plastic" },
  },
};

export const COUNT: Record<Count, Text> = {
  1: { th: "1 ก้อน", en: "One" },
  2: { th: "2 ก้อน", en: "Two" },
};

/** How bright the bulb is (0..1) for one thing in the gap, a number of batteries and the switch. */
export function brightness(item: ItemId, cells: Count, on: boolean) {
  if (!on || !ITEM[item].conducts) return 0;
  return cells === 2 ? 1 : 0.55;
}

/** What the reader sees, and why. */
export function result(item: ItemId, cells: Count, on: boolean) {
  const it = ITEM[item];
  const light = brightness(item, cells, on);
  const verdict: Text = !light
    ? { th: "ไฟไม่ติด", en: "The bulb stays dark" }
    : cells === 2
      ? { th: "ไฟติด สว่างมาก!", en: "It lights up, bright!" }
      : { th: "ไฟติด!", en: "It lights up!" };
  const why: Text = !on
    ? {
        th: "สวิตช์ปิดอยู่ วงจรจึงมีช่องขาดตรงสวิตช์ ไฟฟ้าไหลไม่ครบรอบ",
        en: "The switch is off, so there's a gap at the switch and electricity can't get all the way round.",
      }
    : it.conducts
      ? {
          th: `${it.name.th}ทำจาก${it.stuff.th} ซึ่งเป็นตัวนำไฟฟ้า วงจรจึงครบรอบ${cells === 2 ? " และถ่านสองก้อนดันไฟฟ้าแรงกว่า หลอดจึงสว่างกว่า" : ""}`,
          en: `The ${it.name.en.toLowerCase()} is ${it.stuff.en}, a conductor, so the loop is complete.${cells === 2 ? " Two batteries push harder, so the bulb is brighter." : ""}`,
        }
      : {
          th: `${it.name.th}ทำจาก${it.stuff.th} ซึ่งเป็นฉนวน ไฟฟ้าผ่านไม่ได้ ถึงจะใส่ถ่านกี่ก้อนไฟก็ไม่ติด`,
          en: `The ${it.name.en.toLowerCase()} is ${it.stuff.en}, an insulator. Electricity can't get through it, however many batteries you use.`,
        };
  return { verdict, why, light };
}

export const PLAY = {
  title: { th: "ลองต่อวงจรเอง", en: "Build a circuit" },
  intro: {
    th: "วงจรนี้มีช่องว่างอยู่ตรงกลาง เลือกของมาวางในช่อง เลือกจำนวนถ่าน แล้วลองกดสวิตช์ ดูว่าหลอดไฟจะติดไหม",
    en: "This circuit has a gap in the middle. Pick something to put in the gap and how many batteries to use, then flip the switch and see if the bulb lights.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าไฟติดได้อย่างไร",
    en: "How much do you remember about circuits?",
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
      th: "ต่อถ่าน สายไฟ และหลอดไฟอย่างไร หลอดไฟจึงจะติด",
      en: "How must a battery, wires and a bulb be joined for the bulb to light?",
    },
    choices: [
      { th: "ต่อให้ครบวง ไม่มีช่องขาด", en: "In a full loop, with no gaps" },
      { th: "ต่อสายไฟที่ขั้วบวกขั้วเดียว", en: "With a wire on the + end only" },
      { th: "วางหลอดไฟไว้ใกล้ๆ ถ่าน", en: "With the bulb next to the battery" },
    ],
    answer: 0,
    why: {
      th: "ไฟฟ้าต้องไหลออกจากขั้วบวก ผ่านหลอดไฟ แล้ววนกลับเข้าขั้วลบได้ครบรอบ",
      en: "Electricity has to flow out of the + end, through the bulb and all the way back to the − end.",
    },
  },
  {
    q: { th: "สวิตช์มีหน้าที่อะไร", en: "What does a switch do?" },
    choices: [
      { th: "ทำให้ถ่านเต็ม", en: "Fills up the battery" },
      { th: "ตัดหรือต่อวงจร", en: "Opens or closes a gap in the circuit" },
      { th: "ทำให้หลอดไฟใหญ่ขึ้น", en: "Makes the bulb bigger" },
    ],
    answer: 1,
    why: {
      th: "ปิดสวิตช์ วงจรมีช่องขาด ไฟดับ เปิดสวิตช์ วงจรครบรอบ ไฟติด",
      en: "Switched off, it leaves a gap and the light goes out. Switched on, the loop is complete and the light comes on.",
    },
  },
  {
    q: {
      th: "ข้อใดเป็นตัวนำไฟฟ้า",
      en: "Which of these is a conductor?",
    },
    choices: [
      { th: "ยางลบ", en: "An eraser" },
      { th: "ไม้บรรทัดพลาสติก", en: "A plastic ruler" },
      { th: "ช้อนเหล็ก", en: "A metal spoon" },
    ],
    answer: 2,
    why: {
      th: "โลหะอย่างเหล็กและทองแดงยอมให้ไฟฟ้าไหลผ่าน ส่วนยางและพลาสติกเป็นฉนวน",
      en: "Metals like steel and copper let electricity through. Rubber and plastic are insulators.",
    },
  },
  {
    q: {
      th: "ทำไมสายไฟจึงหุ้มด้วยพลาสติก",
      en: "Why are cables covered in plastic?",
    },
    choices: [
      {
        th: "พลาสติกเป็นฉนวน กันไฟฟ้ารั่วถึงมือเรา",
        en: "Plastic is an insulator, so electricity can't reach your hands",
      },
      { th: "เพื่อให้ไฟฟ้าไหลเร็วขึ้น", en: "To make electricity flow faster" },
      { th: "เพื่อให้สายไฟหนักขึ้น", en: "To make the cable heavier" },
    ],
    answer: 0,
    why: {
      th: "ลวดทองแดงข้างในนำไฟฟ้า พลาสติกข้างนอกเป็นฉนวนที่คอยกันไว้",
      en: "The copper inside carries the electricity, and the plastic outside keeps it in.",
    },
  },
  {
    q: {
      th: "หลอดไฟสองดวงต่อแบบอนุกรม ถ้าถอดออกหนึ่งดวง จะเกิดอะไรขึ้น",
      en: "Two bulbs are in series. What happens if you take one out?",
    },
    choices: [
      { th: "อีกดวงสว่างขึ้น", en: "The other gets brighter" },
      { th: "อีกดวงดับด้วย", en: "The other goes out too" },
      { th: "ไม่มีอะไรเปลี่ยน", en: "Nothing changes" },
    ],
    answer: 1,
    why: {
      th: "แบบอนุกรมมีทางเดียว ถอดหลอดออกทางก็ขาด ไฟฟ้าไหลไม่ได้ทั้งวงจร",
      en: "In series there's only one path. Take a bulb out and the path is broken for the whole circuit.",
    },
  },
  {
    q: { th: "ข้อใดปลอดภัย", en: "Which of these is safe?" },
    choices: [
      { th: "จับสวิตช์ตอนมือเปียก", en: "Touching a switch with wet hands" },
      { th: "ถอดปลั๊กโดยจับที่หัวปลั๊ก", en: "Unplugging by holding the plug" },
      { th: "เอาช้อนแหย่รูเต้ารับ", en: "Poking a spoon into a socket" },
    ],
    answer: 1,
    why: {
      th: "จับที่หัวปลั๊กแล้วดึงออกตรงๆ สายไฟจะไม่ฉีก ส่วนอีกสองข้ออันตรายมาก",
      en: "Holding the plug and pulling it straight out keeps the cable from splitting. The other two are very dangerous.",
    },
  },
];

export const FINALE = {
  title: { th: "ไฟฟ้ารอบบ้าน", en: "Spot electricity at home" },
  body: {
    th: "ลองนับดูว่าในบ้านมีของกี่อย่างที่ใช้ถ่าน และกี่อย่างที่ต้องเสียบปลั๊ก แล้วสังเกตว่าสายไฟทุกเส้นหุ้มด้วยอะไร อย่าลืมว่าทดลองได้เฉพาะกับถ่านไฟฉายเท่านั้นนะ",
    en: "Count how many things at home run on batteries and how many plug into the wall, and look at what every cable is covered with. Remember: only ever experiment with batteries.",
  },
};
