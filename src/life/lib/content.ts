import type { Text } from "./i18n";
import type { KeyName } from "./keys";

export const ANIMALS = ["chicken", "butterfly", "frog"] as const;
export type Animal = (typeof ANIMALS)[number];

export const ANIMAL_NAME: Record<Animal, Text> = {
  chicken: { th: "ไก่", en: "Chicken" },
  butterfly: { th: "ผีเสื้อ", en: "Butterfly" },
  frog: { th: "กบ", en: "Frog" },
};

/** The four stages of each animal's life, in order. Stage 4 is stage 0 again. */
export const STAGES: Record<Animal, Text[]> = {
  chicken: [
    { th: "ไข่", en: "Egg" },
    { th: "ลูกไก่", en: "Chick" },
    { th: "ไก่รุ่น", en: "Young chicken" },
    { th: "ไก่โตเต็มวัย", en: "Grown-up chicken" },
  ],
  butterfly: [
    { th: "ไข่", en: "Egg" },
    { th: "หนอน", en: "Caterpillar" },
    { th: "ดักแด้", en: "Chrysalis" },
    { th: "ผีเสื้อ", en: "Butterfly" },
  ],
  frog: [
    { th: "ไข่", en: "Eggs" },
    { th: "ลูกอ๊อด", en: "Tadpole" },
    { th: "ลูกกบ", en: "Froglet" },
    { th: "กบโตเต็มวัย", en: "Grown-up frog" },
  ],
};

/**
 * Animals with a picture of the real thing at each stage, at /life/real/<animal>-<stage>.webp, so kids can match the
 * garden's models to what they'd see outside. The butterfly waits for pictures of the lime swallowtail.
 */
export const REAL: readonly Animal[] = ["chicken", "frog"];
export const realPicture = (animal: Animal, stage: number) =>
  REAL.includes(animal) ? `/life/real/${animal}-${stage}.webp` : null;

/** Which stage a step is about, for the little cycle wheel beside its text; "all" lights the whole ring. */
export type Wheel = { animal: Animal; stage: number | "all" };

