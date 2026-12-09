import type { Text } from "./i18n";
import type { KeyName } from "./keys";
import type { Planet } from "./room";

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
    id: "family",
    title: { th: "ครอบครัวดวงอาทิตย์", en: "The Sun's family" },
    intro: {
      th: "ระบบสุริยะคือดวงอาทิตย์ กับทุกอย่างที่โคจรรอบดวงอาทิตย์ ทั้งดาวเคราะห์ 8 ดวง ดวงจันทร์ ดาวเคราะห์แคระ ดาวเคราะห์น้อย และดาวหาง",
      en: "The Solar System is the Sun and everything that goes round it: eight planets and their moons, dwarf planets, asteroids and comets.",
    },
    steps: [
      {
        key: "family",
        title: { th: "ทุกดวงโคจรรอบดวงอาทิตย์", en: "All going round the Sun" },
        body: {
          th: "ดาวเคราะห์แต่ละดวงเคลื่อนที่รอบดวงอาทิตย์ไปตามทางของตัวเอง เรียกว่าวงโคจร ดวงที่อยู่ใกล้ดวงอาทิตย์จะโคจรเร็วกว่า ดวงที่อยู่ไกลจะโคจรช้าและใช้เวลานานกว่ามาก",
          en: "Each planet moves round the Sun on its own path, called its orbit. The planets near the Sun go round quickly. The far ones go slowly and take much longer.",
        },
      },
      {
        key: "sun",
        title: { th: "ดวงอาทิตย์คือดาวฤกษ์", en: "The Sun is a star" },
        body: {
          th: "ดวงอาทิตย์เป็นดาวฤกษ์ คือก้อนแก๊สร้อนจัดขนาดยักษ์ที่สร้างแสงและความร้อนได้เอง ใหญ่จนเรียงโลกได้ราว 109 ใบตามความกว้าง ดาวที่เห็นตอนกลางคืนก็คือดวงอาทิตย์ที่อยู่ไกลมาก",
          en: "The Sun is a star: a huge ball of very hot gas that makes its own light and heat. About 109 Earths would fit across it. The stars you see at night are suns too, only very far away.",
        },
      },
    ],
    fact: {
      th: "แสงจากดวงอาทิตย์ใช้เวลาเดินทางมาถึงโลกประมาณ 8 นาที",
      en: "Sunlight takes about 8 minutes to reach Earth.",
    },
    note: {
      th: "ในภาพนี้ดาวเคราะห์ถูกวาดให้ใหญ่ขึ้นและอยู่ใกล้กันกว่าของจริงมาก ห้ามมองดวงอาทิตย์ตรงๆ เด็ดขาด",
      en: "Here the planets are drawn much bigger and closer together than they really are. Never look straight at the Sun.",
    },
  },
  {
    id: "inner",
    title: { th: "ใกล้ดวงอาทิตย์ที่สุด", en: "Closest to the Sun" },
    intro: {
      th: "ดาวพุธและดาวศุกร์อยู่ใกล้ดวงอาทิตย์กว่าโลก ทั้งสองดวงเป็นดาวเคราะห์หินที่ร้อนจัด",
      en: "Mercury and Venus are closer to the Sun than Earth is. Both are rocky planets, and both are scorching.",
    },
    steps: [
      {
        key: "mercury",
        title: {
          th: "ดาวพุธ ร้อนจัดและหนาวจัด",
          en: "Mercury: baking and freezing",
        },
        body: {
          th: "ดาวพุธเล็กที่สุดและอยู่ใกล้ดวงอาทิตย์ที่สุด มันแทบไม่มีอากาศห่มไว้ ด้านที่โดนแดดจึงร้อนถึง 430 องศา ส่วนด้านกลางคืนหนาวถึงลบ 180 องศา พื้นเต็มไปด้วยหลุมอุกกาบาต",
          en: "Mercury is the smallest planet and the closest to the Sun. It has almost no air to wrap it up, so its sunny side reaches 430 °C and its night side drops to −180 °C. It's covered in craters.",
        },
      },
      {
        key: "venus",
        title: { th: "ดาวศุกร์ ร้อนที่สุด", en: "Venus: the hottest" },
        body: {
          th: "ดาวศุกร์มีเมฆหนาทึบห่อไว้ทั้งดวง เมฆเก็บความร้อนไว้เหมือนรถที่ปิดกระจกตากแดด ดาวศุกร์จึงร้อนกว่าดาวพุธ ราว 465 องศา ร้อนพอจะหลอมตะกั่วได้",
          en: "Venus is wrapped in thick clouds that trap the heat, like a car left shut in the sun. So Venus is hotter than Mercury, about 465 °C: hot enough to melt lead.",
        },
      },
    ],
    fact: {
      th: "ดาวศุกร์สว่างที่สุดบนฟ้ารองจากดวงจันทร์ ถ้าเห็นตอนเช้ามืดเรียกว่าดาวประกายพรึก ถ้าเห็นตอนหัวค่ำเรียกว่าดาวประจำเมือง",
      en: "Venus is the brightest thing in the night sky after the Moon. In Thai it has two names: the morning star when it shines before dawn, and the evening star after sunset.",
    },
  },
  {
    id: "earth",
    title: { th: "โลก บ้านของเรา", en: "Earth, our home" },
    intro: {
      th: "โลกเป็นดาวเคราะห์ดวงที่ 3 นับจากดวงอาทิตย์ และเป็นดวงเดียวที่เรารู้ว่ามีสิ่งมีชีวิต",
      en: "Earth is the third planet from the Sun, and the only one where we know there is life.",
    },
    steps: [
      {
        key: "earth",
        title: { th: "ไม่ร้อนไป ไม่หนาวไป", en: "Not too hot, not too cold" },
        body: {
          th: "โลกอยู่ห่างดวงอาทิตย์พอดี น้ำจึงเป็นของเหลว ไหลเป็นทะเลและแม่น้ำได้ ไม่เดือดหายไปหรือแข็งเป็นน้ำแข็งหมด และมีอากาศห่อหุ้มไว้ให้หายใจ ดวงจันทร์โคจรรอบโลกไปด้วย",
          en: "Earth is just the right distance from the Sun, so water stays liquid in seas and rivers instead of boiling away or freezing solid. Air wraps it up for us to breathe, and the Moon goes round it.",
        },
      },
      {
        key: "spin",
        title: { th: "กลางวันและกลางคืน", en: "Day and night" },
        body: {
          th: "โลกหมุนรอบตัวเองวันละ 1 รอบ ด้านที่หันเข้าหาดวงอาทิตย์เป็นกลางวัน ด้านที่หันออกเป็นกลางคืน และโลกยังโคจรรอบดวงอาทิตย์ครบ 1 รอบในเวลา 1 ปี หรือประมาณ 365 วัน",
          en: "Earth spins round once a day. The side facing the Sun has day, and the side facing away has night. Earth also goes round the Sun once a year, in about 365 days.",
        },
      },
    ],
    fact: {
      th: "โลกโคจรรอบดวงอาทิตย์ 1 รอบใช้เวลา 365 วันกับอีก 6 ชั่วโมง ทุก 4 ปีเดือนกุมภาพันธ์จึงมี 29 วัน",
      en: "One trip round the Sun takes 365 days and 6 hours, so every fourth year February gets a 29th day.",
    },
  },
  {
    id: "mars",
    title: {
      th: "ดาวอังคารและดาวเคราะห์น้อย",
      en: "Mars and the asteroids",
    },
    intro: {
      th: "ถัดจากโลกออกไปคือดาวอังคาร ดาวเคราะห์หินดวงสุดท้าย แล้วก็ถึงแถบของก้อนหินนับล้านก้อน",
      en: "Next out from Earth is Mars, the last of the rocky planets. Then comes a band of millions of rocks.",
    },
    steps: [
      {
        key: "mars",
        title: { th: "ดาวเคราะห์สีแดง", en: "The red planet" },
        body: {
          th: "ดาวอังคารมีสีแดงเพราะฝุ่นบนพื้นมีสนิมเหล็ก ที่นี่มีภูเขาไฟที่ใหญ่ที่สุดในระบบสุริยะ สูงกว่ายอดเขาเอเวอเรสต์ราว 2 เท่าครึ่ง และมีน้ำแข็งที่ขั้วทั้งสองข้าง",
          en: "Mars is red because the dust on its ground is rusty. It has the biggest volcano in the Solar System, about two and a half times as tall as Mount Everest, and ice at both poles.",
        },
      },
      {
        key: "belt",
        title: { th: "แถบดาวเคราะห์น้อย", en: "The asteroid belt" },
        body: {
          th: "ระหว่างดาวอังคารกับดาวพฤหัสบดีมีหินนับล้านก้อนโคจรรอบดวงอาทิตย์ เรียกว่าดาวเคราะห์น้อย เป็นเศษที่เหลือตอนดาวเคราะห์เกิดขึ้น",
          en: "Between Mars and Jupiter, millions of rocks called asteroids go round the Sun. They're pieces left over from when the planets formed, and most are very far apart.",
        },
      },
    ],
    fact: {
      th: "ตั้งแต่ปี 2564 รถสำรวจชื่อเพอร์เซเวียแรนซ์ขับไปมาบนดาวอังคาร หาร่องรอยสิ่งมีชีวิตในอดีต",
      en: "Since 2021 a car-sized robot called Perseverance has been driving round Mars, looking for signs of life long ago.",
    },
  },
  {
    id: "giants",
    title: { th: "ดาวเคราะห์ยักษ์", en: "The giants" },
    intro: {
      th: "ดาวพฤหัสบดีและดาวเสาร์ใหญ่กว่าโลกหลายเท่า และทำจากแก๊สเป็นส่วนใหญ่ จึงไม่มีพื้นให้ยืน",
      en: "Jupiter and Saturn are many times bigger than Earth and made mostly of gas, so there's no ground to stand on.",
    },
    steps: [
      {
        key: "jupiter",
        title: { th: "ดาวพฤหัสบดี ใหญ่ที่สุด", en: "Jupiter: the biggest" },
        body: {
          th: "ดาวพฤหัสบดีใหญ่ที่สุดในระบบสุริยะ ใส่โลกเข้าไปได้มากกว่า 1,300 ใบ แถบสีบนดาวคือเมฆที่ลมพัดไปคนละทาง ส่วนจุดแดงใหญ่คือพายุที่ใหญ่กว่าโลก และพัดมานานหลายร้อยปี",
          en: "Jupiter is the biggest planet: more than 1,300 Earths would fit inside. Its stripes are clouds blown in different directions, and its Great Red Spot is a storm bigger than Earth that has blown for hundreds of years.",
        },
      },
      {
        key: "saturn",
        title: { th: "วงแหวนของดาวเสาร์", en: "Saturn's rings" },
        body: {
          th: "วงแหวนของดาวเสาร์ไม่ใช่แผ่นแข็ง แต่เป็นก้อนน้ำแข็งและหินนับไม่ถ้วน เล็กเท่าเม็ดทรายไปจนใหญ่เท่าบ้าน ดาวเสาร์เบามากจนลอยน้ำได้ ถ้ามีอ่างใหญ่พอ",
          en: "Saturn's rings aren't solid. They're countless chunks of ice and rock going round it, from as small as sand to as big as a house. Saturn is so light it would float, if there were a bath big enough.",
        },
      },
    ],
    fact: {
      th: "ดาวเสาร์มีดวงจันทร์มากที่สุดในระบบสุริยะ นับได้มากกว่า 270 ดวงแล้ว และยังพบใหม่อยู่เรื่อยๆ",
      en: "Saturn has the most known moons of any planet: astronomers have counted more than 270, and they keep finding more.",
    },
  },
  {
    id: "far",
    title: { th: "ไกลออกไปและหนาวเหน็บ", en: "Far out and freezing" },
    intro: {
      th: "ยิ่งไกลดวงอาทิตย์ ยิ่งมืดและหนาว ไกลออกไปมีดาวเคราะห์ยักษ์น้ำแข็ง ดาวเคราะห์แคระ และดาวหาง",
      en: "The further from the Sun, the darker and colder it gets. Out there are the ice giants, dwarf planets and comets.",
    },
    steps: [
      {
        key: "ice",
        title: { th: "ยักษ์น้ำแข็งสีฟ้า", en: "The blue ice giants" },
        body: {
          th: "ดาวยูเรนัสนอนตะแคงข้าง กลิ้งไปรอบดวงอาทิตย์ ส่วนดาวเนปจูนอยู่ไกลที่สุด และมีลมแรงที่สุดในระบบสุริยะ ทั้งสองดวงเป็นสีฟ้าเพราะแก๊สมีเทนในอากาศของมัน",
          en: "Uranus lies on its side and rolls round the Sun. Neptune is the farthest planet and has the fastest winds in the Solar System. Both look blue because of a gas called methane in their air.",
        },
      },
      {
        key: "pluto",
        title: { th: "ดาวเคราะห์แคระและดาวหาง", en: "Dwarf planets and comets" },
        body: {
          th: "ดาวพลูโตเล็กกว่าดวงจันทร์ของเรา จึงถูกเรียกว่าดาวเคราะห์แคระ ส่วนดาวหางคือก้อนน้ำแข็งปนฝุ่น เมื่อเข้าใกล้ดวงอาทิตย์ น้ำแข็งจะกลายเป็นไอ เกิดเป็นหางยาวชี้ออกจากดวงอาทิตย์",
          en: "Pluto is smaller than our Moon, so it's called a dwarf planet. A comet is a lump of ice and dust. Near the Sun its ice turns to gas and makes a long tail that points away from the Sun.",
        },
      },
    ],
    fact: {
      th: "ดาวหางฮัลเลย์กลับมาให้เห็นทุกๆ ราว 76 ปี ครั้งหน้าคือปี 2604 (ค.ศ. 2061)",
      en: "Halley's Comet comes back about every 76 years. It will next be seen in 2061.",
    },
  },
];

