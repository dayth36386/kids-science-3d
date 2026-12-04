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
    id: "inside",
    title: { th: "ข้างในตัวเรา", en: "Inside you" },
    intro: {
      th: "ใต้ผิวหนังของเรามีอวัยวะมากมายทำงานอยู่ตลอดเวลา ลองมองทะลุเข้าไปดู",
      en: "Under your skin, lots of organs are busy all the time. Let's look inside.",
    },
    steps: [
      {
        key: "whole",
        title: { th: "อวัยวะคือทีมในตัวเรา", en: "Your organs are a team" },
        body: {
          th: "อวัยวะแต่ละอย่างมีหน้าที่ของตัวเอง และทำงานร่วมกันเป็นระบบ เหมือนทีมฟุตบอลที่แต่ละคนเล่นคนละตำแหน่ง",
          en: "Each organ has its own job, and they work together in systems, like a football team where everyone plays a different position.",
        },
      },
      {
        key: "organs",
        title: { th: "สมอง หัวใจ และปอด", en: "Brain, heart and lungs" },
        body: {
          th: "สมองคิดและสั่งงานทุกส่วนของร่างกาย หัวใจสูบฉีดเลือดไปทั่วตัว ส่วนปอดหายใจเอาอากาศเข้าและออก",
          en: "Your brain thinks and tells every part of your body what to do. Your heart pumps blood all around you, and your lungs breathe air in and out.",
        },
      },
      {
        key: "belly",
        title: { th: "ระบบย่อยอาหาร", en: "The digestive system" },
        body: {
          th: "ในท้องมีท่อยาวขดไปมา เริ่มจากปาก ผ่านหลอดอาหาร กระเพาะอาหาร ลำไส้เล็ก และลำไส้ใหญ่ อาหารทุกคำต้องเดินทางผ่านท่อนี้",
          en: "Inside your belly is one long, coiled tube. It starts at your mouth and runs through the food pipe, the stomach, the small intestine and the large intestine. Every bite travels along it.",
        },
      },
    ],
    fact: {
      th: "ร่างกายเรามีอวัยวะมากกว่า 70\u00a0อย่าง และพวกมันทำงานกันตลอด แม้ตอนเรานอนหลับ",
      en: "Your body has more than 70\u00a0organs, and they keep working even while you sleep.",
    },
    note: {
      th: "อวัยวะในภาพวาดให้ดูง่าย ขนาดและตำแหน่งจริงต่างจากนี้เล็กน้อย",
      en: "The organs are drawn to be easy to see. Their real sizes and places are a little different.",
    },
  },
  {
    id: "mouth",
    title: { th: "ในปาก", en: "In the mouth" },
    intro: {
      th: "การย่อยอาหารเริ่มตั้งแต่คำแรก",
      en: "Digestion starts with the very first bite.",
    },
    steps: [
      {
        key: "bite",
        title: { th: "น้องข้าวเข้าปากแล้ว", en: "In goes Khao" },
        body: {
          th: "พอเราตักข้าวเข้าปาก ปากจะมีน้ำลายออกมา น้ำลายทำให้อาหารนุ่มและลื่น กลืนง่ายขึ้น",
          en: "As the spoonful of rice goes in, your mouth makes saliva. Saliva makes food soft and slippery, so it's easy to swallow.",
        },
      },
      {
        key: "chew",
        title: { th: "ฟันบด ลิ้นคลุก", en: "Teeth grind, tongue mixes" },
        body: {
          th: "ฟันกัดและบดอาหารจนชิ้นเล็กลง ลิ้นช่วยคลุกอาหารกับน้ำลาย น้ำลายยังเริ่มย่อยแป้งในข้าวด้วย ลองเคี้ยวข้าวนานๆ จะรู้สึกหวานขึ้น",
          en: "Your teeth bite and grind food into small pieces, and your tongue mixes it with saliva. Saliva even starts breaking down the starch in rice: chew rice for a long time and it starts to taste sweet.",
        },
      },
      {
        key: "swallow",
        title: { th: "กลืนลงหลอดอาหาร", en: "Down the food pipe" },
        body: {
          th: "เมื่อกลืน อาหารจะลงไปในหลอดอาหาร กล้ามเนื้อรอบท่อบีบตัวเป็นจังหวะ ดันอาหารลงไปถึงกระเพาะ ต่อให้เรานอนอยู่ก็ยังกลืนได้",
          en: "When you swallow, the food goes down your food pipe (the oesophagus). Muscles around it squeeze in waves to push the food down to your stomach. It works even when you're lying down.",
        },
      },
    ],
    fact: {
      th: "เด็กมีฟันน้ำนม 20\u00a0ซี่ พอโตขึ้นจะมีฟันแท้ขึ้นมาแทน จนผู้ใหญ่มีฟันถึง 32\u00a0ซี่",
      en: "Children have 20\u00a0baby teeth. Adult teeth grow in to replace them, and grown-ups end up with 32.",
    },
  },
  {
    id: "stomach",
    title: { th: "กระเพาะอาหาร", en: "The stomach" },
    intro: {
      th: "ถุงกล้ามเนื้อที่ยืดได้ อยู่ใต้ซี่โครงทางซ้าย",
      en: "A stretchy bag of muscle under your ribs, on the left.",
    },
    steps: [
      {
        key: "stomach",
        title: { th: "ถึงกระเพาะแล้ว", en: "Into the stomach" },
        body: {
          th: "กระเพาะอาหารเก็บอาหารไว้ก่อน ผนังกระเพาะปล่อยน้ำย่อยและกรดออกมา กรดนี้ช่วยฆ่าเชื้อโรคที่ติดมากับอาหารด้วย",
          en: "The stomach holds food for a while. Its walls pour out digestive juices and acid, and the acid also kills germs that came in with the food.",
        },
      },
      {
        key: "churn",
        title: { th: "บีบ คลุก จนเละ", en: "Squeeze, mix, mush" },
        body: {
          th: "กระเพาะบีบตัวคลุกอาหารกับน้ำย่อยไปมาอยู่หลายชั่วโมง จนอาหารเละเป็นของเหลวข้นๆ แล้วค่อยๆ ปล่อยออกไปทีละนิด",
          en: "For a few hours the stomach squeezes and churns the food with its juices until it's a thick soup, then lets it out a little at a time.",
        },
      },
    ],
    fact: {
      th: "ตอนท้องว่าง กระเพาะอาหารมีขนาดราวกำปั้นของเรา แต่พอกินอิ่มจะยืดขยายได้ใหญ่กว่าเดิมหลายเท่า",
      en: "When it's empty, your stomach is about the size of your fist, but it can stretch to several times bigger after a big meal.",
    },
  },
  {
    id: "small",
    title: { th: "ลำไส้เล็ก", en: "The small intestine" },
    intro: {
      th: "ท่อเล็กๆ ที่ยาวมาก ขดอยู่กลางท้อง ที่นี่ร่างกายได้สารอาหารจากอาหาร",
      en: "A thin, very long tube coiled up in the middle of your belly. This is where your body takes the goodness out of food.",
    },
    steps: [
      {
        key: "smallIn",
        title: { th: "เข้าสู่ลำไส้เล็ก", en: "Into the small intestine" },
        body: {
          th: "อาหารที่เละแล้วไหลเข้าลำไส้เล็ก ลำไส้บีบตัวดันอาหารไปเรื่อยๆ และย่อยต่อจนชิ้นเล็กมาก เล็กจนมองไม่เห็น",
          en: "The mushy food flows into the small intestine, which squeezes it along and keeps breaking it down until the pieces are too small to see.",
        },
      },
      {
        key: "helpers",
        title: { th: "ตับและตับอ่อนมาช่วย", en: "The liver and pancreas help" },
        body: {
          th: "ตับสร้างน้ำดีช่วยย่อยไขมัน ตับอ่อนส่งน้ำย่อยมาช่วยย่อยแป้ง โปรตีน และไขมัน ทั้งสองอย่างไหลมาเจออาหารตรงต้นลำไส้เล็ก",
          en: "Your liver makes bile, which helps break down fat. Your pancreas sends juices that break down starch, protein and fat. Both flow in at the start of the small intestine.",
        },
      },
      {
        key: "absorb",
        title: {
          th: "สารอาหารซึมเข้าเลือด",
          en: "Nutrients pass into the blood",
        },
        body: {
          th: "ผนังลำไส้เล็กมีปุ่มเล็กๆ นับล้านปุ่ม เรียกว่าวิลลัส สารอาหารที่ย่อยแล้วจะซึมผ่านปุ่มเหล่านี้เข้าไปในเลือด",
          en: "The small intestine is lined with millions of tiny bumps called villi. The broken-down nutrients soak through them into your blood.",
        },
      },
    ],
    fact: {
      th: "ลำไส้เล็กของผู้ใหญ่ยาวหลายเมตร ยาวกว่ารถเก๋งหนึ่งคัน แต่ขดตัวอยู่ในท้องได้พอดี",
      en: "A grown-up's small intestine is several metres long, longer than a car, yet it folds up to fit inside the belly.",
    },
  },
  {
    id: "large",
    title: { th: "ลำไส้ใหญ่", en: "The large intestine" },
    intro: {
      th: "ท่อที่ใหญ่กว่าแต่สั้นกว่า ล้อมรอบลำไส้เล็กเหมือนกรอบรูป",
      en: "A wider but shorter tube that wraps around the small intestine like a picture frame.",
    },
    steps: [
      {
        key: "largeIn",
        title: { th: "ดูดน้ำกลับ", en: "Taking the water back" },
        body: {
          th: "ส่วนที่ร่างกายย่อยไม่ได้ เช่น กากใยจากผัก จะมาที่ลำไส้ใหญ่ ลำไส้ใหญ่ดูดน้ำกลับเข้าร่างกาย กากอาหารจึงค่อยๆ แข็งขึ้น",
          en: "What your body can't digest, like the fibre in vegetables, comes to the large intestine. It takes the water back into your body, so the leftovers slowly firm up.",
        },
      },
      {
        key: "out",
        title: { th: "กากอาหารออกจากร่างกาย", en: "Out go the leftovers" },
        body: {
          th: "กากอาหารรออยู่ที่ปลายลำไส้ใหญ่ แล้วออกจากร่างกายตอนเราเข้าห้องน้ำ กินผักผลไม้และดื่มน้ำให้พอจะช่วยให้ขับถ่ายง่าย",
          en: "The leftovers wait at the end of the large intestine and leave your body when you go to the toilet. Eating fruit and vegetables and drinking enough water makes that easy.",
        },
      },
    ],
    fact: {
      th: "ในลำไส้ใหญ่มีจุลินทรีย์ตัวจิ๋วอาศัยอยู่มากมาย พวกมันช่วยย่อยกากใยและสร้างวิตามินบางอย่างให้เรา",
      en: "Your large intestine is home to huge numbers of tiny microbes. They help break down fibre and even make some vitamins for you.",
    },
  },
  {
    id: "blood",
    title: { th: "สารอาหารไปไหน", en: "Where does the goodness go?" },
    intro: {
      th: "เลือดคือรถส่งของของร่างกาย",
      en: "Blood is your body's delivery service.",
    },
    steps: [
      {
        key: "pump",
        title: { th: "หัวใจสูบฉีดเลือด", en: "The heart pumps" },
        body: {
          th: "หัวใจบีบตัวสูบฉีดเลือดอยู่ตลอดเวลา เลือดพาสารอาหาร และออกซิเจนจากปอด ไปส่งทั่วร่างกาย",
          en: "Your heart squeezes again and again, pumping blood that carries nutrients, and oxygen from your lungs, all around your body.",
        },
      },
      {
        key: "grow",
        title: { th: "มีแรงและโตขึ้น", en: "Energy to play and grow" },
        body: {
          th: "สารอาหารไปถึงทุกส่วน ตั้งแต่สมองจนถึงปลายเท้า ร่างกายใช้มันเป็นพลังงานไว้วิ่งเล่น และใช้สร้างกล้ามเนื้อกับกระดูก เราจึงโตขึ้นทุกวัน",
          en: "Nutrients reach every part of you, from your brain to your toes. Your body uses them for energy to run and play, and to build muscle and bone, so you grow a little every day.",
        },
      },
    ],
    fact: {
      th: "หัวใจของเรามีขนาดราวกำปั้นของเราเอง และเต้นทุกวันทั้งวันโดยไม่เคยหยุดพัก",
      en: "Your heart is about the size of your own fist, and it beats all day, every day, without ever taking a break.",
    },
  },
];

