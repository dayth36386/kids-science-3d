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
  /** small print, e.g. that the picture is not to scale */
  note?: Text;
};

export const LESSONS: Section[] = [
  {
    id: "friends",
    title: { th: "สามเพื่อนบนฟ้า", en: "Three friends in the sky" },
    intro: {
      th: "ก่อนเริ่มเล่นซ่อนแอบ มารู้จักผู้เล่นทั้งสามกันก่อน",
      en: "Before the game starts, meet the three players.",
    },
    steps: [
      {
        key: "sun",
        title: { th: "ดวงอาทิตย์", en: "The Sun" },
        body: {
          th: "ดาวดวงใหญ่ที่ส่องแสงได้เอง กว้างกว่าโลกราว 109 เท่า แสงของมันทำให้โลกและดวงจันทร์สว่าง",
          en: "A giant star that makes its own light. It's about 109 times wider than Earth, and its light is what makes Earth and the Moon shine.",
        },
      },
      {
        key: "earth",
        title: { th: "โลก", en: "Earth" },
        body: {
          th: "บ้านของเรา โลกหมุนรอบตัวเองวันละรอบ ซีกที่หันหาดวงอาทิตย์เป็นกลางวัน อีกซีกเป็นกลางคืน",
          en: "Our home. Earth spins around once a day. The side facing the Sun has daytime, and the other side has night.",
        },
      },
      {
        key: "moon",
        title: { th: "ดวงจันทร์", en: "The Moon" },
        body: {
          th: "ดวงจันทร์ไม่มีแสงในตัวเอง ที่เห็นสว่างเพราะสะท้อนแสงอาทิตย์ มันโคจรรอบโลก และกลับมาอยู่ระหว่างโลกกับดวงอาทิตย์อีกครั้งทุกราว 29 วันครึ่ง",
          en: "The Moon makes no light of its own. It shines because sunlight bounces off it. It travels around Earth and comes back between Earth and the Sun about every 29½ days.",
        },
      },
    ],
    note: {
      th: "ภาพนี้ย่อระยะทางให้เห็นครบทั้งสามดวง ของจริงดวงอาทิตย์อยู่ไกลกว่านี้มาก",
      en: "We squeezed the distances so all three fit on screen. The real Sun is much, much farther away.",
    },
  },
  {
    id: "shadow",
    title: { th: "ทุกอย่างมีเงา", en: "Everything has a shadow" },
    intro: {
      th: "เมื่อแสงอาทิตย์ส่องมาโดนโลก ด้านหลังโลกจะมีเงายื่นยาวออกไปในอวกาศ เงานี้มีสองส่วน",
      en: "When sunlight hits Earth, a shadow stretches out behind it into space. The shadow has two parts.",
    },
    steps: [
      {
        key: "umbra",
        title: { th: "เงามืด", en: "The umbra" },
        body: {
          th: "ตรงกลางของเงา แสงอาทิตย์ถูกบังหมดทั้งดวง จึงมืดที่สุด",
          en: "The middle of the shadow, where the whole Sun is hidden. It's the darkest part.",
        },
      },
      {
        key: "penumbra",
        title: { th: "เงามัว", en: "The penumbra" },
        body: {
          th: "ขอบรอบนอกของเงา แสงถูกบังไปแค่บางส่วน จึงสลัวๆ ไม่มืดสนิท",
          en: "The outer edge of the shadow, where only part of the Sun is hidden. It's dim, but not completely dark.",
        },
      },
    ],
    fact: {
      th: "ดวงจันทร์ก็มีเงาแบบนี้เหมือนกัน อุปราคาคือตอนที่เงาของเพื่อนคนหนึ่งไปตกบนอีกคน",
      en: "The Moon has a shadow like this too. An eclipse is when one friend's shadow falls on another.",
    },
  },
  {
    id: "solar",
    title: { th: "สุริยุปราคา", en: "Solar eclipse" },
    intro: {
      th: "ดวงจันทร์มาบังดวงอาทิตย์ กลางวันจึงมืดลง",
      en: "The Moon hides the Sun, and daytime goes dark.",
    },
    steps: [
      {
        key: "solarLineUp",
        title: {
          th: "ดวงจันทร์เดินมาตรงกลาง",
          en: "The Moon moves into the middle",
        },
        body: {
          th: "ดวงจันทร์โคจรมาอยู่ระหว่างดวงอาทิตย์กับโลก เรียงเป็นเส้นตรงพอดี วันนั้นเป็นวันเดือนดับ",
          en: "The Moon comes between the Sun and Earth, all three in a straight line. That day is a new moon.",
        },
      },
      {
        key: "solarShadow",
        title: {
          th: "เงาดวงจันทร์ตกบนโลก",
          en: "The Moon's shadow lands on Earth",
        },
        body: {
          th: "ดวงจันทร์เล็กกว่าโลกมาก เงาของมันจึงตกเป็นวงเล็กๆ แล้วเลื่อนผ่านผิวโลกไปเรื่อยๆ",
          en: "The Moon is much smaller than Earth, so its shadow makes a small patch that slides across Earth's surface.",
        },
      },
      {
        key: "solarSpot",
        title: { th: "ใครเห็นอะไร", en: "Who sees what" },
        body: {
          th: "คนในเงามืดเห็นดวงอาทิตย์หายไปทั้งดวง คนในเงามัวเห็นดวงอาทิตย์แหว่งไปบางส่วน คนนอกเงาไม่เห็นอะไรแปลกเลย",
          en: "People in the umbra see the whole Sun disappear. People in the penumbra see a bite taken out of it. Everyone else sees nothing unusual.",
        },
      },
    ],
  },
  {
    id: "sky-solar",
    title: { th: "มองขึ้นไปจากพื้นโลก", en: "Looking up from the ground" },
    intro: {
      th: "ถ้าเรายืนอยู่ในเงาของดวงจันทร์ จะเห็นแบบนี้",
      en: "If you stood inside the Moon's shadow, this is what you'd see.",
    },
    steps: [
      {
        key: "skyPartial",
        title: { th: "บางส่วน", en: "Partial" },
        body: {
          th: "ดวงจันทร์ค่อยๆ เลื่อนเข้ามาบัง ดวงอาทิตย์แหว่งเหมือนคุกกี้โดนกัด",
          en: "The Moon slides in front, and the Sun looks like a cookie with a bite taken out.",
        },
      },
      {
        key: "skyRing",
        title: { th: "แหวนเพชร", en: "Diamond ring" },
        body: {
          th: "ก่อนมืดสนิท แสงสุดท้ายลอดขอบดวงจันทร์ออกมาเป็นประกาย เหมือนแหวนเพชรบนฟ้า",
          en: "Just before it goes dark, one last spark of sunlight peeks past the Moon's edge, like a diamond ring in the sky.",
        },
      },
      {
        key: "skyTotal",
        title: { th: "เต็มดวง", en: "Total" },
        body: {
          th: "ฟ้ามืดลงกลางวัน ดาวโผล่ให้เห็น แสงสีขาวนวลรอบดวงจันทร์คือบรรยากาศชั้นนอกของดวงอาทิตย์ เรียกว่าโคโรนา",
          en: "The sky goes dark in the middle of the day and stars come out. The soft white glow around the Moon is the Sun's outer atmosphere, called the corona.",
        },
      },
      {
        key: "skyAnnular",
        title: { th: "วงแหวน", en: "Annular" },
        body: {
          th: "บางครั้งดวงจันทร์อยู่ไกลโลกกว่าปกติ จึงดูเล็กลงนิดหนึ่งและบังไม่มิด เหลือขอบดวงอาทิตย์เป็นวงแหวนไฟ",
          en: "Sometimes the Moon is a little farther away, so it looks a bit smaller and can't cover everything. A ring of fire is left around it.",
        },
      },
    ],
    fact: {
      th: "ดวงอาทิตย์กว้างกว่าดวงจันทร์ราว 400 เท่า แต่ก็อยู่ไกลกว่าราว 400 เท่าเหมือนกัน บนฟ้าทั้งสองดวงจึงดูโตเท่ากันพอดี",
      en: "The Sun is about 400 times wider than the Moon, but also about 400 times farther away. That's why they look almost exactly the same size in the sky.",
    },
  },
  {
    id: "lunar",
    title: { th: "จันทรุปราคา", en: "Lunar eclipse" },
    intro: {
      th: "คราวนี้โลกเป็นฝ่ายบังแสงที่ส่องไปหาดวงจันทร์",
      en: "This time, Earth blocks the sunlight on its way to the Moon.",
    },
    steps: [
      {
        key: "lunarLineUp",
        title: { th: "ดวงจันทร์ไปอยู่หลังโลก", en: "The Moon goes behind Earth" },
        body: {
          th: "ดวงจันทร์โคจรไปอยู่ฝั่งตรงข้ามดวงอาทิตย์ โดยมีโลกอยู่ตรงกลาง คืนนั้นเป็นคืนวันเพ็ญ พระจันทร์เต็มดวง",
          en: "The Moon swings around to the far side of Earth, opposite the Sun, with Earth in the middle. That night is a full moon.",
        },
      },
      {
        key: "lunarShadow",
        title: { th: "ดวงจันทร์เดินเข้าเงาโลก", en: "Into Earth's shadow" },
        body: {
          th: "เงาของโลกกว้างกว่าดวงจันทร์หลายเท่า ดวงจันทร์จึงเข้าไปอยู่ในเงาได้ทั้งดวง",
          en: "Earth's shadow is several times wider than the Moon, so the whole Moon can fit inside it.",
        },
      },
      {
        key: "lunarRed",
        title: { th: "ทำไมเป็นสีแดง", en: "Why it turns red" },
        body: {
          th: "ดวงจันทร์ไม่ได้มืดหายไป แต่กลายเป็นสีแดงอิฐ เพราะแสงแดดส่วนหนึ่งเลี้ยวผ่านอากาศรอบโลกเข้าไปในเงา และแสงสีแดงลอดผ่านไปได้ดีที่สุด",
          en: "The Moon doesn't vanish. It turns a coppery red, because a little sunlight bends through the air around Earth into the shadow, and red light gets through best.",
        },
      },
    ],
  },
  {
    id: "sky-lunar",
    title: { th: "มองขึ้นไปตอนกลางคืน", en: "Looking up at night" },
    intro: {
      th: "ใครอยู่ซีกกลางคืนของโลกก็เห็นจันทรุปราคาได้พร้อมกันหมด",
      en: "Everyone on the night side of Earth can see a lunar eclipse at the same time.",
    },
    steps: [
      {
        key: "skyFull",
        title: { th: "คืนวันเพ็ญ", en: "Full moon" },
        body: {
          th: "ดวงจันทร์สว่างกลมโต เหมือนคืนวันเพ็ญทุกคืน",
          en: "A big, bright, round Moon, just like any full moon night.",
        },
      },
      {
        key: "skyBite",
        title: { th: "เงาโลกเลื่อนเข้ามา", en: "Earth's shadow creeps in" },
        body: {
          th: "ขอบเงาที่ตกบนดวงจันทร์โค้งเสมอ นี่คือหลักฐานว่าโลกของเรากลม",
          en: "The edge of the shadow on the Moon is always curved. That's a clue that our Earth is round.",
        },
      },
      {
        key: "skyBlood",
        title: { th: "จันทร์สีเลือด", en: "Blood moon" },
        body: {
          th: "ดวงจันทร์ทั้งดวงกลายเป็นสีแดง บางครั้งนานกว่าหนึ่งชั่วโมง และดูด้วยตาเปล่าได้อย่างปลอดภัย",
          en: "The whole Moon turns red, sometimes for over an hour, and it's completely safe to watch with your own eyes.",
        },
      },
    ],
    fact: {
      th: "คนไทยสมัยก่อนเรียกจันทรุปราคาว่าราหูอมจันทร์ แล้วตีเกราะเคาะไม้ให้ราหูคายดวงจันทร์ออกมา วันนี้เรารู้แล้วว่าเป็นเงาของโลกเรานี่เอง",
      en: "In old Thai stories, a lunar eclipse was Rahu swallowing the Moon, and people banged pots and drums to make him spit it out. Today we know it's just Earth's shadow.",
    },
  },
  {
    id: "tilt",
    title: { th: "ทำไมไม่เกิดทุกเดือน", en: "Why not every month?" },
    intro: {
      th: "ทุกเดือนมีวันเดือนดับและวันเพ็ญ แต่อุปราคาไม่ได้เกิดทุกเดือน",
      en: "Every month has a new moon and a full moon, but not every month has an eclipse.",
    },
    steps: [
      {
        key: "tiltMiss",
        title: { th: "ทางเดินที่เอียง", en: "A tilted path" },
        body: {
          th: "ทางโคจรของดวงจันทร์เอียงราว 5 องศา เดือนส่วนใหญ่เงาจึงลอยผ่านเหนือหรือใต้โลกไป ไม่โดนกัน",
          en: "The Moon's path is tilted by about 5 degrees, so in most months its shadow passes above or below Earth and misses.",
        },
      },
      {
        key: "tiltHit",
        title: { th: "ฤดูอุปราคา", en: "Eclipse season" },
        body: {
          th: "ปีละราว 2 ครั้ง ทางที่เอียงนั้นตัดผ่านแนวดวงอาทิตย์พอดี ทุกอย่างเรียงตรง อุปราคาจึงเกิด บ่อยครั้งสุริยุปราคากับจันทรุปราคามาคู่กัน ห่างกันราว 2 สัปดาห์",
          en: "About twice a year, the tilted path crosses the Sun's line just right. Everything lines up and eclipses happen, often a solar and a lunar eclipse about two weeks apart.",
        },
      },
    ],
    note: {
      th: "ในภาพเอียงมากกว่าของจริง จะได้เห็นชัดๆ",
      en: "The tilt here is bigger than the real one, so it's easier to see.",
    },
  },
];

