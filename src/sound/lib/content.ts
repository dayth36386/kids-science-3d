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
    id: "shake",
    title: { th: "การเกิดเสียง", en: "Making a sound" },
    intro: {
      th: "ทุกเสียงที่เราได้ยินเกิดจากของที่สั่นไปมาเร็วๆ บางทีสั่นเร็วจนมองไม่เห็นด้วยตา แต่เราหาวิธีดูได้",
      en: "Every sound you hear comes from something shaking to and fro, fast. Sometimes it shakes too fast to see, but there are ways to spot it.",
    },
    steps: [
      {
        key: "drum",
        title: { th: "กลองสั่น ข้าวสารกระโดด", en: "A drum shakes" },
        body: {
          th: "โรยข้าวสารบนหน้ากลองแล้วตี หนังกลองสั่นขึ้นลงเร็วมากจนข้าวสารกระโดด ตราบใดที่หนังกลองยังสั่น เราก็ยังได้ยินเสียง",
          en: "Sprinkle rice on a drum and hit it. The skin shakes up and down so fast that the rice jumps. As long as the skin keeps shaking, you keep hearing the sound.",
        },
      },
      {
        key: "ruler",
        title: { th: "ไม้บรรทัดสั่น", en: "A ruler twangs" },
        body: {
          th: "กดไม้บรรทัดไว้ที่ขอบโต๊ะแล้วดีดปลายที่ยื่นออกมา ปลายไม้บรรทัดสั่นขึ้นลงและเกิดเสียงดังตึ๋งๆ พอหยุดสั่น เสียงก็หายไป",
          en: "Hold a ruler over the edge of a desk and flick the end. The end shakes up and down and goes twang. When it stops shaking, the sound stops too.",
        },
      },
      {
        key: "fork",
        title: { th: "ส้อมเสียงในน้ำ", en: "A tuning fork in water" },
        body: {
          th: "ส้อมเสียงที่เคาะแล้วสั่นเร็วจนตามองไม่ทัน แต่พอแตะปลายลงในน้ำ น้ำก็กระเซ็นออกมา เป็นหลักฐานว่ามันกำลังสั่นอยู่",
          en: "A tuning fork that has been struck shakes too fast for your eyes to see. But dip its tips in water and the water splashes, which shows it really is shaking.",
        },
      },
    ],
    fact: {
      th: "จิ้งหรีดตัวผู้ร้องได้ด้วยการถูปีกสองข้างเข้าด้วยกัน ปีกข้างหนึ่งมีสันเป็นซี่ๆ เหมือนหวี ถูแล้วปีกก็สั่นเป็นเสียงกริกๆ",
      en: "A male cricket sings by rubbing his wings together. One wing has a row of ridges like a comb, and rubbing makes the wings shake and chirp.",
    },
  },
  {
    id: "travel",
    title: { th: "เสียงเดินทาง", en: "How sound travels" },
    intro: {
      th: "เสียงต้องมีอะไรให้เดินทางผ่าน อาจเป็นอากาศ น้ำ หรือของแข็งอย่างเชือกและโต๊ะ ของที่สั่นจะดันสิ่งที่อยู่ติดกันให้สั่นต่อๆ กันไป",
      en: "Sound needs something to travel through: air, water, or something solid like a string or a table. Whatever shakes nudges the things next to it, and they pass the shake along.",
    },
    steps: [
      {
        key: "air",
        title: { th: "ผ่านอากาศ", en: "Through the air" },
        body: {
          th: "เมื่อหนังกลองสั่น มันดันอากาศที่อยู่ติดกันให้เบียดกันแล้วถอยออก อากาศส่งการเบียดนี้ต่อไปเรื่อยๆ จนถึงหูเรา ตัวอากาศเองไม่ได้วิ่งมา แค่ส่งต่อกันเหมือนคนต่อแถว",
          en: "When the drum's skin shakes, it pushes the air next to it together, then lets it spread out. The air passes each push along until it reaches your ear. The air itself doesn't rush over to you. It just passes the push on, like people in a line.",
        },
      },
      {
        key: "phone",
        title: { th: "ผ่านเส้นเชือก", en: "Along a string" },
        body: {
          th: "โทรศัพท์แก้วกระดาษใช้เชือกขึงตึงต่อสองแก้วไว้ พูดใส่แก้วหนึ่ง ก้นแก้วสั่นแล้วดึงเชือกให้สั่นตาม เสียงจึงวิ่งไปตามเชือกถึงอีกแก้ว ได้ยินชัดกว่าพูดผ่านอากาศเฉยๆ",
          en: "A string telephone is two paper cups joined by a tight string. Talk into one cup and its bottom shakes, which shakes the string. The sound runs along the string to the other cup, clearer than it would through the air.",
        },
      },
    ],
    fact: {
      th: "เสียงเดินทางในน้ำเร็วกว่าในอากาศราว 4 เท่า แต่ในอวกาศไม่มีอากาศให้เสียงเดินทางผ่าน นักบินอวกาศจึงต้องคุยกันด้วยวิทยุ",
      en: "Sound travels about four times faster in water than in air. In space there is no air to carry it at all, so astronauts talk to each other by radio.",
    },
  },
  {
    id: "pitch",
    title: { th: "เสียงสูง เสียงต่ำ", en: "High and low" },
    intro: {
      th: "ของที่สั่นเร็วให้เสียงสูงแหลม ของที่สั่นช้าให้เสียงต่ำทุ้ม ความสูงต่ำของเสียงนี้เรียกว่าระดับเสียง",
      en: "Things that shake fast make high, squeaky sounds, and things that shake slowly make low, deep ones. How high or low a sound is, is called its pitch.",
    },
    steps: [
      {
        key: "ranat",
        title: { th: "ระนาด", en: "The ranat" },
        body: {
          th: "ระนาดมีลูกระนาดเรียงจากยาวไปสั้น ลูกยาวสั่นช้าให้เสียงต่ำ ลูกสั้นสั่นเร็วให้เสียงสูง ลองดูวงเสียงที่กระจายออกมา ยิ่งเสียงสูงวงยิ่งถี่",
          en: "A ranat, a Thai xylophone, has bars from long to short. Long bars shake slowly and play low notes, and short bars shake fast and play high ones. Look at the rings of sound: the higher the note, the closer together they are.",
        },
      },
      {
        key: "bottles",
        title: { th: "ขวดใส่น้ำ", en: "Bottles of water" },
        body: {
          th: "เคาะขวดแก้วที่ใส่น้ำไม่เท่ากันด้วยช้อน ขวดที่มีน้ำมากหนักกว่าและสั่นช้ากว่า จึงได้เสียงต่ำ ขวดที่มีน้ำน้อยสั่นเร็วกว่า ได้เสียงสูง",
          en: "Tap glass bottles holding different amounts of water with a spoon. A bottle with lots of water is heavier and shakes more slowly, so it plays a low note. One with little water shakes faster and plays a high note.",
        },
      },
    ],
    fact: {
      th: "ช้างคุยกันด้วยเสียงที่ต่ำมากจนหูคนไม่ได้ยิน ส่วนค้างคาวร้องเสียงสูงมากจนเราไม่ได้ยินเช่นกัน",
      en: "Elephants talk to each other with sounds too low for people to hear, and bats squeak with sounds too high for us to hear.",
    },
  },
  {
    id: "loud",
    title: { th: "เสียงดัง เสียงค่อย", en: "Loud and soft" },
    intro: {
      th: "ความดังของเสียงขึ้นกับว่าของสั่นแรงแค่ไหน และเราอยู่ใกล้หรือไกลจากมัน",
      en: "How loud a sound is depends on how hard something shakes, and how near or far away you are.",
    },
    steps: [
      {
        key: "hit",
        title: { th: "ตีเบา ตีแรง", en: "Soft and hard hits" },
        body: {
          th: "กลองสองใบเหมือนกัน ใบหนึ่งตีเบาๆ หนังกลองสั่นนิดเดียว ข้าวสารขยับนิดหน่อย เสียงค่อย อีกใบตีแรง หนังกลองสั่นกว้าง ข้าวสารกระโดดสูง เสียงดัง",
          en: "Two drums the same. One gets a soft tap: its skin shakes a little, the rice barely moves, and the sound is quiet. The other gets a hard hit: its skin shakes a lot, the rice jumps high, and the sound is loud.",
        },
      },
      {
        key: "far",
        title: { th: "ใกล้หรือไกล", en: "Near or far" },
        body: {
          th: "เสียงกระจายออกไปรอบตัวเหมือนวงน้ำ ยิ่งไกลก็ยิ่งแผ่กว้างและอ่อนลง คนที่อยู่ใกล้กลองจึงได้ยินดัง ส่วนคนที่อยู่ไกลได้ยินค่อยกว่า",
          en: "Sound spreads out all around, like ripples on a pond. The further it goes, the more it spreads and the weaker it gets. Someone near the drum hears it loud, and someone far away hears it softer.",
        },
      },
    ],
    fact: {
      th: "เสียงกระซิบดังราว 30 เดซิเบล เสียงคุยกันราว 60 เดซิเบล ส่วนเสียงเครื่องบินไอพ่นตอนขึ้นใกล้ๆ ดังกว่า 120 เดซิเบล ซึ่งดังจนทำให้หูเจ็บได้",
      en: "A whisper is about 30 decibels and talking is about 60. A jet taking off close by is over 120 decibels, loud enough to hurt your ears.",
    },
  },
  {
    id: "hearing",
    title: { th: "การได้ยิน", en: "Hearing" },
    intro: {
      th: "หูของเรารับการสั่นที่เดินทางมาถึง แล้วส่งต่อให้สมองรู้ว่าได้ยินเสียงอะไร",
      en: "Your ears catch the shaking that reaches them and pass it on, so your brain knows what you are hearing.",
    },
    steps: [
      {
        key: "ear",
        title: { th: "เสียงเข้าหู", en: "Into the ear" },
        body: {
          th: "ใบหูรับเสียงเข้าไปในรูหู เสียงทำให้แก้วหูซึ่งเป็นเยื่อบางๆ สั่น แก้วหูส่งการสั่นให้กระดูกหูชิ้นเล็กสามชิ้น แล้วต่อไปยังหูชั้นใน ซึ่งส่งสัญญาณไปที่สมอง",
          en: "Your outer ear catches the sound and sends it down the ear canal. The sound makes your eardrum, a thin skin, shake. The eardrum shakes three tiny bones, and they pass it to the inner ear, which sends a message to your brain.",
        },
      },
      {
        key: "echo",
        title: { th: "เสียงสะท้อน", en: "Echoes" },
        body: {
          th: "เสียงชนผนังแข็งๆ แล้วเด้งกลับมาได้ เหมือนลูกบอลกระดอนกำแพง ถ้าผนังอยู่ไกลพอ เราจะได้ยินเสียงของเราเองย้อนกลับมาอีกครั้ง เรียกว่าเสียงสะท้อน",
          en: "Sound can bounce off a hard wall and come back, like a ball off a wall. If the wall is far enough away, you hear your own sound come back a moment later. That's an echo.",
        },
      },
      {
        key: "noise",
        title: { th: "ดังเกินไป", en: "Too loud" },
        body: {
          th: "เสียงที่ดังมากหรือดังนานๆ ทำร้ายหูได้ และทำให้รำคาญจนเป็นมลพิษทางเสียง ถ้าต้องอยู่ใกล้เสียงดังให้ใส่ที่ครอบหูหรือถอยออกห่าง",
          en: "Very loud sounds, or loud sounds that go on and on, can harm your hearing. Unwanted loud noise is called noise pollution. If you have to be near a loud noise, wear ear defenders or move away.",
        },
      },
    ],
    fact: {
      th: "กระดูกโกลนในหูเป็นกระดูกที่เล็กที่สุดในร่างกาย ยาวแค่ราว 3 มิลลิเมตร เล็กพอๆ กับเมล็ดข้าวสาร",
      en: "The stirrup bone in your ear is the smallest bone in your body. It's only about 3 millimetres long, about the size of a grain of rice.",
    },
    note: {
      th: "ฟังเพลงด้วยหูฟัง อย่าเปิดดังจนคนข้างๆ ได้ยิน และพักหูบ้าง",
      en: "When you listen with headphones, keep it quiet enough that the person next to you can't hear it, and give your ears a rest.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const LENGTHS = ["long", "mid", "short"] as const;
export type LengthId = (typeof LENGTHS)[number];
export const PLUCKS = ["soft", "hard"] as const;
export type PluckId = (typeof PLUCKS)[number];

/** How much of the string is free to shake (0..1 of the box), the note it plays, and how high that is (0..1). */
export const LENGTH: Record<
  LengthId,
  { name: Text; part: number; hz: number; high: number; word: Text }
> = {
  long: {
    name: { th: "ยาว", en: "Long" },
    part: 1,
    hz: 196,
    high: 0.2,
    word: { th: "เสียงต่ำ", en: "Low" },
  },
  mid: {
    name: { th: "กลางๆ", en: "Middle" },
    part: 0.667,
    hz: 294,
    high: 0.55,
    word: { th: "เสียงกลางๆ", en: "In the middle" },
  },
  short: {
    name: { th: "สั้น", en: "Short" },
    part: 0.5,
    hz: 392,
    high: 0.9,
    word: { th: "เสียงสูง", en: "High" },
  },
};

/** How wide the string swings (0..1), and how loud that is. */
export const PLUCK: Record<PluckId, { name: Text; swing: number; word: Text }> =
  {
    soft: {
      name: { th: "เบาๆ", en: "Gently" },
      swing: 0.35,
      word: { th: "เสียงค่อย", en: "Soft" },
    },
    hard: {
      name: { th: "แรงๆ", en: "Hard" },
      swing: 1,
      word: { th: "เสียงดัง", en: "Loud" },
    },
  };

/** What the reader hears, and why, for one string length and one pluck. */
export function result(length: LengthId, pluck: PluckId) {
  const l = LENGTH[length];
  const p = PLUCK[pluck];
  const shake: Record<LengthId, Text> = {
    long: {
      th: "สายยาวสั่นช้า จึงได้เสียงต่ำ",
      en: "A long string shakes slowly, so the note is low.",
    },
    mid: {
      th: "สายยาวกลางๆ สั่นเร็วปานกลาง เสียงจึงอยู่กลางๆ",
      en: "A middle-length string shakes at a middle speed, so the note is in the middle.",
    },
    short: {
      th: "สายสั้นสั่นเร็ว จึงได้เสียงสูง",
      en: "A short string shakes fast, so the note is high.",
    },
  };
  const swing: Record<PluckId, Text> = {
    soft: {
      th: "ดีดเบา สายแกว่งแคบ เสียงจึงค่อย",
      en: "A gentle pluck makes a small swing, so it's soft.",
    },
    hard: {
      th: "ดีดแรง สายแกว่งกว้าง เสียงจึงดัง",
      en: "A hard pluck makes a wide swing, so it's loud.",
    },
  };
  return {
    verdict: {
      th: `${l.word.th} และ${p.word.th}`,
      en: `${l.word.en} and ${p.word.en.toLowerCase()}`,
    },
    why: {
      th: `${shake[length].th} ${swing[pluck].th}`,
      en: `${shake[length].en} ${swing[pluck].en}`,
    },
    high: l.high,
    loud: p.swing,
  };
}

export const PLAY = {
  title: { th: "ลองดีดสายเอง", en: "Pluck a string" },
  intro: {
    th: "กล่องนี้มีสายเส้นเดียว เลื่อนหมอนรองสายให้สายสั้นหรือยาว แล้วเลือกว่าจะดีดแรงแค่ไหน ดูสายสั่นและเส้นคลื่นบนจอ เปิดเสียงไว้จะได้ยินด้วย",
    en: "This box has one string. Slide the bridge to make the string shorter or longer, then pick how hard to pluck it. Watch the string shake and the wave on the screen, and turn your sound on to hear it.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าเสียงมาจากไหน",
    en: "How much do you remember about sound?",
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
    q: { th: "เสียงเกิดจากอะไร", en: "What makes a sound?" },
    choices: [
      { th: "การสั่นของวัตถุ", en: "Something shaking" },
      { th: "แสงสว่าง", en: "Light" },
      { th: "ความร้อน", en: "Heat" },
    ],
    answer: 0,
    why: {
      th: "ทุกเสียงเกิดจากของที่สั่น อย่างหนังกลอง ไม้บรรทัด หรือส้อมเสียง",
      en: "Every sound comes from something shaking, like a drum's skin, a ruler or a tuning fork.",
    },
  },
  {
    q: {
      th: "ทำไมข้าวสารบนหน้ากลองจึงกระโดดเมื่อตีกลอง",
      en: "Why does rice jump on a drum when you hit it?",
    },
    choices: [
      { th: "ลมพัด", en: "The wind blows it" },
      { th: "หนังกลองสั่น", en: "The drum's skin shakes" },
      { th: "ข้าวสารร้อน", en: "The rice gets hot" },
    ],
    answer: 1,
    why: {
      th: "หนังกลองสั่นขึ้นลงเร็วๆ จึงดีดข้าวสารให้กระโดด",
      en: "The skin shakes up and down fast, which bounces the rice.",
    },
  },
  {
    q: {
      th: "ลูกระนาดลูกไหนให้เสียงสูงที่สุด",
      en: "Which ranat bar plays the highest note?",
    },
    choices: [
      { th: "ลูกที่ยาวที่สุด", en: "The longest" },
      { th: "ลูกที่สั้นที่สุด", en: "The shortest" },
      { th: "ทุกลูกเสียงเท่ากัน", en: "They all sound the same" },
    ],
    answer: 1,
    why: {
      th: "ลูกระนาดสั้นสั่นเร็วที่สุด จึงให้เสียงสูงที่สุด",
      en: "The shortest bar shakes fastest, so it plays the highest note.",
    },
  },
  {
    q: {
      th: "ถ้าอยากให้กลองดังขึ้น ต้องทำอย่างไร",
      en: "How do you make a drum sound louder?",
    },
    choices: [
      { th: "ตีให้แรงขึ้น", en: "Hit it harder" },
      { th: "ตีให้เบาลง", en: "Hit it more gently" },
      { th: "เดินออกไปไกลๆ", en: "Walk far away from it" },
    ],
    answer: 0,
    why: {
      th: "ตีแรงขึ้น หนังกลองสั่นกว้างขึ้น เสียงจึงดังขึ้น ส่วนเดินออกห่างจะได้ยินค่อยลง",
      en: "A harder hit makes the skin shake more, so the sound is louder. Walking away makes it sound quieter.",
    },
  },
  {
    q: {
      th: "เสียงเดินทางผ่านสิ่งใดไม่ได้",
      en: "What can't sound travel through?",
    },
    choices: [
      { th: "น้ำ", en: "Water" },
      { th: "เชือกที่ขึงตึง", en: "A tight string" },
      { th: "อวกาศที่ไม่มีอากาศ", en: "Empty space with no air" },
    ],
    answer: 2,
    why: {
      th: "เสียงต้องมีอะไรให้ส่งการสั่นต่อกันไป ในอวกาศไม่มีอากาศ เสียงจึงเดินทางไม่ได้",
      en: "Sound needs something to pass the shaking along. Space has no air, so sound can't travel there.",
    },
  },
  {
    q: {
      th: "ส่วนไหนของหูที่สั่นเป็นอย่างแรกเมื่อเสียงมาถึง",
      en: "Which part of the ear shakes first when a sound arrives?",
    },
    choices: [
      { th: "หูชั้นใน", en: "The inner ear" },
      { th: "แก้วหู", en: "The eardrum" },
      { th: "กระดูกหู", en: "The ear bones" },
    ],
    answer: 1,
    why: {
      th: "ใบหูรับเสียงเข้าไปในรูหู แก้วหูสั่นก่อน แล้วจึงส่งต่อให้กระดูกหูและหูชั้นใน",
      en: "The outer ear sends the sound down the canal. The eardrum shakes first, then passes it to the ear bones and the inner ear.",
    },
  },
];

export const FINALE = {
  title: { th: "ลองฟังเสียงรอบบ้าน", en: "Listen around your home" },
  body: {
    th: "ลองหาของในบ้านที่ทำให้เกิดเสียงได้ เอามือแตะดูว่ามันสั่นไหม แล้วลองทำให้เสียงสูงขึ้น ต่ำลง ดังขึ้น หรือค่อยลงดูสิ",
    en: "Find things at home that make sounds. Touch them gently to feel them shake, then try to make each sound higher, lower, louder or softer.",
  },
};