/** The five food groups, as Thai schools teach them. */
export const FOODS = {
  title: { th: "อาหารหลัก 5\u00a0หมู่", en: "The five food groups" },
  intro: {
    th: "ร่างกายต้องการสารอาหารหลายอย่าง เราจึงต้องกินให้ครบทั้ง 5\u00a0หมู่ทุกวัน",
    en: "Your body needs many kinds of nutrients, so eat from all five groups every day.",
  },
  groups: [
    {
      emoji: "🍗",
      name: { th: "โปรตีน", en: "Protein" },
      from: { th: "เนื้อสัตว์ ไข่ นม ถั่ว", en: "Meat, fish, eggs, milk, beans" },
      does: {
        th: "ช่วยให้ร่างกายเติบโต และซ่อมแซมส่วนที่สึกหรอ",
        en: "Helps you grow and repairs your body",
      },
    },
    {
      emoji: "🍚",
      name: { th: "คาร์โบไฮเดรต", en: "Carbohydrates" },
      from: {
        th: "ข้าว ขนมปัง เส้นก๋วยเตี๋ยว เผือก มัน",
        en: "Rice, bread, noodles, potatoes",
      },
      does: {
        th: "ให้พลังงานไว้เล่นและเรียน",
        en: "Gives you energy to play and learn",
      },
    },
    {
      emoji: "🥦",
      name: { th: "เกลือแร่", en: "Minerals" },
      from: { th: "ผักต่างๆ", en: "Vegetables" },
      does: {
        th: "ช่วยให้กระดูกและฟันแข็งแรง ร่างกายทำงานได้ดี",
        en: "Keeps bones and teeth strong and your body working well",
      },
    },
    {
      emoji: "🍌",
      name: { th: "วิตามิน", en: "Vitamins" },
      from: { th: "ผลไม้ต่างๆ", en: "Fruit" },
      does: {
        th: "ช่วยให้ร่างกายแข็งแรง ไม่เจ็บป่วยง่าย",
        en: "Helps you stay healthy and fight off illness",
      },
    },
    {
      emoji: "🥥",
      name: { th: "ไขมัน", en: "Fats" },
      from: {
        th: "น้ำมันพืช ไขมันจากสัตว์ กะทิ",
        en: "Cooking oil, butter, coconut milk",
      },
      does: {
        th: "ให้พลังงานและความอบอุ่น",
        en: "Gives energy and keeps you warm",
      },
    },
  ],
  water: {
    th: "และอย่าลืมดื่มน้ำสะอาดให้พอ ร่างกายของเรามีน้ำอยู่มากกว่าครึ่งหนึ่ง",
    en: "And don't forget to drink enough clean water: more than half of your body is water.",
  },
};

