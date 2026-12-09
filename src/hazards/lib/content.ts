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
    id: "ready",
    title: { th: "เตรียมพร้อมไว้ก่อน", en: "Be ready" },
    intro: {
      th: "ธรรมชาติมีพลังมาก บางครั้งฝน ดิน แผ่นดิน ทะเล และลม ก็ทำให้เกิดอันตรายได้ ถ้าเรารู้ทันและเตรียมตัวไว้ เราก็ปลอดภัยได้",
      en: "Nature is very strong. Sometimes rain, soil, the ground, the sea and the wind can be dangerous. If we know what to expect and get ready, we can stay safe.",
    },
    steps: [
      {
        key: "hazards",
        title: { th: "ภัยธรรมชาติคืออะไร", en: "What is a natural hazard?" },
        body: {
          th: "ภัยธรรมชาติคือเหตุการณ์ที่ธรรมชาติทำให้เกิดอันตรายกับคนและบ้านเรือน เช่น น้ำท่วม ดินถล่ม แผ่นดินไหว สึนามิ และพายุ เราห้ามมันไม่ได้ แต่เรียนรู้วิธีรับมือได้",
          en: "A natural hazard is something in nature that can hurt people and homes: floods, landslides, earthquakes, tsunamis and storms. We can't stop them, but we can learn what to do.",
        },
      },
      {
        key: "bag",
        title: { th: "กระเป๋าฉุกเฉิน", en: "An emergency bag" },
        body: {
          th: "จัดกระเป๋าไว้ใกล้ประตู ใส่น้ำดื่ม ไฟฉาย นกหวีด วิทยุใช้ถ่าน ยาและอุปกรณ์ปฐมพยาบาล ถ้าต้องรีบออกจากบ้าน ก็หยิบไปได้ทันที แล้วตกลงกับครอบครัวว่าจะไปเจอกันที่ไหน",
          en: "Pack a bag and keep it by the door: drinking water, a torch, a whistle, a battery radio and a first-aid kit. If you have to leave in a hurry, just grab it. Agree with your family where to meet.",
        },
      },
    ],
    fact: {
      th: "เบอร์ฉุกเฉินที่ควรจำ 1669 เรียกรถพยาบาล 199 แจ้งเหตุไฟไหม้ และ 1784 สายด่วนสาธารณภัย",
      en: "Numbers to know in Thailand: 1669 for an ambulance, 199 for a fire, and 1784 for the disaster hotline.",
    },
  },
  {
    id: "flood",
    title: { th: "น้ำท่วม", en: "Floods" },
    intro: {
      th: "เมื่อฝนตกหนักติดต่อกันหลายวัน น้ำฝนไหลลงแม่น้ำมากเกินกว่าที่แม่น้ำจะรับไหว",
      en: "When heavy rain falls for days, more water runs into the river than it can hold.",
    },
    steps: [
      {
        key: "flood",
        title: { th: "น้ำล้นตลิ่ง", en: "The river overflows" },
        body: {
          th: "น้ำในแม่น้ำสูงขึ้นเรื่อยๆ จนล้นตลิ่ง ไหลเข้าถนนและบ้านเรือนที่อยู่ต่ำ บ้านใต้ถุนสูงแบบไทยสร้างมาให้น้ำไหลผ่านข้างใต้ได้ คนในบ้านจึงไม่เปียก",
          en: "The river rises and rises until it spills over its banks, into the streets and the low houses. Old Thai houses stand on tall posts, so the water flows underneath and the family stays dry.",
        },
      },
      {
        key: "floodSafe",
        title: { th: "ขึ้นที่สูง อย่าลงน้ำ", en: "Get up high, stay out" },
        body: {
          th: "ขึ้นไปชั้นบนหรือที่สูง ให้ผู้ใหญ่ปิดสวิตช์ไฟ อย่าเดินลุยหรือเล่นน้ำท่วม เพราะน้ำไหลแรง อาจมีไฟฟ้ารั่ว หลุมที่มองไม่เห็น และสัตว์มีพิษซ่อนอยู่",
          en: "Go upstairs or to high ground, and ask an adult to switch off the power. Never walk or play in floodwater: it pulls hard, and it can hide live wires, holes and snakes.",
        },
      },
    ],
    fact: {
      th: "ปี 2554 เกิดน้ำท่วมใหญ่ในภาคกลางของไทย น้ำท่วมขังในหลายจังหวัดรวมถึงกรุงเทพฯ นานหลายเดือน",
      en: "In 2011, a great flood covered much of central Thailand, including parts of Bangkok, for months.",
    },
    note: {
      th: "น้ำที่ไหลเชี่ยวลึกแค่ราว 15 เซนติเมตร ก็พัดคนให้ล้มได้",
      en: "Fast water only about 15 centimetres deep can knock a person over.",
    },
  },
  {
    id: "landslide",
    title: { th: "ดินถล่ม", en: "Landslides" },
    intro: {
      th: "บนภูเขาที่ลาดชัน ดินบางๆ วางอยู่บนหินแข็ง เมื่อฝนตกหนักมาก ดินก็อาจไถลลงมาทั้งแผง",
      en: "On a steep hill, a thin layer of soil sits on hard rock. When it rains very hard, a whole slope of soil can slide down.",
    },
    steps: [
      {
        key: "slope",
        title: { th: "ดินชุ่มน้ำบนเขาชัน", en: "Soaked soil on a steep slope" },
        body: {
          th: "น้ำฝนซึมลงไปในดินจนดินอุ้มน้ำ หนักขึ้น และลื่น ตรงที่มีป่า รากไม้ช่วยยึดดินไว้ แต่บนเนินที่ตัดต้นไม้ออกหมด ดินไม่มีอะไรยึด จึงไถลลงตามหินข้างใต้ได้ง่าย",
          en: "Rain soaks into the soil until it's heavy and slippery. In the forest, tree roots hold the soil together, but on a slope cleared of trees nothing holds it, so it slides easily over the rock below.",
        },
      },
      {
        key: "slide",
        title: { th: "สังเกตและหนีให้ทัน", en: "Spot the signs, get away" },
        body: {
          th: "ถ้าน้ำในลำธารขุ่นข้นเป็นสีโคลน มีเสียงดังครืนๆ จากภูเขา ดินแตกร้าว หรือต้นไม้เอียง ให้รีบออกห่างจากทางที่ดินจะไหลลงมา ไปยังที่ปลอดภัยที่ผู้ใหญ่บอกไว้",
          en: "If the stream turns thick and muddy, the hill rumbles, cracks open in the ground or trees start to lean, move away from where the mud will come down, quickly, to the safe place adults have chosen.",
        },
      },
    ],
    fact: {
      th: "หมู่บ้านเสี่ยงภัยหลายแห่งมีอาสาสมัคร มิสเตอร์เตือนภัย คอยวัดปริมาณฝน แล้วเตือนชาวบ้านเมื่อฝนตกหนักเกินไป",
      en: "Many villages at risk have volunteers called Mr. Warning, who measure the rain and warn everyone when too much has fallen.",
    },
  },
  {
    id: "quake",
    title: { th: "แผ่นดินไหว", en: "Earthquakes" },
    intro: {
      th: "เปลือกโลกแตกเป็นแผ่นใหญ่ๆ ที่ค่อยๆ เคลื่อนที่ ช้ากว่าเล็บมืองอกเสียอีก",
      en: "The Earth's crust is broken into huge plates that move slowly, slower than your fingernails grow.",
    },
    steps: [
      {
        key: "plates",
        title: { th: "หินใต้ดินขยับ", en: "Rock slips underground" },
        body: {
          th: "ตรงรอยแตกที่เรียกว่ารอยเลื่อน หินสองข้างดันกันอยู่นานหลายปี จนวันหนึ่งหินเลื่อนไปพรวดเดียว แรงสั่นสะเทือนกระจายออกไปเป็นคลื่นทุกทิศ พื้นดินข้างบนจึงสั่นไหว",
          en: "At a crack called a fault, the rocks on either side push on each other for years. One day they suddenly slip, and the shaking spreads out in waves, so the ground above shakes.",
        },
      },
      {
        key: "drop",
        title: { th: "หมอบ ป้อง เกาะ", en: "Drop, cover, hold on" },
        body: {
          th: "หมอบลง มุดใต้โต๊ะที่แข็งแรง ป้องหัวไว้ แล้วเกาะขาโต๊ะจนพื้นหยุดสั่น จากนั้นค่อยๆ เดินลงบันได ห้ามใช้ลิฟต์ ออกไปที่โล่ง ห่างจากตึกและเสาไฟ",
          en: "Drop to the floor, get under a strong table and cover your head, and hold on until the shaking stops. Then walk down the stairs, never the lift, to open ground away from buildings and poles.",
        },
      },
    ],
    fact: {
      th: "28 มีนาคม 2568 เกิดแผ่นดินไหวขนาด 7.7 ที่เมียนมา คนในกรุงเทพฯ ที่อยู่ห่างออกไปราว 1,000 กิโลเมตรก็รู้สึกได้",
      en: "On 28 March 2025, a magnitude 7.7 earthquake in Myanmar was felt in Bangkok, about 1,000 kilometres away.",
    },
  },
  {
    id: "tsunami",
    title: { th: "สึนามิ", en: "Tsunamis" },
    intro: {
      th: "สึนามิคือคลื่นยักษ์ ไม่ได้เกิดจากลม แต่เกิดจากพื้นทะเลที่ขยับอย่างแรง",
      en: "A tsunami is a giant wave. It isn't made by the wind, but by the sea floor moving hard.",
    },
    steps: [
      {
        key: "seaQuake",
        title: { th: "แผ่นดินไหวใต้ทะเล", en: "An earthquake under the sea" },
        body: {
          th: "ใต้ทะเลมีแผ่นเปลือกโลกที่มุดลงใต้อีกแผ่น เมื่อมันเลื่อนพรวด พื้นทะเลยกตัวและดันน้ำทั้งหมดข้างบนขึ้น เกิดเป็นคลื่นที่วิ่งเร็วมากกลางทะเล แล้วสูงขึ้นเมื่อถึงฝั่ง",
          en: "Under the sea, one plate slides beneath another. When it suddenly slips, the sea floor jumps up and lifts all the water above it. The wave races across the open sea, then grows tall near the shore.",
        },
      },
      {
        key: "wave",
        title: { th: "ทะเลลด รีบขึ้นที่สูง", en: "Sea pulls back? Run uphill" },
        body: {
          th: "ถ้าแผ่นดินไหวแรงตอนอยู่ชายทะเล หรือน้ำทะเลลดลงไปไกลจนเห็นพื้นทะเล อย่าลงไปดูหรือเก็บปลา ให้รีบวิ่งตามป้ายหนีภัยขึ้นที่สูงหรือตึกสูงที่แข็งแรงทันที",
          en: "If the ground shakes hard at the beach, or the sea draws far back so you can see the sea floor, don't go to look or pick up fish. Follow the signs to high ground or a tall, strong building, right away.",
        },
      },
    ],
    fact: {
      th: "26 ธันวาคม 2547 สึนามิซัดชายฝั่งอันดามันของไทย วันนี้จึงมีหอเตือนภัยตามชายหาด",
      en: "On 26 December 2004, a tsunami struck Thailand's Andaman coast. Now warning towers along the beaches sound an alarm when one may be coming.",
    },
    note: {
      th: "สึนามิมักมาหลายระลอก อย่ากลับลงไปจนกว่าเจ้าหน้าที่จะบอกว่าปลอดภัยแล้ว",
      en: "Tsunami waves often come one after another. Don't go back down until officials say it's safe.",
    },
  },
  {
    id: "storm",
    title: { th: "พายุ", en: "Storms" },
    intro: {
      th: "พายุฝนฟ้าคะนองมีทั้งฝนหนัก ฟ้าผ่า และลมแรง บางครั้งพายุจากทะเลก็พัดเข้ามาถึงบ้านเรา",
      en: "A thunderstorm brings heavy rain, lightning and strong winds. Sometimes big storms blow in from the sea too.",
    },
    steps: [
      {
        key: "lightning",
        title: { th: "ฟ้าแลบ ฟ้าผ่า", en: "Thunder and lightning" },
        body: {
          th: "ฟ้าผ่ามักลงที่สิ่งที่สูงที่สุด เช่น ต้นไม้สูงกลางทุ่ง ได้ยินฟ้าร้องเมื่อไร ให้เข้าไปหลบในอาคาร อย่าหลบใต้ต้นไม้ อย่าอยู่กลางที่โล่ง และขึ้นจากน้ำทันที",
          en: "Lightning likes to hit the tallest thing around, like a lone tree in a field. When you hear thunder, go inside a building. Never shelter under a tree, stay off open ground, and get out of the water.",
        },
      },
      {
        key: "gale",
        title: { th: "ลมแรง", en: "Strong winds" },
        body: {
          th: "ลมแรงพัดกิ่งไม้หักและพัดของปลิว ให้อยู่ในอาคาร ห่างจากหน้าต่าง ถ้าเห็นเสาไฟล้มหรือสายไฟขาด อย่าเข้าใกล้หรือแตะต้อง แล้วบอกผู้ใหญ่ให้แจ้งการไฟฟ้า",
          en: "Strong winds snap branches and send things flying. Stay inside, away from windows. If you see a fallen pole or a broken wire, keep away, never touch it, and tell an adult to call the power company.",
        },
      },
    ],
    fact: {
      th: "เห็นฟ้าแลบแล้วนับวินาทีจนได้ยินฟ้าร้อง ทุกๆ 3 วินาที คือฟ้าผ่าอยู่ห่างออกไปราว 1 กิโลเมตร",
      en: "Count the seconds from a flash to its thunder: every 3 seconds means the lightning is about 1 kilometre away.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const HAZARDS = [
  "flood",
  "landslide",
  "quake",
  "tsunami",
  "storm",
] as const;
export type Hazard = (typeof HAZARDS)[number];

export type Choice = { text: Text; ok: boolean; why: Text };

/** Each hazard in the drill: its name, what's happening, and three things Tao could do (one is safe). */
export const DRILL: Record<
  Hazard,
  { name: Text; what: Text; choices: Choice[] }
> = {
  flood: {
    name: { th: "น้ำท่วม", en: "Flood" },
    what: {
      th: "ฝนตกมาสามวันแล้ว น้ำล้นตลิ่งเข้ามาในหมู่บ้าน",
      en: "It's rained for three days, and the river has spilled into the village.",
    },
    choices: [
      {
        text: { th: "ลงไปเล่นน้ำหน้าบ้าน", en: "Go and play in the water" },
        ok: false,
        why: {
          th: "น้ำท่วมไหลแรง สกปรก และอาจมีไฟฟ้ารั่วหรือสัตว์มีพิษซ่อนอยู่",
          en: "Floodwater pulls hard, is dirty, and can hide live wires and snakes.",
        },
      },
      {
        text: {
          th: "ขึ้นชั้นบน ให้ผู้ใหญ่ปิดไฟ",
          en: "Go upstairs, and get an adult to switch off the power",
        },
        ok: true,
        why: {
          th: "ถูกต้อง ที่สูงพ้นน้ำ และการปิดไฟช่วยกันไฟฟ้ารั่วลงน้ำ",
          en: "Right. Up high you're out of the water, and switching off the power keeps it out of the water too.",
        },
      },
      {
        text: {
          th: "เดินลุยน้ำไปดูบ้านเพื่อน",
          en: "Wade over to see a friend's house",
        },
        ok: false,
        why: {
          th: "น้ำลึกแค่ราว 15 เซนติเมตรที่ไหลเชี่ยวก็พัดให้ล้มได้ และเรามองไม่เห็นหลุมใต้น้ำ",
          en: "Fast water only about 15 centimetres deep can knock you over, and you can't see the holes under it.",
        },
      },
    ],
  },
  landslide: {
    name: { th: "ดินถล่ม", en: "Landslide" },
    what: {
      th: "ฝนตกหนักทั้งคืน ภูเขามีเสียงดังครืนๆ และน้ำในลำธารขุ่นเป็นโคลน",
      en: "It's rained hard all night, the hill is rumbling and the stream has turned muddy.",
    },
    choices: [
      {
        text: {
          th: "หลบอยู่ในบ้านใต้เนินเขา",
          en: "Hide in the house under the hill",
        },
        ok: false,
        why: {
          th: "บ้านที่อยู่ทางดินไหลลงมาไม่ปลอดภัย ดินโคลนอาจไหลเข้ามาถึง",
          en: "A house in the mud's path isn't safe: the slide could reach it.",
        },
      },
      {
        text: {
          th: "ไปดูลำธารใกล้ๆ ว่าน้ำขุ่นแค่ไหน",
          en: "Go and look at the muddy stream",
        },
        ok: false,
        why: {
          th: "ลำธารที่ขุ่นคือสัญญาณเตือน ยิ่งเข้าใกล้ยิ่งอันตราย",
          en: "A muddy stream is a warning sign: going closer puts you in danger.",
        },
      },
      {
        text: {
          th: "รีบออกห่างจากเนินเขาไปที่ปลอดภัย",
          en: "Move quickly away from the slope to a safe place",
        },
        ok: true,
        why: {
          th: "ถูกต้อง ออกห่างจากทางที่ดินจะไหลลงมา ไปที่ปลอดภัยที่หมู่บ้านเตรียมไว้",
          en: "Right. Get out of the mud's path, to the safe place the village has chosen.",
        },
      },
    ],
  },
  quake: {
    name: { th: "แผ่นดินไหว", en: "Earthquake" },
    what: {
      th: "กำลังเรียนอยู่ในห้อง จู่ๆ พื้นก็สั่นแรง",
      en: "You're in class when the floor suddenly starts to shake hard.",
    },
    choices: [
      {
        text: {
          th: "หมอบ มุดใต้โต๊ะ ป้องหัว แล้วเกาะไว้",
          en: "Drop, get under a desk, cover your head and hold on",
        },
        ok: true,
        why: {
          th: "ถูกต้อง โต๊ะที่แข็งแรงกันของที่ตกลงมาได้ รอจนพื้นหยุดสั่นแล้วค่อยออกไปที่โล่ง",
          en: "Right. A strong desk keeps falling things off you. When the shaking stops, go out to open ground.",
        },
      },
      {
        text: {
          th: "วิ่งออกจากห้องทันทีตอนพื้นยังสั่น",
          en: "Run out of the room while it's still shaking",
        },
        ok: false,
        why: {
          th: "ตอนพื้นสั่น เราอาจล้ม หรือโดนของหล่นใส่ระหว่างวิ่ง",
          en: "While the floor shakes you can fall, or be hit by things falling as you run.",
        },
      },
      {
        text: { th: "ขึ้นลิฟต์ลงไปข้างล่าง", en: "Take the lift down" },
        ok: false,
        why: {
          th: "ลิฟต์อาจค้างหรือไฟดับ ให้เดินลงบันไดหลังพื้นหยุดสั่น",
          en: "The lift can get stuck or lose power. Walk down the stairs once the shaking stops.",
        },
      },
    ],
  },
  tsunami: {
    name: { th: "สึนามิ", en: "Tsunami" },
    what: {
      th: "เพิ่งมีแผ่นดินไหวแรงตอนอยู่ชายหาด แล้วน้ำทะเลก็ลดลงไปไกลมาก",
      en: "There's just been a big earthquake at the beach, and the sea has drawn far back.",
    },
    choices: [
      {
        text: {
          th: "เดินลงไปเก็บปลาบนพื้นทะเล",
          en: "Walk out to pick up the fish",
        },
        ok: false,
        why: {
          th: "ทะเลที่ลดลงผิดปกติคือสัญญาณว่าคลื่นยักษ์กำลังมา",
          en: "The sea pulling back is the sign a giant wave is on its way.",
        },
      },
      {
        text: {
          th: "ยืนถ่ายรูปคลื่นที่ชายหาด",
          en: "Stay on the beach to take photos",
        },
        ok: false,
        why: {
          th: "คลื่นมาเร็วกว่าที่เราวิ่งหนีทัน ต้องไปตั้งแต่ตอนนี้",
          en: "The wave comes faster than you can run. You have to go now.",
        },
      },
      {
        text: {
          th: "วิ่งตามป้ายขึ้นที่สูงทันที",
          en: "Follow the signs to high ground, now",
        },
        ok: true,
        why: {
          th: "ถูกต้อง รีบขึ้นที่สูงหรือตึกสูงที่แข็งแรง แล้วรออยู่จนเจ้าหน้าที่บอกว่าปลอดภัย",
          en: "Right. Get to high ground or a tall, strong building, and wait there until officials say it's safe.",
        },
      },
    ],
  },
  storm: {
    name: { th: "พายุ", en: "Storm" },
    what: {
      th: "กำลังเล่นอยู่ที่สนาม ฟ้ามืดลง แล้วได้ยินเสียงฟ้าร้อง",
      en: "You're playing on the field when the sky goes dark and you hear thunder.",
    },
    choices: [
      {
        text: {
          th: "หลบใต้ต้นไม้ใหญ่กลางสนาม",
          en: "Shelter under the big tree",
        },
        ok: false,
        why: {
          th: "ฟ้ามักผ่าลงที่ต้นไม้สูงกลางที่โล่ง ใต้ต้นไม้จึงอันตรายมาก",
          en: "Lightning often hits a tall tree in the open, so under it is the worst place to be.",
        },
      },
      {
        text: {
          th: "รีบเข้าไปหลบในอาคาร",
          en: "Go inside a building, quickly",
        },
        ok: true,
        why: {
          th: "ถูกต้อง อยู่ในอาคารจนพายุผ่านไป ห่างจากหน้าต่าง",
          en: "Right. Stay inside, away from the windows, until the storm has passed.",
        },
      },
      {
        text: {
          th: "เล่นต่อ ฝนยังไม่ตก",
          en: "Keep playing: it isn't raining yet",
        },
        ok: false,
        why: {
          th: "ฟ้าผ่าลงได้ก่อนฝนจะตก ได้ยินฟ้าร้องเมื่อไรก็ต้องเข้าที่ร่มทันที",
          en: "Lightning can strike before the rain comes. Hear thunder, go inside.",
        },
      },
    ],
  },
};

export const PLAY = {
  title: { th: "ซ้อมรับมือภัย", en: "Safety drill" },
  intro: {
    th: "เลือกภัยธรรมชาติ แล้วช่วยน้องเต่าเลือกว่าควรทำอะไร ถ้าเลือกถูก น้องเต่าจะไปถึงที่ปลอดภัย",
    en: "Pick a hazard, then help Tao choose what to do. Choose well, and Tao gets to safety.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าต้องทำอย่างไรให้ปลอดภัย",
    en: "Do you remember how to stay safe?",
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
      th: "ของอะไรควรมีในกระเป๋าฉุกเฉิน",
      en: "What belongs in an emergency bag?",
    },
    choices: [
      { th: "ของเล่นชิ้นใหญ่", en: "A big toy" },
      { th: "น้ำดื่มและไฟฉาย", en: "Water and a torch" },
      { th: "หมอนข้าง", en: "A pillow" },
    ],
    answer: 1,
    why: {
      th: "น้ำดื่ม ไฟฉาย นกหวีด วิทยุ และชุดปฐมพยาบาล ช่วยให้เราอยู่ได้และขอความช่วยเหลือได้",
      en: "Water, a torch, a whistle, a radio and a first-aid kit help you get by and call for help.",
    },
  },
  {
    q: {
      th: "ทำไมไม่ควรเดินลุยน้ำท่วม",
      en: "Why shouldn't you walk in floodwater?",
    },
    choices: [
      { th: "เพราะรองเท้าจะเปียก", en: "Your shoes get wet" },
      { th: "เพราะน้ำเย็น", en: "The water is cold" },
      {
        th: "เพราะน้ำไหลแรงและอาจมีไฟฟ้ารั่ว",
        en: "It pulls hard and can hide live wires",
      },
    ],
    answer: 2,
    why: {
      th: "น้ำท่วมไหลแรงพอจะพัดเราล้ม และอาจมีไฟฟ้ารั่ว หลุม หรือสัตว์มีพิษซ่อนอยู่",
      en: "Floodwater can knock you over, and it can hide live wires, holes and snakes.",
    },
  },
  {
    q: {
      th: "ข้อไหนเป็นสัญญาณเตือนดินถล่ม",
      en: "Which is a warning sign of a landslide?",
    },
    choices: [
      {
        th: "น้ำในลำธารขุ่นเป็นโคลน",
        en: "The stream turns thick and muddy",
      },
      { th: "นกร้องเพลง", en: "Birds singing" },
      { th: "ฟ้าแจ่มใส", en: "A clear blue sky" },
    ],
    answer: 0,
    why: {
      th: "ลำธารขุ่นข้น เสียงครืนๆ ดินแตกร้าว และต้นไม้เอียง บอกว่าดินบนเขากำลังจะไถลลงมา",
      en: "A muddy stream, rumbling, cracks and leaning trees all mean the soil may be about to slide.",
    },
  },
  {
    q: {
      th: "เมื่อเกิดแผ่นดินไหวตอนอยู่ในห้องเรียน ควรทำอย่างไร",
      en: "What should you do in an earthquake in class?",
    },
    choices: [
      { th: "วิ่งไปที่ลิฟต์", en: "Run to the lift" },
      { th: "หมอบ ป้อง เกาะ ใต้โต๊ะ", en: "Drop, cover, hold on under a desk" },
      { th: "ยืนข้างหน้าต่าง", en: "Stand by the window" },
    ],
    answer: 1,
    why: {
      th: "ใต้โต๊ะที่แข็งแรงปลอดภัยจากของที่ตกลงมา รอจนพื้นหยุดสั่นแล้วค่อยออกไปที่โล่ง",
      en: "Under a strong desk you're safe from falling things. Wait for the shaking to stop, then go out to open ground.",
    },
  },
  {
    q: {
      th: "ถ้าน้ำทะเลลดลงไปไกลผิดปกติ ควรทำอย่างไร",
      en: "What should you do if the sea draws far back?",
    },
    choices: [
      { th: "รีบขึ้นที่สูงทันที", en: "Go to high ground at once" },
      { th: "เดินไปเก็บเปลือกหอย", en: "Go and collect shells" },
      { th: "รอดูว่าจะเกิดอะไรขึ้น", en: "Wait and see what happens" },
    ],
    answer: 0,
    why: {
      th: "น้ำทะเลที่ลดลงผิดปกติคือสัญญาณของสึนามิ ต้องรีบขึ้นที่สูงทันที",
      en: "The sea pulling back is a sign of a tsunami: head for high ground right away.",
    },
  },
  {
    q: {
      th: "ได้ยินฟ้าร้องตอนอยู่กลางทุ่ง ควรหลบที่ไหน",
      en: "You hear thunder out in a field. Where should you go?",
    },
    choices: [
      { th: "ใต้ต้นไม้สูง", en: "Under a tall tree" },
      { th: "ลงไปในสระน้ำ", en: "Into the pond" },
      { th: "ในอาคาร", en: "Inside a building" },
    ],
    answer: 2,
    why: {
      th: "ฟ้ามักผ่าลงที่ต้นไม้สูงและในที่โล่ง อาคารจึงเป็นที่หลบที่ปลอดภัยกว่า",
      en: "Lightning often hits tall trees and open ground, so a building is the safe place to be.",
    },
  },
];

export const FINALE = {
  title: { th: "ซ้อมกับครอบครัว", en: "Make a plan at home" },
  body: {
    th: "ชวนครอบครัวจัดกระเป๋าฉุกเฉิน ตกลงกันว่าถ้าพลัดหลงจะไปเจอกันที่ไหน แล้วจดเบอร์ 1669 199 และ 1784 ติดไว้ใกล้โทรศัพท์ ยิ่งซ้อมไว้ ยิ่งไม่ตกใจเมื่อเกิดเรื่องจริง",
    en: "Pack an emergency bag with your family, agree where to meet if you get separated, and put the numbers 1669, 199 and 1784 by the phone. The more you practise, the calmer you'll be if it ever happens.",
  },
};