export const SAFETY = {
  title: {
    th: "ห้ามมองดวงอาทิตย์ด้วยตาเปล่า",
    en: "Never look straight at the Sun",
  },
  intro: {
    th: "ถึงดวงอาทิตย์จะแหว่งไปเกือบหมด แสงที่เหลือก็ยังทำร้ายดวงตาได้ และแว่นกันแดดธรรมดาก็ป้องกันไม่ได้",
    en: "Even when most of the Sun is covered, the light that's left can still hurt your eyes, and ordinary sunglasses won't protect them.",
  },
  tips: [
    {
      th: "ใช้แว่นสำหรับดูดวงอาทิตย์โดยเฉพาะ ที่ได้มาตรฐาน ISO 12312-2",
      en: "Use proper solar viewing glasses made to the ISO 12312-2 standard.",
    },
    {
      th: "หรือทำกล้องรูเข็ม เจาะรูเล็กๆ บนกระดาษแข็ง หันหลังให้ดวงอาทิตย์ แล้วดูภาพที่ตกบนกระดาษอีกแผ่น",
      en: "Or make a pinhole viewer: poke a small hole in a card, stand with your back to the Sun, and look at the picture it makes on another sheet.",
    },
    {
      th: "ดูกับผู้ใหญ่ทุกครั้ง",
      en: "Always watch with a grown-up.",
    },
  ],
  caption: {
    th: "ดวงอาทิตย์แหว่งจะไปปรากฏบนกระดาษ แถมกลับหัวด้วย",
    en: "The bitten Sun appears on the paper, upside down!",
  },
  paper: { th: "กระดาษรับภาพ", en: "Paper screen" },
  card: { th: "กระดาษเจาะรู", en: "Card with a pinhole" },
} satisfies Record<string, unknown>;