/** The foods the playground can send on the journey. */
export const FOOD_IDS = ["rice", "egg", "veg", "banana"] as const;
export type FoodId = (typeof FOOD_IDS)[number];

export const MENU: Record<
  FoodId,
  { emoji: string; name: Text; gives: Text; color: string; spark: string }
> = {
  rice: {
    emoji: "🍚",
    name: { th: "ข้าว", en: "Rice" },
    gives: {
      th: "ข้าวให้คาร์โบไฮเดรต เป็นพลังงานไว้เล่น",
      en: "Rice gives carbohydrates: energy to play",
    },
    color: "#fffaf0",
    spark: "#ffc233",
  },
  egg: {
    emoji: "🥚",
    name: { th: "ไข่", en: "Egg" },
    gives: {
      th: "ไข่ให้โปรตีน ช่วยให้ร่างกายเติบโต",
      en: "Egg gives protein: it helps you grow",
    },
    color: "#ffd75e",
    spark: "#ff6f91",
  },
  veg: {
    emoji: "🥦",
    name: { th: "ผัก", en: "Greens" },
    gives: {
      th: "ผักให้เกลือแร่และกากใย ช่วยให้ขับถ่ายง่าย",
      en: "Greens give minerals and fibre, which keeps you regular",
    },
    color: "#7cc95a",
    spark: "#52d273",
  },
  banana: {
    emoji: "🍌",
    name: { th: "กล้วย", en: "Banana" },
    gives: {
      th: "กล้วยให้วิตามิน ช่วยให้ร่างกายแข็งแรง",
      en: "Banana gives vitamins: they keep you healthy",
    },
    color: "#ffe680",
    spark: "#ff9f1c",
  },
};

