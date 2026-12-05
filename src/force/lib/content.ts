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
    id: "push",
    title: { th: "ผลักกับดึง", en: "Pushes and pulls" },
    intro: {
      th: "แรงคือการผลักหรือการดึง แรงทำให้ของที่อยู่นิ่งเริ่มเคลื่อนที่ และทำให้ของที่เคลื่อนที่อยู่เร็วขึ้น ช้าลง หยุด หรือเปลี่ยนทิศ",
      en: "A force is a push or a pull. Forces get still things moving, and make moving things speed up, slow down, stop or turn.",
    },
    steps: [
      {
        key: "push",
        title: { th: "แรงผลัก", en: "A push" },
        body: {
          th: "ผลักรถลาก รถก็เคลื่อนที่ออกห่างจากเรา ยิ่งผลักแรง รถก็ยิ่งวิ่งเร็วและไปได้ไกล",
          en: "Push the cart and it rolls away from you. The harder you push, the faster it goes and the further it gets.",
        },
      },
      {
        key: "pull",
        title: { th: "แรงดึง", en: "A pull" },
        body: {
          th: "ดึงเชือก รถก็เคลื่อนที่เข้าหาเรา แรงมีทิศทาง ผลักกับดึงจึงพารถไปคนละทาง",
          en: "Pull the rope and the cart comes towards you. Every force has a direction, so a push and a pull send the cart opposite ways.",
        },
      },
      {
        key: "turn",
        title: { th: "เปลี่ยนทิศทาง", en: "Turning round" },
        body: {
          th: "น้องบอลกลิ้งไปชนกำแพง กำแพงดันน้องบอลกลับ น้องบอลจึงเปลี่ยนทิศ แล้วค่อยๆ ช้าลงจนหยุด",
          en: "Rolly rolls into the wall. The wall pushes back, so Rolly changes direction, then slows down until it stops.",
        },
      },
      {
        key: "shape",
        title: { th: "เปลี่ยนรูปร่าง", en: "Changing shape" },
        body: {
          th: "แรงทำให้รูปร่างของสิ่งของเปลี่ยนได้ กดดินน้ำมันแล้วแบนอยู่อย่างนั้น แต่ลูกบอลยางยุบแล้วเด้งกลับเป็นรูปเดิม",
          en: "Forces can change the shape of things. Press modelling clay and it stays flat. A rubber ball squashes, then springs back.",
        },
      },
    ],
    fact: {
      th: "จะเตะลูกบอล เท้าต้องแตะลูกบอลก่อน แรงที่ต้องสัมผัสกันแบบนี้เรียกว่าแรงสัมผัส",
      en: "To kick a ball, your foot has to touch it. A force that needs touching like this is called a contact force.",
    },
  },
  {
    id: "gravity",
    title: { th: "แรงโน้มถ่วง", en: "Gravity" },
    intro: {
      th: "ทำไมของตกลงพื้นเสมอ ไม่เคยลอยขึ้นฟ้า เพราะโลกดึงทุกสิ่งเข้าหาตัว แรงนี้เรียกว่าแรงโน้มถ่วง",
      en: "Why do things always fall down, never up? Because the Earth pulls everything towards it. That pull is called gravity.",
    },
    steps: [
      {
        key: "fall",
        title: { th: "ตกลงมาเร็วขึ้นเรื่อยๆ", en: "Faster and faster" },
        body: {
          th: "น้องบอลกลิ้งตกจากชานสไลเดอร์ โลกดึงน้องบอลลงมา ยิ่งตกนานก็ยิ่งเร็ว ดูภาพที่ถ่ายไว้ทุกช่วงเวลาเท่าๆ กันสิ ยิ่งต่ำลงยิ่งห่างกัน",
          en: "Rolly rolls off the top of the slide. The Earth pulls it down, and the longer it falls, the faster it goes. Look at the snapshots, taken at equal moments: the lower they are, the further apart.",
        },
      },
      {
        key: "slide",
        title: { th: "ไถลลงสไลเดอร์", en: "Down the slide" },
        body: {
          th: "แรงโน้มถ่วงดึงน้องบอลให้ไถลลงตามสไลเดอร์ พอถึงพื้นที่ไม่ลาดเอียงแล้ว น้องบอลก็ค่อยๆ ช้าลงจนหยุด",
          en: "Gravity pulls Rolly down the slide. Once the ground is flat again, Rolly slows down until it stops.",
        },
      },
      {
        key: "weigh",
        title: {
          th: "น้ำหนักคือแรงที่โลกดึง",
          en: "Weight is the Earth's pull",
        },
        body: {
          th: "น้องบอลกระโดดลงตะกร้าของเครื่องชั่งสปริง สปริงยืดออกเพราะโลกดึงน้องบอลลง แรงที่โลกดึงนี้คือน้ำหนัก มีหน่วยเป็นนิวตัน",
          en: "Rolly hops into the basket of a spring scale. The spring stretches because the Earth pulls Rolly down. That pull is Rolly's weight, measured in newtons.",
        },
      },
      {
        key: "heavier",
        title: { th: "มวลมาก ก็หนักมาก", en: "More mass, more weight" },
        body: {
          th: "ของที่มีมวลมากกว่า โลกก็ดึงแรงกว่า พอเพื่อนอีกลูกกระโดดตามลงมา สปริงจึงยืดยาวขึ้นอีก",
          en: "The more mass something has, the harder the Earth pulls it. When a friend hops in too, the spring stretches even further.",
        },
      },
    ],
    fact: {
      th: "แรงโน้มถ่วงบนดวงจันทร์น้อยกว่าบนโลกราว 6 เท่า ถ้าเอาน้องบอลไปชั่งบนดวงจันทร์ สปริงจะยืดน้อยกว่าบนโลกมาก",
      en: "Gravity on the Moon is about six times weaker than on Earth. Weighed there, Rolly would stretch the spring far less.",
    },
  },
  {
    id: "friction",
    title: { th: "แรงเสียดทาน", en: "Friction" },
    intro: {
      th: "ผลักของให้ไถลไปบนพื้น สุดท้ายมันก็หยุดเสมอ เพราะพื้นกับของถูกันจนเกิดแรงต้านการเคลื่อนที่ เรียกว่าแรงเสียดทาน",
      en: "Push something along the ground and it always stops in the end. The thing and the ground rub together and make a force that holds it back: friction.",
    },
    steps: [
      {
        key: "race",
        title: {
          th: "พื้นต่างกัน ไปได้ไม่เท่ากัน",
          en: "Different floors, different distances",
        },
        body: {
          th: "ผลักลังไม้ 4 ใบด้วยแรงเท่ากัน บนน้ำแข็ง พื้นไม้ หญ้า และทราย พื้นยิ่งขรุขระ แรงเสียดทานก็ยิ่งมาก ลังจึงหยุดเร็ว",
          en: "Four crates get the same push, on ice, wood, grass and sand. The rougher the floor, the more friction, and the sooner the crate stops.",
        },
      },
      {
        key: "wheels",
        title: { th: "ล้อช่วยลดแรงเสียดทาน", en: "Wheels cut friction" },
        body: {
          th: "ผลักลังกับรถลากด้วยแรงเท่ากันบนพื้นเดียวกัน รถลากไปได้ไกลกว่ามาก เพราะล้อกลิ้งไปแทนที่จะครูดไปกับพื้น",
          en: "Push a crate and the cart just as hard on the same floor. The cart goes much further, because its wheels roll instead of scraping along.",
        },
      },
    ],
    fact: {
      th: "พื้นรองเท้าและยางรถมีดอกยางขรุขระ เพื่อเพิ่มแรงเสียดทาน เราจึงเดินได้ไม่ลื่น และรถเบรกได้",
      en: "Shoe soles and tyres have bumpy treads to add friction, so we can walk without slipping and cars can stop.",
    },
  },
  {
    id: "magnet",
    title: { th: "แรงแม่เหล็ก", en: "Magnets" },
    intro: {
      th: "แรงบางอย่างไม่ต้องสัมผัสกันก็ส่งถึง เช่นแรงแม่เหล็กและแรงโน้มถ่วง เรียกว่าแรงไม่สัมผัส",
      en: "Some forces reach across a gap without touching, like magnetism and gravity. They're called non-contact forces.",
    },
    steps: [
      {
        key: "reach",
        title: { th: "ดึงได้โดยไม่ต้องแตะ", en: "Pulling without touching" },
        body: {
          th: "แม่เหล็กเข้าไปใกล้คลิปหนีบกระดาษ คลิปกระโดดมาติดทั้งที่ยังไม่ได้แตะกัน แต่ยางลบกับไม้บรรทัดพลาสติกไม่ขยับเลย แม่เหล็กดึงเฉพาะของที่ทำจากเหล็ก",
          en: "Bring a magnet near some paper clips and they jump to it before it touches them. The eraser and the plastic ruler don't move: magnets only pull things made of iron or steel.",
        },
      },
      {
        key: "poles",
        title: {
          th: "ขั้วต่างดูดกัน ขั้วเหมือนผลักกัน",
          en: "Opposite poles pull, the same poles push",
        },
        body: {
          th: "แม่เหล็กมีสองขั้ว คือขั้วเหนือกับขั้วใต้ หันขั้วต่างกันเข้าหากัน รถของเล่นสองคันวิ่งเข้ามาติดกัน หันขั้วเหมือนกันเข้าหากัน รถจะผลักกันออกไป",
          en: "A magnet has two ends, a north pole and a south pole. Turn opposite poles to face each other and the two toy cars roll together. Turn the same poles to face each other and they push apart.",
        },
      },
    ],
    fact: {
      th: "เข็มทิศคือแม่เหล็กอันเล็กๆ ที่หมุนได้ ขั้วเหนือของมันจึงชี้ไปทางทิศเหนือเสมอ",
      en: "A compass needle is a tiny magnet that can spin, so its north pole always swings round to point north.",
    },
  },
  {
    id: "together",
    title: { th: "หลายแรงพร้อมกัน", en: "Several forces at once" },
    intro: {
      th: "ส่วนใหญ่มีแรงหลายแรงกระทำต่อสิ่งของพร้อมกัน รวมแรงทั้งหมดเข้าด้วยกันได้แรงลัพธ์ ซึ่งบอกว่าของจะเคลื่อนที่ไปทางไหน",
      en: "Usually several forces act on a thing at once. Add them all up and you get the net force, which decides which way the thing moves.",
    },
    steps: [
      {
        key: "balanced",
        title: { th: "แรงเท่ากัน ก็ไม่ไปไหน", en: "Equal forces, no winner" },
        body: {
          th: "ชักเย่อทีมละสองลูก ดึงแรงเท่ากันแต่คนละทาง แรงหักล้างกันหมด แรงลัพธ์เป็นศูนย์ ธงกลางเชือกจึงอยู่นิ่ง",
          en: "Two on each side of the tug of war pull just as hard, in opposite directions. The forces cancel out, the net force is zero, and the flag in the middle stays still.",
        },
      },
      {
        key: "unbalanced",
        title: { th: "ฝั่งที่แรงกว่าชนะ", en: "The stronger side wins" },
        body: {
          th: "น้องบอลเข้าไปช่วยทีมขวา แรงดึงไปทางขวาจึงมากกว่า แรงลัพธ์จึงชี้ไปทางขวา เชือกและธงเคลื่อนไปทางทีมที่ดึงแรงกว่า",
          en: "Rolly joins the team on the right. The pull to the right is now bigger, so the net force points right, and the rope and flag move towards the stronger team.",
        },
      },
      {
        key: "team",
        title: { th: "ช่วยกันผลัก", en: "Pushing together" },
        body: {
          th: "ลังใบนี้หนักจนผลักคนเดียวไม่ไหว พอเพื่อนมาช่วยผลักไปทางเดียวกัน แรงสองแรงรวมกันมากขึ้น ลังก็เคลื่อนที่",
          en: "This crate is too heavy for one to push. When a friend pushes the same way, the two forces add up, and the crate starts to move.",
        },
      },
    ],
    fact: {
      th: "ตอนนั่งนิ่งๆ บนเก้าอี้ก็มีสองแรงกระทำอยู่ โลกดึงเราลง เก้าอี้ดันเราขึ้น สองแรงเท่ากันพอดี เราจึงอยู่นิ่ง",
      en: "Even sitting still on a chair, two forces act on you: the Earth pulls you down and the chair pushes you up. They're exactly equal, so you stay put.",
    },
    note: {
      th: "เล่นชักเย่อบนพื้นหญ้าหรือพื้นนุ่ม และอย่าพันเชือกรอบมือ",
      en: "Play tug of war on grass or a soft floor, and never wrap the rope round your hand.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const FLOORS = ["ice", "wood", "grass", "sand"] as const;
export type FloorId = (typeof FLOORS)[number];
export const PUSHES = ["soft", "medium", "hard"] as const;
export type PushId = (typeof PUSHES)[number];

/** how far the lane runs, in metres; a crate going further stops against the mat at the end */
export const LANE_M = 5;

export const FLOOR: Record<FloorId, { name: Text; why: Text; reach: number }> =
  {
    ice: {
      name: { th: "น้ำแข็ง", en: "Ice" },
      // how far a gentle push sends the crate, in metres; harder pushes scale it up
      reach: 2,
      why: {
        th: "น้ำแข็งลื่นมาก แรงเสียดทานน้อยนิดเดียว ลังจึงไถลไปได้ไกล",
        en: "Ice is very slippery, so there's hardly any friction and the crate glides a long way.",
      },
    },
    wood: {
      name: { th: "พื้นไม้", en: "Wood" },
      reach: 0.9,
      why: {
        th: "พื้นไม้เรียบ แต่ยังมีแรงเสียดทานพอให้ลังช้าลงจนหยุด",
        en: "Wood is smooth, but there's still enough friction to slow the crate to a stop.",
      },
    },
    grass: {
      name: { th: "หญ้า", en: "Grass" },
      reach: 0.5,
      why: {
        th: "ใบหญ้าเกี่ยวและถูกับก้นลัง แรงเสียดทานมาก ลังจึงหยุดเร็ว",
        en: "The grass catches and rubs on the bottom of the crate. Lots of friction stops it quickly.",
      },
    },
    sand: {
      name: { th: "ทราย", en: "Sand" },
      reach: 0.25,
      why: {
        th: "ลังจมลงไปในทรายนิดๆ และต้องดันทรายไปด้วย แรงเสียดทานมากที่สุด ลังแทบไม่ขยับ",
        en: "The crate sinks in a little and has to shove the sand along. That's the most friction of all, and it hardly moves.",
      },
    },
  };

export const PUSH: Record<PushId, { name: Text; scale: number }> = {
  soft: { name: { th: "ผลักเบาๆ", en: "Gentle push" }, scale: 1 },
  medium: { name: { th: "ผลักกลางๆ", en: "Medium push" }, scale: 1.8 },
  hard: { name: { th: "ผลักแรงๆ", en: "Hard push" }, scale: 2.9 },
};

/** How far the crate slides, in metres, and whether it reached the mat at the end of the lane. */
export function slideFor(floor: FloorId, push: PushId) {
  const m = FLOOR[floor].reach * PUSH[push].scale;
  return { m: Math.min(m, LANE_M), end: m >= LANE_M };
}

/** The push: the crate is pushed up to speed over this many seconds, then let go to slide. */
export const PUSH_S = 0.3;
/** How fast the crate is going when it is let go, in metres a second. */
export const pushSpeed = (push: PushId) => 1.15 * Math.sqrt(PUSH[push].scale);
/** How hard the floor slows the crate down, in metres a second every second, so it stops where slideFor says. */
export function slowing(floor: FloorId, push: PushId) {
  const v = pushSpeed(push);
  const glide = FLOOR[floor].reach * PUSH[push].scale - 0.5 * v * PUSH_S;
  return (v * v) / (2 * Math.max(glide, 0.02));
}
/** Seconds from the start of the push until the crate stops, on its own or against the mat. */
export function slideTime(floor: FloorId, push: PushId) {
  const v = pushSpeed(push);
  const a = slowing(floor, push);
  const left = slideFor(floor, push).m - 0.5 * v * PUSH_S;
  return PUSH_S + (v - Math.sqrt(Math.max(v * v - 2 * a * left, 0))) / a;
}

export const PUSH_MORE: Text = {
  th: "ผลักแรงขึ้น ลังก็เร็วขึ้นและไปได้ไกลขึ้น",
  en: "A harder push makes the crate go faster and further.",
};

export const PLAY = {
  title: { th: "ลองผลักดูเอง", en: "Your turn to push" },
  intro: {
    th: "เลือกพื้นกับแรงผลัก แล้วดูว่าลังที่น้องบอลนั่งอยู่จะไถลไปได้ไกลแค่ไหน",
    en: "Pick a floor and how hard to push, then see how far the crate slides with Rolly riding on top.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าเราเล่นกับแรงอะไรกันไปบ้าง",
    en: "Can you remember which forces we played with?",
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
    q: { th: "ข้อไหนเป็นแรงดึง", en: "Which of these is a pull?" },
    choices: [
      { th: "เตะลูกบอล", en: "Kicking a ball" },
      { th: "เปิดลิ้นชัก", en: "Opening a drawer" },
      { th: "ปิดประตู", en: "Pushing a door shut" },
    ],
    answer: 1,
    why: {
      th: "เปิดลิ้นชักต้องดึงลิ้นชักเข้าหาตัว ส่วนเตะบอลกับปิดประตูเป็นการผลักออกไป",
      en: "To open a drawer you pull it towards you. Kicking a ball and shutting a door are pushes.",
    },
  },
  {
    q: {
      th: "โยนลูกบอลขึ้นไป ทำไมมันถึงตกลงมา",
      en: "Why does a ball you throw up come back down?",
    },
    choices: [
      { th: "ลมพัดมันลงมา", en: "The wind blows it down" },
      { th: "โลกดึงมันลงมา", en: "The Earth pulls it down" },
      { th: "ลูกบอลเหนื่อย", en: "The ball gets tired" },
    ],
    answer: 1,
    why: {
      th: "แรงโน้มถ่วงของโลกดึงทุกสิ่งลงมาหาพื้น ลูกบอลจึงช้าลง หยุด แล้วตกลงมา",
      en: "The Earth's gravity pulls everything down, so the ball slows, stops, and falls back.",
    },
  },
  {
    q: {
      th: "ผลักลังด้วยแรงเท่ากัน บนพื้นไหนลังจะไปได้ไกลที่สุด",
      en: "Pushed just as hard, on which floor does a crate go furthest?",
    },
    choices: [
      { th: "ทราย", en: "Sand" },
      { th: "หญ้า", en: "Grass" },
      { th: "น้ำแข็ง", en: "Ice" },
    ],
    answer: 2,
    why: {
      th: "น้ำแข็งลื่นที่สุด แรงเสียดทานน้อยที่สุด ลังจึงช้าลงช้าที่สุด",
      en: "Ice is the most slippery. With the least friction, the crate takes longest to slow down.",
    },
  },
  {
    q: {
      th: "หันขั้วเหนือของแม่เหล็กสองอันเข้าหากัน จะเกิดอะไรขึ้น",
      en: "What happens when two magnets face each other north pole to north pole?",
    },
    choices: [
      { th: "ดูดติดกัน", en: "They pull together" },
      { th: "ผลักกันออก", en: "They push apart" },
      { th: "ไม่เกิดอะไรเลย", en: "Nothing at all" },
    ],
    answer: 1,
    why: {
      th: "ขั้วเหมือนกันผลักกัน ขั้วต่างกันจึงจะดูดกัน",
      en: "The same poles push each other away. Only opposite poles pull together.",
    },
  },
  {
    q: {
      th: "ชักเย่อ ทีมซ้ายดึงแรงเท่ากับทีมขวาพอดี เชือกจะเป็นอย่างไร",
      en: "In a tug of war, both teams pull exactly as hard. What does the rope do?",
    },
    choices: [
      { th: "เคลื่อนไปทางซ้าย", en: "It moves left" },
      { th: "เคลื่อนไปทางขวา", en: "It moves right" },
      { th: "อยู่นิ่ง", en: "It stays still" },
    ],
    answer: 2,
    why: {
      th: "แรงเท่ากันแต่ทิศตรงข้ามหักล้างกัน แรงลัพธ์เป็นศูนย์ เชือกจึงไม่ไปทางไหน",
      en: "Equal forces in opposite directions cancel out. The net force is zero, so the rope goes nowhere.",
    },
  },
];

export const FINALE = {
  title: { th: "แรงอยู่รอบตัวเรา", en: "Forces are everywhere" },
  body: {
    th: "ทุกครั้งที่เดิน เตะบอล เปิดประตู หรือนั่งชิงช้า เรากำลังใช้แรงอยู่ ลองนับดูว่าวันนี้เราผลักและดึงอะไรไปบ้าง",
    en: "Every time you walk, kick a ball, open a door or ride a swing, you're using forces. See how many pushes and pulls you can spot today.",
  },
};