export const COMPARE: { q: Text; solar: Text; lunar: Text }[] = [
  {
    q: { th: "ใครบังใคร", en: "What hides what" },
    solar: { th: "ดวงจันทร์บังดวงอาทิตย์", en: "The Moon hides the Sun" },
    lunar: {
      th: "โลกบังแสงที่ส่องไปหาดวงจันทร์",
      en: "Earth blocks the light reaching the Moon",
    },
  },
  {
    q: { th: "เกิดตอนไหน", en: "When" },
    solar: { th: "กลางวัน ในวันเดือนดับ", en: "Daytime, at new moon" },
    lunar: { th: "กลางคืน ในคืนวันเพ็ญ", en: "Night-time, at full moon" },
  },
  {
    q: { th: "ใครเห็นได้", en: "Who can see it" },
    solar: {
      th: "เฉพาะคนในแถบที่เงาพาดผ่าน",
      en: "Only people along the shadow's path",
    },
    lunar: {
      th: "ทุกคนในซีกกลางคืนของโลก",
      en: "Everyone on Earth's night side",
    },
  },
  {
    q: { th: "ช่วงเต็มดวงนานแค่ไหน", en: "How long the total part lasts" },
    solar: { th: "ไม่กี่นาที", en: "A few minutes" },
    lunar: { th: "นานได้กว่าหนึ่งชั่วโมง", en: "Can be over an hour" },
  },
  {
    q: { th: "ดูด้วยตาเปล่าได้ไหม", en: "Safe to watch with bare eyes?" },
    solar: {
      th: "ไม่ได้ ต้องใช้แว่นดูดวงอาทิตย์",
      en: "No. Use solar viewing glasses",
    },
    lunar: { th: "ได้ ปลอดภัย", en: "Yes, it's safe" },
  },
];