/* ------------------------------------------------------------------ the planet trip */

export type Trip = {
  name: Text;
  /** how wide, compared with Earth */
  size: Text;
  /** how long it takes to spin round once */
  day: Text;
  /** how long it takes to go round the Sun once */
  year: Text;
  /** how hot or cold */
  temp: Text;
  /** what a kid who weighs 30 kg on Earth would weigh there */
  weight: number;
  /** one thing to remember it by */
  note: Text;
};

export const TRIP: Record<Planet, Trip> = {
  mercury: {
    name: { th: "ดาวพุธ", en: "Mercury" },
    size: { th: "เล็กกว่าโลก ราว 1 ใน 3", en: "About a third as wide as Earth" },
    day: { th: "59 วัน", en: "59 days" },
    year: { th: "88 วัน", en: "88 days" },
    temp: { th: "ลบ 180 ถึง 430 องศา", en: "−180 °C to 430 °C" },
    weight: 11,
    note: {
      th: "ปีหนึ่งบนดาวพุธสั้นกว่า 3 เดือนของเรา",
      en: "A year on Mercury is shorter than three of our months.",
    },
  },
  venus: {
    name: { th: "ดาวศุกร์", en: "Venus" },
    size: { th: "เกือบเท่าโลก", en: "Nearly as wide as Earth" },
    day: { th: "243 วัน", en: "243 days" },
    year: { th: "225 วัน", en: "225 days" },
    temp: { th: "ราว 465 องศา", en: "About 465 °C" },
    weight: 27,
    note: {
      th: "หมุนรอบตัวเองช้ามาก 1 วันยาวกว่า 1 ปีของมันเสียอีก",
      en: "It spins so slowly that one day there lasts longer than its year.",
    },
  },
  earth: {
    name: { th: "โลก", en: "Earth" },
    size: { th: "ขนาดของเรานี่แหละ", en: "Our own size" },
    day: { th: "24 ชั่วโมง", en: "24 hours" },
    year: { th: "365 วัน", en: "365 days" },
    temp: { th: "เฉลี่ยราว 15 องศา", en: "About 15 °C on average" },
    weight: 30,
    note: {
      th: "ดาวดวงเดียวที่เรารู้ว่ามีสิ่งมีชีวิต",
      en: "The only planet where we know there is life.",
    },
  },
  mars: {
    name: { th: "ดาวอังคาร", en: "Mars" },
    size: { th: "ราวครึ่งหนึ่งของโลก", en: "About half as wide as Earth" },
    day: { th: "24 ชั่วโมงครึ่ง", en: "24 and a half hours" },
    year: { th: "687 วัน", en: "687 days" },
    temp: { th: "เฉลี่ยราวลบ 60 องศา", en: "About −60 °C on average" },
    weight: 11,
    note: {
      th: "กระโดดได้สูงเกือบ 3 เท่าของบนโลก",
      en: "You could jump nearly three times as high as on Earth.",
    },
  },
  jupiter: {
    name: { th: "ดาวพฤหัสบดี", en: "Jupiter" },
    size: { th: "กว้างกว่าโลก 11 เท่า", en: "11 times as wide as Earth" },
    day: { th: "10 ชั่วโมง", en: "10 hours" },
    year: { th: "12 ปี", en: "12 years" },
    temp: { th: "ยอดเมฆราวลบ 110 องศา", en: "About −110 °C at the cloud tops" },
    weight: 76,
    note: {
      th: "หมุนรอบตัวเองเร็วที่สุด วันหนึ่งสั้นกว่าครึ่งวันของเรา",
      en: "It spins the fastest: a day there is under half of ours.",
    },
  },
  saturn: {
    name: { th: "ดาวเสาร์", en: "Saturn" },
    size: { th: "กว้างกว่าโลกราว 9 เท่า", en: "About 9 times as wide as Earth" },
    day: { th: "10 ชั่วโมงครึ่ง", en: "10 and a half hours" },
    year: { th: "29 ปี", en: "29 years" },
    temp: { th: "ยอดเมฆราวลบ 140 องศา", en: "About −140 °C at the cloud tops" },
    weight: 32,
    note: {
      th: "ใหญ่มาก แต่เบาจนลอยน้ำได้",
      en: "Huge, but light enough to float.",
    },
  },
  uranus: {
    name: { th: "ดาวยูเรนัส", en: "Uranus" },
    size: { th: "กว้างกว่าโลก 4 เท่า", en: "4 times as wide as Earth" },
    day: { th: "17 ชั่วโมง", en: "17 hours" },
    year: { th: "84 ปี", en: "84 years" },
    temp: { th: "ราวลบ 195 องศา", en: "About −195 °C" },
    weight: 27,
    note: {
      th: "นอนตะแคง ขั้วหนึ่งได้แดด 42 ปี แล้วมืดอีก 42 ปี",
      en: "It lies on its side, so each pole gets 42 years of sun, then 42 of dark.",
    },
  },
  neptune: {
    name: { th: "ดาวเนปจูน", en: "Neptune" },
    size: { th: "กว้างกว่าโลกราว 4 เท่า", en: "About 4 times as wide as Earth" },
    day: { th: "16 ชั่วโมง", en: "16 hours" },
    year: { th: "165 ปี", en: "165 years" },
    temp: { th: "ราวลบ 200 องศา", en: "About −200 °C" },
    weight: 34,
    note: {
      th: "ตั้งแต่ค้นพบในปี 2389 เพิ่งโคจรครบรอบเดียว",
      en: "Since it was found in 1846, it has gone round the Sun just once.",
    },
  },
};