export type Step = { key: KeyName; title: Text; body: Text; wheel?: Wheel };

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
    id: "garden",
    title: { th: "สวนหลังบ้าน", en: "The back garden" },
    intro: {
      th: "สวนเล็กๆ นี้มีเล้าไก่ ต้นมะนาว แปลงดอกไม้ และบ่อน้ำ",
      en: "This little garden has a chicken coop, a lime tree, a flower bed and a pond.",
    },
    steps: [
      {
        key: "garden",
        title: { th: "บ้านของสัตว์ 3 ชนิด", en: "Home to three animals" },
        body: {
          th: "ไก่อยู่ที่เล้า ผีเสื้อชอบต้นมะนาวกับดอกไม้ และกบอยู่ในบ่อน้ำ สัตว์ทุกตัวเกิด เติบโต แล้วมีลูกต่อไป เรียกว่าวัฏจักรชีวิต",
          en: "The chicken lives in the coop, the butterfly loves the lime tree and the flowers, and the frog lives in the pond. Every animal is born, grows up and has young of its own. That's a life cycle.",
        },
      },
    ],
    note: {
      th: "สัตว์ในภาพขยายให้ใหญ่กว่าตัวจริงเพื่อให้เห็นชัด",
      en: "The animals are drawn bigger than life so they're easy to see.",
    },
  },
  {
    id: "chicken",
    title: { th: "ไก่", en: "The chicken" },
    intro: {
      th: "ลูกไก่หน้าตาคล้ายพ่อแม่ตั้งแต่ออกจากไข่ แค่ตัวเล็กกว่า",
      en: "A chick already looks like its parents when it hatches, only smaller.",
    },
    steps: [
      {
        key: "cEgg",
        wheel: { animal: "chicken", stage: 0 },
        title: { th: "แม่ไก่กกไข่", en: "A hen keeps her eggs warm" },
        body: {
          th: "แม่ไก่วางไข่ในรัง แล้วนั่งทับไว้ให้อบอุ่นเกือบทั้งวัน ไข่ต้องได้รับความอุ่นจึงจะฟักเป็นตัวได้",
          en: "The hen lays her eggs in a nest and sits on them almost all day. Eggs need that warmth to hatch.",
        },
      },
      {
        key: "cInside",
        wheel: { animal: "chicken", stage: 0 },
        title: { th: "ในไข่มีตัวอ่อน", en: "A chick grows inside" },
        body: {
          th: "ตัวอ่อนเล็กๆ ในไข่กินอาหารจากไข่แดงและไข่ขาว แล้วค่อยๆ โตจนเต็มเปลือก ใช้เวลาประมาณ 21 วัน",
          en: "A tiny chick inside feeds on the yolk and the white, and slowly grows until it fills the shell. It takes about 21 days.",
        },
      },
      {
        key: "cHatch",
        wheel: { animal: "chicken", stage: 1 },
        title: { th: "ฟักออกจากไข่", en: "Hatching" },
        body: {
          th: "ลูกไก่ใช้ปุ่มแข็งที่ปลายจะงอยปากเจาะเปลือกจนแตก แล้วดันตัวออกมา",
          en: "The chick chips the shell with a hard tip on its beak until it cracks, then pushes its way out.",
        },
      },
      {
        key: "cChick",
        wheel: { animal: "chicken", stage: 1 },
        title: { th: "ลูกไก่", en: "A chick" },
        body: {
          th: "ลูกไก่มีขนอุยนุ่มๆ เดินและจิกกินอาหารได้เองตั้งแต่วันแรก",
          en: "A chick has soft, fluffy down. It can walk and peck for food on its very first day.",
        },
      },
      {
        key: "cGrown",
        wheel: { animal: "chicken", stage: 2 },
        title: { th: "โตเป็นไก่รุ่น", en: "Growing up" },
        body: {
          th: "ขนอุยถูกแทนที่ด้วยขนจริง หงอนและเหนียงงอกขึ้น ตัวใหญ่ขึ้นเรื่อยๆ แต่รูปร่างยังเหมือนเดิม",
          en: "Real feathers replace the down, a comb and wattles grow, and it gets bigger and bigger. Its shape stays the same.",
        },
      },
      {
        key: "cLoop",
        wheel: { animal: "chicken", stage: "all" },
        title: { th: "ครบวง", en: "Round again" },
        body: {
          th: "เมื่อโตเต็มวัย แม่ไก่ก็วางไข่ของตัวเอง วัฏจักรชีวิตจึงเริ่มใหม่อีกรอบ",
          en: "Once she's grown up, a hen lays eggs of her own, and the cycle starts all over again.",
        },
      },
    ],
    fact: {
      th: "ไข่ไก่ที่ขายในร้านส่วนใหญ่ฟักเป็นตัวไม่ได้ เพราะแม่ไก่ไม่ได้ผสมพันธุ์กับพ่อไก่",
      en: "Most eggs from the shop can't hatch, because the hens that laid them never mated with a rooster.",
    },
  },
  {
    id: "butterfly",
    title: { th: "ผีเสื้อ", en: "The butterfly" },
    intro: {
      th: "ผีเสื้อหางติ่งเปลี่ยนร่าง 4 ขั้น แต่ละขั้นหน้าตาไม่เหมือนกันเลย",
      en: "A swallowtail butterfly goes through four stages, and each one looks nothing like the last.",
    },
    steps: [
      {
        key: "bEgg",
        wheel: { animal: "butterfly", stage: 0 },
        title: { th: "ไข่บนใบมะนาว", en: "An egg on a lime leaf" },
        body: {
          th: "แม่ผีเสื้อวางไข่ทีละฟองบนใบมะนาว เพราะใบมะนาวเป็นอาหารที่ลูกของมันกินได้",
          en: "The mother butterfly lays her eggs one at a time on lime leaves, because that's the food her babies can eat.",
        },
      },
      {
        key: "bLarva",
        wheel: { animal: "butterfly", stage: 1 },
        title: { th: "หนอนกินเก่ง", en: "A hungry caterpillar" },
        body: {
          th: "หนอนฟักออกจากไข่แล้วกินใบไม้ทั้งวัน มันลอกคราบหลายครั้งเพื่อให้ตัวโตขึ้น",
          en: "The caterpillar hatches and eats leaves all day. It sheds its skin several times so it can grow bigger.",
        },
      },
      {
        key: "bPupa",
        wheel: { animal: "butterfly", stage: 2 },
        title: { th: "ดักแด้", en: "The chrysalis" },
        body: {
          th: "หนอนที่โตเต็มที่จะเกาะกิ่งไม้แล้วกลายเป็นดักแด้ ข้างในดักแด้ ร่างกายของมันกำลังเปลี่ยนใหม่ทั้งหมด",
          en: "When it's fully grown, the caterpillar holds on to a twig and turns into a chrysalis. Inside, its whole body is being rebuilt.",
        },
      },
      {
        key: "bAdult",
        wheel: { animal: "butterfly", stage: 3 },
        title: { th: "ผีเสื้อ", en: "The butterfly" },
        body: {
          th: "ผีเสื้อออกจากดักแด้ด้วยปีกที่ยังยับและเปียก พอปีกแห้งจึงบินไปดูดน้ำหวานจากดอกไม้ได้",
          en: "The butterfly climbs out with crumpled, damp wings. Once they dry, it flies off to sip nectar from the flowers.",
        },
      },
      {
        key: "bLoop",
        wheel: { animal: "butterfly", stage: "all" },
        title: { th: "ครบวง", en: "Round again" },
        body: {
          th: "ผีเสื้อตัวเมียบินกลับมาวางไข่บนใบมะนาว วัฏจักรชีวิตก็เริ่มใหม่",
          en: "A female flies back to lay her eggs on a lime leaf, and it all begins again.",
        },
      },
    ],
    fact: {
      th: "หนอนผีเสื้อหางติ่งตอนยังเล็กมีสีน้ำตาลสลับขาว ดูเหมือนขี้นก นกจึงไม่ค่อยสนใจกินมัน",
      en: "Young swallowtail caterpillars are brown and white, so they look like bird droppings and birds leave them alone.",
    },
  },
  {
    id: "frog",
    title: { th: "กบ", en: "The frog" },
    intro: {
      th: "กบเกิดในน้ำ แล้วค่อยๆ เปลี่ยนร่างจนขึ้นมาอยู่บนบกได้",
      en: "A frog starts life in the water, then slowly changes until it can live on land.",
    },
    steps: [
      {
        key: "fEgg",
        wheel: { animal: "frog", stage: 0 },
        title: { th: "ไข่ในวุ้น", en: "Eggs in jelly" },
        body: {
          th: "แม่กบวางไข่เป็นกลุ่มในน้ำ ไข่แต่ละฟองมีวุ้นใสหุ้มไว้ช่วยกันกระแทกและกันศัตรู",
          en: "A frog lays her eggs in a clump in the water. Clear jelly around each one cushions it and keeps it safe.",
        },
      },
      {
        key: "fTadpole",
        wheel: { animal: "frog", stage: 1 },
        title: { th: "ลูกอ๊อด", en: "A tadpole" },
        body: {
          th: "ลูกอ๊อดฟักออกมาพร้อมหางไว้ว่ายน้ำ หายใจด้วยเหงือกเหมือนปลา และกินตะไคร่น้ำ",
          en: "The tadpole hatches with a tail for swimming. It breathes with gills, like a fish, and nibbles on algae.",
        },
      },
      {
        key: "fLegs",
        wheel: { animal: "frog", stage: 2 },
        title: { th: "งอกขา หางหด", en: "Legs grow, the tail shrinks" },
        body: {
          th: "ขาหลังงอกออกมาก่อน ตามด้วยขาหน้า หางค่อยๆ หดสั้นลง และเริ่มมีปอดไว้หายใจ",
          en: "Back legs grow first, then front legs. The tail slowly shrinks, and lungs form for breathing air.",
        },
      },
      {
        key: "fAdult",
        wheel: { animal: "frog", stage: 3 },
        title: { th: "กบโตเต็มวัย", en: "A grown-up frog" },
        body: {
          th: "กบขึ้นมาอยู่บนบกได้ หายใจด้วยปอดและผิวหนัง และจับแมลงกินด้วยลิ้นยาวที่เหนียว",
          en: "Now the frog can live on land. It breathes with its lungs and its skin, and catches insects with its long, sticky tongue.",
        },
      },
      {
        key: "fLoop",
        wheel: { animal: "frog", stage: "all" },
        title: { th: "ครบวง", en: "Round again" },
        body: {
          th: "เมื่อถึงหน้าฝน กบตัวเมียลงน้ำไปวางไข่ วัฏจักรชีวิตก็เริ่มใหม่",
          en: "When the rainy season comes, the female goes back into the water to lay her eggs, and the cycle starts again.",
        },
      },
    ],
    fact: {
      th: "เสียงอ๊บๆ ที่ได้ยินหลังฝนตกคือกบตัวผู้ร้องเรียกหาคู่",
      en: "The croaking you hear after rain is male frogs calling for a mate.",
    },
  },
  {
    id: "compare",
    title: { th: "เหมือนหรือต่างกัน", en: "Alike or different?" },
    intro: {
      th: "ลองดูทั้ง 3 ตัววนไปพร้อมกัน",
      en: "Watch all three go round together.",
    },
    steps: [
      {
        key: "all",
        title: { th: "ทุกตัวเริ่มจากไข่", en: "They all start as eggs" },
        body: {
          th: "ไก่ ผีเสื้อ และกบ ล้วนเกิดจากไข่ โตขึ้น แล้วมีลูกต่อไป วัฏจักรจึงวนเป็นวงไม่รู้จบ",
          en: "The chicken, the butterfly and the frog all hatch from eggs, grow up and have young of their own, so the circle never ends.",
        },
      },
      {
        key: "change",
        title: { th: "เปลี่ยนร่างหรือไม่", en: "Changing shape, or not" },
        body: {
          th: "ลูกไก่หน้าตาคล้ายพ่อแม่ตั้งแต่เกิด แต่ผีเสื้อกับกบเปลี่ยนรูปร่างไปมาก เรียกว่าการเปลี่ยนแปลงรูปร่าง หรือเมทามอร์โฟซิส",
          en: "A chick looks like its parents from the start, but the butterfly and the frog change their shape completely. That's called metamorphosis.",
        },
      },
    ],
  },
];