export const COMPARE_TITLE: Text = { th: "เทียบกันชัดๆ", en: "Side by side" };

export const PLAY = {
  title: { th: "ลองเลื่อนดวงจันทร์เอง", en: "Move the Moon yourself" },
  intro: {
    th: "ลากแถบเลื่อนเพื่อพาดวงจันทร์โคจรรอบโลก แล้วหาให้เจอว่าตรงไหนเกิดอุปราคา",
    en: "Drag the slider to move the Moon around Earth, and find the spots where eclipses happen.",
  },
  ordinary: { th: "เดือนปกติ", en: "Ordinary month" },
  season: { th: "ฤดูอุปราคา", en: "Eclipse season" },
  monthLabel: { th: "ทางโคจรของดวงจันทร์", en: "The Moon's path" },
  newMiss: {
    th: "วันเดือนดับ แต่เงาดวงจันทร์ลอยพ้นโลกไป",
    en: "New moon, but the Moon's shadow misses Earth",
  },
  fullMiss: {
    th: "คืนวันเพ็ญ แต่ดวงจันทร์ลอยพ้นเงาโลก",
    en: "Full moon, but the Moon passes outside Earth's shadow",
  },
} satisfies Record<string, Text>;

export type Question = { q: Text; choices: Text[]; answer: number; why: Text };