export const PLAY = {
  title: { th: "บินเที่ยวดาวเคราะห์", en: "Planet trip" },
  intro: {
    th: "เลือกดาวเคราะห์ที่อยากไป แล้วน้องโนวาจะพาบินไปดูว่าที่นั่นเป็นอย่างไร ถ้าเด็กที่หนัก 30 กิโลกรัมบนโลกไปชั่งน้ำหนักที่นั่นจะได้เท่าไร",
    en: "Pick a planet and Nova the rocket will fly you there. See what it's like, and what a kid who weighs 30 kg on Earth would weigh there.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำครอบครัวดวงอาทิตย์ได้ไหม",
    en: "How well do you know the Sun's family?",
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
    q: { th: "ข้อไหนเป็นดาวฤกษ์", en: "Which of these is a star?" },
    choices: [
      { th: "โลก", en: "Earth" },
      { th: "ดวงอาทิตย์", en: "The Sun" },
      { th: "ดวงจันทร์", en: "The Moon" },
    ],
    answer: 1,
    why: {
      th: "ดวงอาทิตย์สร้างแสงและความร้อนได้เอง ส่วนโลกและดวงจันทร์ไม่มีแสงในตัว",
      en: "The Sun makes its own light and heat. Earth and the Moon don't shine by themselves.",
    },
  },
  {
    q: {
      th: "ดาวเคราะห์ดวงไหนอยู่ใกล้ดวงอาทิตย์ที่สุด",
      en: "Which planet is closest to the Sun?",
    },
    choices: [
      { th: "ดาวพุธ", en: "Mercury" },
      { th: "ดาวศุกร์", en: "Venus" },
      { th: "ดาวอังคาร", en: "Mars" },
    ],
    answer: 0,
    why: {
      th: "ดาวพุธอยู่ใกล้ที่สุด ตามด้วยดาวศุกร์ โลก และดาวอังคาร",
      en: "Mercury is closest, then Venus, Earth and Mars.",
    },
  },
  {
    q: {
      th: "ทำไมโลกจึงมีกลางวันและกลางคืน",
      en: "Why does Earth have day and night?",
    },
    choices: [
      { th: "ดวงอาทิตย์ดับตอนกลางคืน", en: "The Sun goes out at night" },
      { th: "ดวงจันทร์บังดวงอาทิตย์", en: "The Moon covers the Sun" },
      { th: "โลกหมุนรอบตัวเอง", en: "Earth spins round" },
    ],
    answer: 2,
    why: {
      th: "โลกหมุนรอบตัวเองวันละรอบ ด้านที่หันหาดวงอาทิตย์เป็นกลางวัน อีกด้านเป็นกลางคืน",
      en: "Earth spins once a day. The side facing the Sun has day, and the other side has night.",
    },
  },
  {
    q: { th: "ทำไมดาวอังคารเป็นสีแดง", en: "Why is Mars red?" },
    choices: [
      { th: "เพราะมีไฟลุกอยู่", en: "It's on fire" },
      { th: "เพราะร้อนมาก", en: "It's very hot" },
      { th: "เพราะฝุ่นบนพื้นมีสนิมเหล็ก", en: "Its dust is rusty" },
    ],
    answer: 2,
    why: {
      th: "ฝุ่นบนดาวอังคารมีสนิมเหล็ก ดาวอังคารจริงๆ หนาวกว่าโลกมาก",
      en: "The dust on Mars is rusty. Mars is actually much colder than Earth.",
    },
  },
  {
    q: {
      th: "ดาวเคราะห์ดวงไหนใหญ่ที่สุด",
      en: "Which planet is the biggest?",
    },
    choices: [
      { th: "ดาวเสาร์", en: "Saturn" },
      { th: "ดาวพฤหัสบดี", en: "Jupiter" },
      { th: "ดาวเนปจูน", en: "Neptune" },
    ],
    answer: 1,
    why: {
      th: "ดาวพฤหัสบดีใหญ่ที่สุด ใส่โลกได้มากกว่า 1,300 ใบ",
      en: "Jupiter is the biggest: more than 1,300 Earths would fit inside.",
    },
  },
  {
    q: {
      th: "หางของดาวหางชี้ไปทางไหน",
      en: "Which way does a comet's tail point?",
    },
    choices: [
      { th: "ชี้ออกจากดวงอาทิตย์", en: "Away from the Sun" },
      { th: "ชี้เข้าหาดวงอาทิตย์", en: "Towards the Sun" },
      { th: "ชี้ลงข้างล่างเสมอ", en: "Always downwards" },
    ],
    answer: 0,
    why: {
      th: "แสงและลมจากดวงอาทิตย์ดันไอและฝุ่นของดาวหางออกไป หางจึงชี้ออกจากดวงอาทิตย์",
      en: "Light and wind from the Sun push the comet's gas and dust away, so the tail points away from the Sun.",
    },
  },
];

export const FINALE = {
  title: { th: "ออกไปมองฟ้ากัน", en: "Go planet spotting" },
  body: {
    th: "ดาวศุกร์ ดาวอังคาร ดาวพฤหัสบดี และดาวเสาร์ มองเห็นได้ด้วยตาเปล่า มันส่องแสงนิ่งๆ ไม่กะพริบเหมือนดาวฤกษ์ ลองชวนผู้ใหญ่ออกไปมองฟ้าตอนหัวค่ำที่ไม่มีเมฆดูนะ",
    en: "Venus, Mars, Jupiter and Saturn can all be seen without a telescope. They shine steadily instead of twinkling like stars. Ask a grown-up to look at a clear sky with you one evening.",
  },
};