/** The stops the playground's slider passes, from the `at` where each begins. */
export const STOPS: { from: number; name: Text; what: Text; time: Text }[] = [
  {
    from: -1,
    name: { th: "ปาก", en: "Mouth" },
    what: {
      th: "ฟันบดเคี้ยว น้ำลายทำให้อาหารนุ่มและเริ่มย่อยแป้ง",
      en: "Teeth chew it up, and saliva softens it and starts on the starch",
    },
    time: { th: "1\u00a0นาที", en: "a minute" },
  },
  {
    from: 1.15,
    name: { th: "หลอดอาหาร", en: "Food pipe" },
    what: {
      th: "กล้ามเนื้อบีบตัวเป็นจังหวะ ดันอาหารลงไปที่กระเพาะ",
      en: "Muscles squeeze in waves to push it down to the stomach",
    },
    time: { th: "ไม่กี่วินาที", en: "a few seconds" },
  },
  {
    from: 2,
    name: { th: "กระเพาะอาหาร", en: "Stomach" },
    what: {
      th: "บีบคลุกกับน้ำย่อยและกรด จนเละเป็นของเหลวข้นๆ",
      en: "Churned with juices and acid into a thick soup",
    },
    time: { th: "2\u00a0ถึง 4\u00a0ชั่วโมง", en: "2 to 4\u00a0hours" },
  },
  {
    from: 3,
    name: { th: "ลำไส้เล็ก", en: "Small intestine" },
    what: {
      th: "ย่อยจนเล็กมาก แล้วสารอาหารก็ซึมเข้าเลือด",
      en: "Broken down tiny, and the nutrients soak into the blood",
    },
    time: { th: "3\u00a0ถึง 5\u00a0ชั่วโมง", en: "3 to 5\u00a0hours" },
  },
  {
    from: 4,
    name: { th: "ลำไส้ใหญ่", en: "Large intestine" },
    what: {
      th: "ดูดน้ำกลับเข้าร่างกาย เหลือแต่กากอาหาร",
      en: "Water is taken back, and only the leftovers remain",
    },
    time: { th: "1\u00a0ถึง 2\u00a0วัน", en: "1 to 2\u00a0days" },
  },
  {
    from: 5.5,
    name: { th: "ออกจากร่างกาย", en: "Out of the body" },
    what: {
      th: "กากอาหารออกไปตอนเราเข้าห้องน้ำ",
      en: "The leftovers leave when you go to the toilet",
    },
    time: { th: "แค่แป๊บเดียว", en: "a moment" },
  },
];