export const QUIZ_TITLE: Text = { th: "มาทายกัน", en: "Quiz time" };

export const QUIZ: Question[] = [
  {
    q: {
      th: "สุริยุปราคาเกิดจากอะไรบังอะไร",
      en: "In a solar eclipse, what hides what?",
    },
    choices: [
      { th: "โลกบังดวงจันทร์", en: "Earth hides the Moon" },
      { th: "ดวงจันทร์บังดวงอาทิตย์", en: "The Moon hides the Sun" },
      { th: "ดวงอาทิตย์บังโลก", en: "The Sun hides Earth" },
    ],
    answer: 1,
    why: {
      th: "ดวงจันทร์เดินมาอยู่ระหว่างดวงอาทิตย์กับโลก",
      en: "The Moon moves between the Sun and Earth.",
    },
  },
  {
    q: {
      th: "จันทรุปราคาเกิดได้ในคืนแบบไหน",
      en: "On which kind of night can a lunar eclipse happen?",
    },
    choices: [
      { th: "คืนเดือนดับ", en: "A new moon night" },
      { th: "ทุกคืน", en: "Any night" },
      { th: "คืนวันเพ็ญ", en: "A full moon night" },
    ],
    answer: 2,
    why: {
      th: "ดวงจันทร์ต้องอยู่หลังโลก ตรงข้ามดวงอาทิตย์ ซึ่งเป็นตำแหน่งของคืนวันเพ็ญ",
      en: "The Moon has to be behind Earth, opposite the Sun, which is where it is at full moon.",
    },
  },
  {
    q: {
      th: "ตอนจันทรุปราคาเต็มดวง ดวงจันทร์เป็นสีอะไร",
      en: "During a total lunar eclipse, what colour is the Moon?",
    },
    choices: [
      { th: "สีแดงอิฐ", en: "Coppery red" },
      { th: "สีเขียว", en: "Green" },
      { th: "หายไปเลย มองไม่เห็น", en: "It vanishes completely" },
    ],
    answer: 0,
    why: {
      th: "แสงสีแดงเลี้ยวผ่านอากาศรอบโลกเข้าไปในเงา",
      en: "Red light bends through the air around Earth into the shadow.",
    },
  },
  {
    q: {
      th: "ดูสุริยุปราคาอย่างไรให้ปลอดภัย",
      en: "What's a safe way to watch a solar eclipse?",
    },
    choices: [
      { th: "ใส่แว่นกันแดด", en: "Wear sunglasses" },
      { th: "มองตรงๆ แป๊บเดียว", en: "Look straight at it, just quickly" },
      {
        th: "ใช้แว่นดูดวงอาทิตย์หรือกล้องรูเข็ม",
        en: "Use solar viewing glasses or a pinhole viewer",
      },
    ],
    answer: 2,
    why: {
      th: "แว่นกันแดดและการมองแป๊บเดียวก็ทำร้ายดวงตาได้",
      en: "Sunglasses and even a quick look can still hurt your eyes.",
    },
  },
];

export const FINALE = {
  title: { th: "ไปดูของจริงกัน!", en: "Go see a real one!" },
  body: {
    th: "อุปราคาเกิดทุกปี แต่ละครั้งเห็นได้จากบางแห่งบนโลก ลองดูว่าครั้งต่อไปที่เห็นได้จากประเทศไทยคือเมื่อไร แล้วชวนครอบครัวไปดูด้วยกัน",
    en: "Eclipses happen every year, and each one can be seen from different parts of the world. Find out when the next one visible from Thailand is, and watch it with your family.",
  },
} satisfies Record<string, Text>;
