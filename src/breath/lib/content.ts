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
    id: "air",
    title: { th: "ทางเดินของอากาศ", en: "The way air goes in" },
    intro: {
      th: "รูปปั้นเด็กยักษ์กลางสนามตัวนี้โปร่งใส เราจึงมองเห็นทางที่อากาศเดินทางเข้าไปในตัวเราได้",
      en: "The giant statue in the middle of the field is see-through, so you can follow the way air travels into your body.",
    },
    steps: [
      {
        key: "nose",
        title: { th: "เข้าทางจมูก", en: "In through the nose" },
        body: {
          th: "อากาศเข้าทางรูจมูก ขนจมูกกับเมือกเหนียวๆ คอยดักฝุ่นไว้ และอากาศก็อุ่นและชื้นขึ้นก่อนลงไปถึงปอด หายใจทางจมูกจึงดีกว่าทางปาก",
          en: "Air comes in through your nostrils. Nose hairs and sticky mucus catch the dust, and the air gets warmer and damper before it reaches your lungs. That's why breathing through your nose is better than through your mouth.",
        },
      },
      {
        key: "pipe",
        title: { th: "หลอดลมแตกกิ่ง", en: "A pipe that branches" },
        body: {
          th: "อากาศลงไปตามหลอดลม ซึ่งมีวงกระดูกอ่อนช่วยให้ท่อไม่แฟบ ลองคลำลำคอด้านหน้าดู จะเจอรอยเป็นปล้องๆ แล้วหลอดลมก็แยกเข้าปอดทั้งสองข้าง แตกกิ่งเล็กลงเรื่อยๆ เหมือนต้นไม้กลับหัว",
          en: "Air goes down your windpipe, which has rings of cartilage that stop it squashing flat. Feel the front of your neck and you'll find the bumps. Then it splits into both lungs and branches smaller and smaller, like an upside-down tree.",
        },
      },
    ],
    fact: {
      th: "ปอดข้างซ้ายเล็กกว่าข้างขวานิดหน่อย เพราะต้องเว้นที่ให้หัวใจ",
      en: "Your left lung is a little smaller than your right one, to leave room for your heart.",
    },
  },
  {
    id: "breathe",
    title: { th: "หายใจเข้า หายใจออก", en: "Breathing in and out" },
    intro: {
      th: "ปอดขยับเองไม่ได้ กล้ามเนื้อใต้ปอดกับกล้ามเนื้อระหว่างซี่โครงเป็นคนทำงาน",
      en: "Lungs can't move by themselves. The muscle under them and the muscles between your ribs do the work.",
    },
    steps: [
      {
        key: "in",
        title: { th: "หายใจเข้า", en: "Breathing in" },
        body: {
          th: "กะบังลมคือกล้ามเนื้อรูปโดมใต้ปอด เวลาหายใจเข้า กะบังลมหดตัวลงมาจนแบน ซี่โครงยกขึ้นและกางออก ช่องอกจึงกว้างขึ้น อากาศก็ไหลเข้าไปเต็มปอด",
          en: "Your diaphragm is a dome-shaped muscle under your lungs. When you breathe in, it pulls down flat while your ribs lift up and out. Your chest gets bigger, and air rushes in to fill your lungs.",
        },
      },
      {
        key: "out",
        title: { th: "หายใจออก", en: "Breathing out" },
        body: {
          th: "เวลาหายใจออก กะบังลมคลายตัวกลับเป็นโดม ซี่โครงลดต่ำลง ช่องอกจึงแคบลง อากาศถูกดันออกจากปอด ลองวางมือบนท้องแล้วหายใจลึกๆ จะรู้สึกว่าท้องพองขึ้นแล้วยุบลง",
          en: "When you breathe out, your diaphragm relaxes back into a dome and your ribs drop down. Your chest gets smaller and pushes the air out. Put a hand on your tummy and take a deep breath: you'll feel it go out, then in.",
        },
      },
    ],
    fact: {
      th: "ตอนนั่งเฉยๆ เด็กหายใจราว 20 ครั้งต่อนาที วันหนึ่งก็เกือบ 30,000 ครั้ง",
      en: "Sitting still, a child breathes about 20 times a minute. That's nearly 30,000 breaths a day.",
    },
  },
  {
    id: "swap",
    title: { th: "ถุงลมแลกแก๊ส", en: "The swap in the air sacs" },
    intro: {
      th: "ปลายกิ่งหลอดลมมีถุงลมเล็กๆ เป็นพวงเหมือนองุ่น ที่นี่อากาศได้พบกับเลือด",
      en: "Every twig of your airways ends in tiny air sacs, in bunches like grapes. This is where air meets blood.",
    },
    steps: [
      {
        key: "sacs",
        title: { th: "พวงถุงลม", en: "Bunches of air sacs" },
        body: {
          th: "ปอดของเรามีถุงลมหลายร้อยล้านถุง ผนังถุงลมบางมาก และมีหลอดเลือดฝอยเส้นเล็กกว่าเส้นผมพันอยู่รอบๆ เต็มไปหมด",
          en: "Your lungs hold hundreds of millions of air sacs. Their walls are very thin, and they are wrapped all over in capillaries, blood vessels thinner than a hair.",
        },
      },
      {
        key: "swap",
        title: {
          th: "รับออกซิเจน ส่งคาร์บอนไดออกไซด์",
          en: "Oxygen in, carbon dioxide out",
        },
        body: {
          th: "ออกซิเจนในถุงลมผ่านผนังบางๆ เข้าไปในเลือด ให้เม็ดเลือดแดงพาไป ส่วนคาร์บอนไดออกไซด์ของเสียออกจากเลือดเข้าถุงลม แล้วเราก็หายใจออกไป",
          en: "Oxygen in the sacs passes through the thin walls into your blood, and red blood cells carry it away. Carbon dioxide, which your body has finished with, goes the other way, and you breathe it out.",
        },
      },
    ],
    fact: {
      th: "ถ้าคลี่ถุงลมทุกถุงในปอดผู้ใหญ่ออกมา จะกว้างพอๆ กับสนามแบดมินตันหนึ่งสนาม",
      en: "Spread out flat, a grown-up's air sacs would cover about a badminton court.",
    },
  },
  {
    id: "heart",
    title: { th: "หัวใจสี่ห้อง", en: "A heart with four rooms" },
    intro: {
      th: "หัวใจคือกล้ามเนื้อที่เป็นปั๊มสองตัวติดกัน ซีกหนึ่งส่งเลือดไปปอด อีกซีกส่งเลือดไปทั่วร่างกาย",
      en: "Your heart is a muscle made of two pumps side by side. One side sends blood to your lungs, the other sends it all round your body.",
    },
    steps: [
      {
        key: "rooms",
        title: { th: "ห้องบน ห้องล่าง", en: "Upstairs and downstairs" },
        body: {
          th: "หัวใจมีสี่ห้อง ห้องบนสองห้องรับเลือดที่ไหลกลับมา ห้องล่างสองห้องบีบตัวแรงๆ ดันเลือดออกไป ห้องล่างซ้ายมีผนังหนาที่สุด เพราะต้องส่งเลือดไปไกลทั่วร่างกาย",
          en: "Your heart has four rooms. The two upstairs take in blood coming back, and the two downstairs squeeze hard to push it out. The bottom left room has the thickest wall, because it pumps blood all the way round your body.",
        },
      },
      {
        key: "valves",
        title: { th: "ประตูทางเดียว", en: "One-way doors" },
        body: {
          th: "ระหว่างห้องและที่ทางออกมีลิ้นหัวใจ เป็นประตูที่เปิดให้เลือดไหลไปทางเดียว แล้วปิดไม่ให้ไหลย้อนกลับ เสียงตึก-ตักที่หมอฟังด้วยหูฟังก็คือเสียงประตูเหล่านี้ปิดนั่นเอง",
          en: "Between the rooms, and at the ways out, there are valves: doors that let blood through one way and shut so it can't flow back. The lub-dub a doctor hears through a stethoscope is the sound of these doors closing.",
        },
      },
    ],
    fact: {
      th: "หัวใจเต้นราว 100,000 ครั้งต่อวัน ตั้งแต่ก่อนเราเกิดและตลอดชีวิต",
      en: "Your heart beats about 100,000 times a day, from before you were born and all through your life.",
    },
    note: {
      th: "ในภาพ สีแดงคือเลือดที่มีออกซิเจนมาก สีน้ำเงินคือเลือดที่ออกซิเจนเหลือน้อย ของจริงเลือดเป็นสีแดงทั้งหมด แค่แดงสดกับแดงคล้ำ",
      en: "In the picture, red is blood full of oxygen and blue is blood low on oxygen. Real blood is always red, just brighter or darker.",
    },
  },
  {
    id: "loop",
    title: { th: "เลือดเดินทางเป็นวง", en: "Blood goes round and round" },
    intro: {
      th: "เลือดไม่เคยหยุดเดินทาง มันวิ่งวนเป็นสองวง และผ่านหัวใจทุกรอบ",
      en: "Blood never stops travelling. It goes round two loops, and passes through your heart every time.",
    },
    steps: [
      {
        key: "lungLoop",
        title: { th: "วงเล็ก: ไปปอด", en: "The small loop: to the lungs" },
        body: {
          th: "หัวใจซีกขวาส่งเลือดที่ออกซิเจนเหลือน้อยไปที่ปอด น้องแดงรับออกซิเจนจนเต็มที่ถุงลม แล้วพาเลือดกลับเข้าหัวใจซีกซ้าย",
          en: "The right side of your heart sends blood that's low on oxygen to your lungs. Rosy fills up with oxygen at the air sacs, then rides back into the left side of the heart.",
        },
      },
      {
        key: "bodyLoop",
        title: {
          th: "วงใหญ่: ไปทั่วร่างกาย",
          en: "The big loop: all round you",
        },
        body: {
          th: "หัวใจซีกซ้ายดันเลือดออกไปตามหลอดเลือดแดง ไปถึงสมอง แขน และขา ที่นั่นหลอดเลือดฝอยส่งออกซิเจนให้ทุกส่วน แล้วเลือดก็ไหลกลับหัวใจตามหลอดเลือดดำ",
          en: "The left side of your heart pushes blood out through arteries to your brain, arms and legs. There, capillaries hand oxygen to every part of you, and the blood flows back to your heart through veins.",
        },
      },
    ],
    fact: {
      th: "ถ้าต่อหลอดเลือดทุกเส้นในตัวผู้ใหญ่เป็นเส้นเดียว จะยาวพันรอบโลกได้ราวสองรอบครึ่ง",
      en: "If you joined up every blood vessel in a grown-up's body, the line would go round the Earth about two and a half times.",
    },
  },
  {
    id: "run",
    title: { th: "วิ่งแล้วเป็นอย่างไร", en: "What happens when you run" },
    intro: {
      th: "น้องพลอยออกมาวิ่งที่ลู่วิ่ง ลองดูว่าหัวใจกับลมหายใจของเธอเปลี่ยนไปอย่างไร",
      en: "Ploy has come out to run on the track. Watch how her heart and her breathing change.",
    },
    steps: [
      {
        key: "pulse",
        title: { th: "จับชีพจร", en: "Feel your pulse" },
        body: {
          th: "ทุกครั้งที่หัวใจบีบ เลือดจะกระเพื่อมไปตามหลอดเลือดแดง เรียกว่าชีพจร วางนิ้วชี้กับนิ้วกลางที่ข้อมือด้านนิ้วโป้ง นับจำนวนครั้งใน 15 วินาที แล้วคูณ 4 ก็จะได้ชีพจรต่อนาที",
          en: "Every squeeze of your heart sends a throb along your arteries: your pulse. Put two fingers on the thumb side of your wrist, count the beats for 15 seconds, then times by 4 to get your beats a minute.",
        },
      },
      {
        key: "faster",
        title: { th: "หัวใจเต้นเร็วขึ้น", en: "A faster heart" },
        body: {
          th: "เวลาวิ่ง กล้ามเนื้อต้องใช้ออกซิเจนมากขึ้นและปล่อยคาร์บอนไดออกไซด์มากขึ้น เราจึงหายใจเร็วและลึกขึ้น หัวใจก็เต้นเร็วขึ้นเพื่อส่งเลือดให้ทัน พอหยุดพักสักครู่ ทุกอย่างก็ช้าลงตามเดิม",
          en: "When you run, your muscles need more oxygen and make more carbon dioxide. So you breathe faster and deeper, and your heart beats faster to keep the blood coming. Rest for a while and everything slows back down.",
        },
      },
    ],
    fact: {
      th: "ตอนนั่งพัก หัวใจของเด็กวัยประถมเต้นราว 70 ถึง 110 ครั้งต่อนาที เร็วกว่าของผู้ใหญ่",
      en: "Resting, a primary-school child's heart beats about 70 to 110 times a minute, faster than a grown-up's.",
    },
  },
  {
    id: "care",
    title: { th: "ดูแลปอดและหัวใจ", en: "Looking after them" },
    intro: {
      th: "ปอดกับหัวใจทำงานให้เราทุกวินาที เราก็ช่วยดูแลมันได้",
      en: "Your lungs and heart work for you every second. You can look after them too.",
    },
    steps: [
      {
        key: "haze",
        title: { th: "ระวังฝุ่น PM2.5", en: "Watch out for PM2.5" },
        body: {
          th: "ฝุ่น PM2.5 เล็กจนขนจมูกดักไม่อยู่ และลงไปถึงถุงลมได้ วันที่ค่าฝุ่นเป็นสีส้มหรือสีแดง ควรเล่นในอาคาร และสวมหน้ากากกันฝุ่นให้แนบหน้าเมื่อต้องออกไปข้างนอก ควันบุหรี่ก็ทำร้ายปอด อยู่ให้ห่างไว้",
          en: "PM2.5 dust is so tiny that nose hairs can't catch it, and it can get all the way down to the air sacs. On days when the dust reading is orange or red, play indoors, and wear a well-fitting dust mask if you go out. Cigarette smoke harms lungs too, so keep away from it.",
        },
      },
      {
        key: "active",
        title: { th: "ขยับตัวทุกวัน", en: "Get moving every day" },
        body: {
          th: "หัวใจเป็นกล้ามเนื้อ ยิ่งได้ออกแรงก็ยิ่งแข็งแรง เด็กควรวิ่งเล่น กระโดดเชือก หรือเล่นกีฬาจนเหนื่อยหอบให้ได้วันละราวหนึ่งชั่วโมง แล้วนอนหลับให้เพียงพอ",
          en: "Your heart is a muscle, and the more it works, the stronger it gets. Children should run, skip or play sport until they puff for about an hour a day, and get plenty of sleep.",
        },
      },
    ],
    fact: {
      th: "ภาคเหนือของไทยมักมีหมอกควันหนาช่วงกุมภาพันธ์ถึงเมษายน จากไฟป่าและการเผาไร่ ดูค่าฝุ่นได้ในแอป Air4Thai ของกรมควบคุมมลพิษ",
      en: "Northern Thailand often has thick smoky haze from February to April, from forest fires and burning fields. You can check the dust reading in the Air4Thai app from the Pollution Control Department.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const PACES = ["rest", "jog", "sprint"] as const;
export type Pace = (typeof PACES)[number];

/** How Ploy moves, and what a minute of it does to her heart and her breathing. */
export const PACE: Record<
  Pace,
  { name: Text; bpm: number; breaths: number; verdict: Text; why: Text }
> = {
  rest: {
    name: { th: "นั่งพัก", en: "Sit and rest" },
    bpm: 85,
    breaths: 20,
    verdict: { th: "สบายๆ", en: "Nice and easy" },
    why: {
      th: "นั่งเฉยๆ กล้ามเนื้อใช้ออกซิเจนน้อย หัวใจกับลมหายใจจึงช้าและเบา",
      en: "Sitting still, your muscles need little oxygen, so your heart and breathing are slow and gentle.",
    },
  },
  jog: {
    name: { th: "วิ่งเหยาะๆ", en: "Jog" },
    bpm: 130,
    breaths: 32,
    verdict: { th: "อุ่นเครื่องแล้ว", en: "Warming up" },
    why: {
      th: "ขาต้องการออกซิเจนมากขึ้น หัวใจจึงเต้นเร็วขึ้นและหายใจถี่ขึ้น ยังพูดคุยได้แต่เหนื่อยนิดๆ",
      en: "Your legs need more oxygen, so your heart speeds up and you breathe faster. You can still talk, just a bit puffed.",
    },
  },
  sprint: {
    name: { th: "วิ่งสุดแรง", en: "Sprint" },
    bpm: 175,
    breaths: 48,
    verdict: { th: "หอบแฮ่กๆ", en: "Huffing and puffing" },
    why: {
      th: "กล้ามเนื้อทำงานหนักมาก หัวใจเต้นเร็วเกือบสุดแรง และหายใจหอบลึกเพื่อเติมออกซิเจนและไล่คาร์บอนไดออกไซด์ออกให้ทัน",
      en: "Your muscles are working flat out. Your heart beats nearly as fast as it can, and you gasp deep breaths to get oxygen in and carbon dioxide out fast enough.",
    },
  },
};

export const PLAY = {
  title: { th: "ลองวิ่งกับน้องพลอย", en: "Run with Ploy" },
  intro: {
    th: "เลือกให้น้องพลอยนั่งพัก วิ่งเหยาะๆ หรือวิ่งสุดแรง แล้วดูชีพจรกับการหายใจบนป้าย จากนั้นลองจับชีพจรของตัวเองดู",
    en: "Choose whether Ploy rests, jogs or sprints, and watch her pulse and breathing on the board. Then try counting your own pulse.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าอากาศกับเลือดเดินทางไปที่ไหนบ้าง",
    en: "Can you remember where the air and the blood go?",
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
      th: "กล้ามเนื้อรูปโดมใต้ปอดที่ช่วยให้เราหายใจเรียกว่าอะไร",
      en: "What is the dome-shaped muscle under your lungs that helps you breathe?",
    },
    choices: [
      { th: "กะบังลม", en: "The diaphragm" },
      { th: "หลอดลม", en: "The windpipe" },
      { th: "ลิ้นหัวใจ", en: "A heart valve" },
    ],
    answer: 0,
    why: {
      th: "กะบังลมหดตัวลงตอนหายใจเข้า และคลายตัวกลับเป็นโดมตอนหายใจออก",
      en: "The diaphragm pulls down when you breathe in and relaxes back into a dome when you breathe out.",
    },
  },
  {
    q: {
      th: "ออกซิเจนเข้าสู่เลือดที่ส่วนไหนของปอด",
      en: "Where in your lungs does oxygen get into your blood?",
    },
    choices: [
      { th: "ที่รูจมูก", en: "In your nostrils" },
      { th: "ที่ถุงลม", en: "In the air sacs" },
      { th: "ที่กะบังลม", en: "In the diaphragm" },
    ],
    answer: 1,
    why: {
      th: "ถุงลมมีผนังบางมากและมีหลอดเลือดฝอยพันรอบ ออกซิเจนจึงผ่านเข้าเลือดได้",
      en: "Air sacs have very thin walls wrapped in capillaries, so oxygen can pass through into the blood.",
    },
  },
  {
    q: {
      th: "ลิ้นหัวใจมีหน้าที่อะไร",
      en: "What do heart valves do?",
    },
    choices: [
      { th: "ทำให้เลือดเป็นสีแดง", en: "Make blood red" },
      { th: "กรองฝุ่นออกจากอากาศ", en: "Filter dust out of the air" },
      {
        th: "ให้เลือดไหลไปทางเดียว ไม่ไหลย้อน",
        en: "Let blood flow one way, never back",
      },
    ],
    answer: 2,
    why: {
      th: "ลิ้นหัวใจเปิดให้เลือดผ่านไปข้างหน้า แล้วปิดไม่ให้ไหลกลับ เสียงตึก-ตักคือเสียงลิ้นปิด",
      en: "Valves open to let blood through, then shut so it can't flow back. The lub-dub is the sound of them shutting.",
    },
  },
  {
    q: {
      th: "ทำไมวิ่งแล้วหัวใจเต้นเร็วขึ้น",
      en: "Why does your heart beat faster when you run?",
    },
    choices: [
      {
        th: "เพราะกล้ามเนื้อต้องการออกซิเจนมากขึ้น",
        en: "Because your muscles need more oxygen",
      },
      { th: "เพราะหัวใจตกใจ", en: "Because your heart gets scared" },
      { th: "เพราะอากาศร้อน", en: "Because the air is hot" },
    ],
    answer: 0,
    why: {
      th: "หัวใจเต้นเร็วขึ้นเพื่อส่งเลือดที่มีออกซิเจนไปให้กล้ามเนื้อที่กำลังทำงานหนักได้ทัน",
      en: "Your heart speeds up to get oxygen-rich blood to your hard-working muscles fast enough.",
    },
  },
  {
    q: {
      th: "วันที่ค่าฝุ่น PM2.5 เป็นสีแดง ควรทำอย่างไร",
      en: "What should you do on a day when the PM2.5 reading is red?",
    },
    choices: [
      { th: "ออกไปวิ่งนานๆ", en: "Go for a long run outside" },
      {
        th: "เล่นในอาคาร และสวมหน้ากากกันฝุ่นเมื่อออกไปข้างนอก",
        en: "Play indoors, and wear a dust mask when you go out",
      },
      { th: "หายใจทางปากแทน", en: "Breathe through your mouth instead" },
    ],
    answer: 1,
    why: {
      th: "ฝุ่น PM2.5 เล็กจนลงไปถึงถุงลมได้ จึงควรอยู่ในอาคารและสวมหน้ากากกันฝุ่น",
      en: "PM2.5 is tiny enough to reach your air sacs, so stay indoors and wear a dust mask.",
    },
  },
];

export const FINALE = {
  title: {
    th: "จับชีพจรก่อนและหลังกระโดด",
    en: "Take your pulse before and after",
  },
  body: {
    th: "นั่งพักสักครู่ แล้วนับชีพจรที่ข้อมือ 15 วินาที คูณ 4 จดไว้ จากนั้นกระโดดตบ 30 ครั้ง แล้วนับใหม่ทันที ชีพจรเพิ่มขึ้นเท่าไร และต้องพักนานแค่ไหนจึงกลับมาเท่าเดิม",
    en: "Sit quietly for a while, count your pulse at your wrist for 15 seconds, times it by 4 and write it down. Then do 30 star jumps and count again straight away. How much did it go up, and how long did it take to come back down?",
  },
};