export const PLAY = {
  title: { th: "ส่งอาหารคำต่อไป", en: "Send another bite" },
  intro: {
    th: "เลือกอาหาร แล้วเลื่อนแถบพาอาหารเดินทาง หรือกดให้มันเดินทางเอง",
    en: "Pick a food, then slide it along the journey, or let it travel on its own.",
  },
};

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าน้องข้าวไปเจออะไรมาบ้าง",
    en: "Can you remember what Khao saw on the way?",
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
      th: "การย่อยอาหารเริ่มขึ้นที่ไหน",
      en: "Where does digestion begin?",
    },
    choices: [
      { th: "ปาก", en: "The mouth" },
      { th: "กระเพาะอาหาร", en: "The stomach" },
      { th: "ลำไส้ใหญ่", en: "The large intestine" },
    ],
    answer: 0,
    why: {
      th: "ฟันบดอาหารให้ชิ้นเล็กลง และน้ำลายเริ่มย่อยแป้งตั้งแต่ในปาก",
      en: "Your teeth grind food small, and saliva starts digesting starch right there in your mouth.",
    },
  },
  {
    q: {
      th: "สารอาหารส่วนใหญ่ซึมเข้าเลือดที่ไหน",
      en: "Where do most nutrients pass into the blood?",
    },
    choices: [
      { th: "กระเพาะอาหาร", en: "The stomach" },
      { th: "ลำไส้เล็ก", en: "The small intestine" },
      { th: "หลอดอาหาร", en: "The food pipe" },
    ],
    answer: 1,
    why: {
      th: "ผนังลำไส้เล็กมีวิลลัสนับล้านปุ่มคอยดูดซึมสารอาหาร",
      en: "Millions of villi in the small intestine soak them up.",
    },
  },
  {
    q: {
      th: "ลำไส้ใหญ่ดูดอะไรกลับเข้าร่างกาย",
      en: "What does the large intestine take back into the body?",
    },
    choices: [
      { th: "น้ำ", en: "Water" },
      { th: "น้ำย่อย", en: "Digestive juice" },
      { th: "อากาศ", en: "Air" },
    ],
    answer: 0,
    why: {
      th: "ลำไส้ใหญ่ดูดน้ำกลับ กากอาหารจึงแข็งขึ้นก่อนออกจากร่างกาย",
      en: "It takes the water back, so the leftovers firm up before they leave your body.",
    },
  },
  {
    q: { th: "หัวใจมีหน้าที่อะไร", en: "What does the heart do?" },
    choices: [
      { th: "ย่อยอาหาร", en: "Digests food" },
      { th: "สูบฉีดเลือดไปทั่วร่างกาย", en: "Pumps blood around the body" },
      { th: "หายใจ", en: "Breathes air" },
    ],
    answer: 1,
    why: {
      th: "เลือดพาสารอาหารและออกซิเจนไปส่งทุกส่วนของร่างกาย",
      en: "The blood carries nutrients and oxygen to every part of you.",
    },
  },
  {
    q: {
      th: "อาหารหมู่ไหนช่วยให้ร่างกายเติบโตและซ่อมแซมส่วนที่สึกหรอ",
      en: "Which food group helps you grow and repairs your body?",
    },
    choices: [
      { th: "โปรตีน", en: "Protein" },
      { th: "ไขมัน", en: "Fats" },
      { th: "คาร์โบไฮเดรต", en: "Carbohydrates" },
    ],
    answer: 0,
    why: {
      th: "โปรตีนจากเนื้อสัตว์ ไข่ นม และถั่ว ใช้สร้างกล้ามเนื้อและส่วนต่างๆ ของร่างกาย",
      en: "Protein from meat, eggs, milk and beans builds your muscles and the rest of you.",
    },
  },
];

export const FINALE = {
  title: { th: "กินดี เคี้ยวช้าๆ", en: "Eat well, chew slowly" },
  body: {
    th: "ข้าวทุกคำเดินทางไกลเพื่อให้เรามีแรงเล่นและโตขึ้น กินให้ครบ 5\u00a0หมู่ เคี้ยวให้ละเอียด ดื่มน้ำสะอาด แล้วออกไปวิ่งเล่นกัน",
    en: "Every bite makes a long journey to give you the energy to play and grow. Eat from all five groups, chew well, drink clean water, then go out and play.",
  },
};