/** The grow-it-yourself section */
export const PLAY = {
  title: { th: "ลองเลี้ยงดู", en: "Grow one yourself" },
  intro: {
    th: "เลือกสัตว์ แล้วเลื่อนเวลาให้มันโต ลองเลื่อนกลับไปกลับมาดูว่ามันเปลี่ยนไปอย่างไร",
    en: "Pick an animal and slide time forward to make it grow. Slide back and forth to see how it changes.",
  },
} satisfies Record<string, Text>;

export const ORDER = {
  title: { th: "เรียงให้ถูก", en: "Put them in order" },
  intro: {
    th: "แตะแต่ละขั้นตามลำดับ เริ่มจากไข่ วนไปจนครบวง",
    en: "Tap the stages in order, starting from the egg, all the way round.",
  },
} satisfies Record<string, Text>;

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าสัตว์ในสวนโตอย่างไร",
    en: "Do you remember how the garden animals grow?",
  },
} satisfies Record<string, Text>;

export type Question = {
  q: Text;
  choices: Text[];
  answer: number;
  why: Text;
};

export const QUIZ: Question[] = [
  {
    q: { th: "ลูกอ๊อดโตขึ้นเป็นสัตว์อะไร", en: "What does a tadpole grow into?" },
    choices: [
      { th: "ปลา", en: "A fish" },
      { th: "กบ", en: "A frog" },
      { th: "หนอน", en: "A caterpillar" },
    ],
    answer: 1,
    why: {
      th: "ลูกอ๊อดคือลูกของกบ มันงอกขาและหางหดจนกลายเป็นกบ",
      en: "A tadpole is a baby frog. It grows legs and loses its tail until it becomes a frog.",
    },
  },
  {
    q: {
      th: "ผีเสื้อขั้นไหนที่ร่างกายถูกสร้างใหม่อยู่ข้างใน",
      en: "At which stage is a butterfly's body rebuilt inside a case?",
    },
    choices: [
      { th: "หนอน", en: "Caterpillar" },
      { th: "ไข่", en: "Egg" },
      { th: "ดักแด้", en: "Chrysalis" },
    ],
    answer: 2,
    why: {
      th: "ในดักแด้ ร่างกายของหนอนถูกสร้างใหม่จนกลายเป็นผีเสื้อ",
      en: "Inside the chrysalis, the caterpillar's body is rebuilt into a butterfly.",
    },
  },
  {
    q: { th: "ทำไมแม่ไก่ต้องนั่งกกไข่", en: "Why does a hen sit on her eggs?" },
    choices: [
      { th: "ให้ไข่อบอุ่น", en: "To keep them warm" },
      { th: "ให้ไข่ใหญ่ขึ้น", en: "To make them bigger" },
      { th: "เพราะแม่ไก่ง่วงนอน", en: "Because she's sleepy" },
    ],
    answer: 0,
    why: {
      th: "ตัวอ่อนในไข่ต้องการความอบอุ่นจึงจะเติบโตและฟักเป็นตัวได้",
      en: "The chick growing inside needs warmth to develop and hatch.",
    },
  },
  {
    q: {
      th: "สัตว์ตัวไหนหน้าตาคล้ายพ่อแม่ตั้งแต่เกิด",
      en: "Which animal looks like its parents from the start?",
    },
    choices: [
      { th: "ผีเสื้อ", en: "The butterfly" },
      { th: "กบ", en: "The frog" },
      { th: "ไก่", en: "The chicken" },
    ],
    answer: 2,
    why: {
      th: "ลูกไก่รูปร่างคล้ายไก่โต แค่ตัวเล็กกว่าและมีขนอุย ส่วนผีเสื้อและกบต้องเปลี่ยนร่างก่อน",
      en: "A chick is shaped like a grown chicken, just smaller and fluffier. The butterfly and the frog have to change shape first.",
    },
  },
];

export const FINALE = {
  title: { th: "ช่วยดูแลบ้านของสัตว์", en: "Look after their homes" },
  body: {
    th: "ปลูกต้นไม้และดอกไม้ให้ผีเสื้อ รักษาบ่อน้ำให้สะอาดสำหรับกบ และถ้าเจอลูกอ๊อดหรือตัวหนอน ดูได้แต่อย่าจับไปไว้ที่อื่น",
    en: "Plant trees and flowers for butterflies, keep ponds clean for frogs, and if you find a tadpole or a caterpillar, watch it, but leave it where it lives.",
  },
} satisfies Record<string, Text>;
