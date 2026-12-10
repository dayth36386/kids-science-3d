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
  /** small print: safety, or a word for the teacher */
  note?: Text;
};

export const LESSONS: Section[] = [
  {
    id: "tiny",
    title: { th: "เล็กจนต้องส่องกล้อง", en: "Too small to see" },
    intro: {
      th: "สิ่งมีชีวิตทุกชนิดประกอบขึ้นจากหน่วยเล็กๆ ที่เรียกว่าเซลล์ เซลล์ส่วนใหญ่เล็กเกินกว่าจะมองเห็นด้วยตาเปล่า",
      en: "Every living thing is built from tiny units called cells. Most cells are far too small to see with your eyes alone.",
    },
    steps: [
      {
        key: "lens",
        title: { th: "กล้องจุลทรรศน์", en: "The microscope" },
        body: {
          th: "กล้องจุลทรรศน์ใช้เลนส์สองชุดช่วยขยายภาพ คือเลนส์ใกล้ตาที่เรามองลงไป และเลนส์ใกล้วัตถุที่อยู่เหนือสไลด์ กำลังขยายทั้งหมดได้จากการคูณกำลังขยายของเลนส์ทั้งสอง เช่น 10 คูณ 40 เท่ากับ 400 เท่า",
          en: "A microscope magnifies with two sets of lenses: the eyepiece you look into, and the objective lens just above the slide. Multiply their powers to get the total, so 10 times 40 makes 400 times bigger.",
        },
      },
      {
        key: "many",
        title: {
          th: "เซลล์เดียว หรือหลายเซลล์",
          en: "One cell, or many",
        },
        body: {
          th: "อะมีบาและพารามีเซียมในหยดน้ำบ่อมีร่างกายเป็นเซลล์เดียว แต่ทำทุกอย่างได้เอง ทั้งกินอาหาร เคลื่อนที่ และแบ่งตัว ส่วนพืช สัตว์ และตัวเรา มีเซลล์จำนวนมหาศาลทำงานร่วมกัน",
          en: "The amoeba and the paramecium in a drop of pond water are each a single cell, yet they eat, move and split in two by themselves. Plants, animals and you are made of huge numbers of cells working together.",
        },
      },
    ],
    fact: {
      th: "ร่างกายของเรามีเซลล์ประมาณ 30 ล้านล้านเซลล์ ถ้านับวินาทีละเซลล์ ต้องนับนานเกือบหนึ่งล้านปี",
      en: "Your body has about 30 trillion cells. Counting one a second would take you nearly a million years.",
    },
  },
  {
    id: "animal",
    title: { th: "เปิดดูเซลล์สัตว์", en: "Inside an animal cell" },
    intro: {
      th: "นี่คือแบบจำลองเซลล์สัตว์ที่ผ่าครึ่งให้เห็นข้างใน เซลล์จริงเล็กกว่านี้เป็นหมื่นเท่า",
      en: "This is a model of an animal cell, cut open so you can see inside. A real one is tens of thousands of times smaller.",
    },
    steps: [
      {
        key: "skin",
        title: {
          th: "เยื่อหุ้มเซลล์และไซโทพลาซึม",
          en: "Cell membrane and cytoplasm",
        },
        body: {
          th: "เยื่อหุ้มเซลล์เป็นเยื่อบางๆ ห่อหุ้มเซลล์ไว้ และคอยควบคุมว่าสารใดผ่านเข้าออกได้ ภายในเต็มไปด้วยของเหลวคล้ายวุ้นเรียกว่าไซโทพลาซึม ซึ่งมีส่วนประกอบเล็กๆ อีกหลายชนิดลอยอยู่",
          en: "The cell membrane is a thin skin round the cell that controls what goes in and out. Inside is a jelly-like liquid called cytoplasm, with many smaller parts floating in it.",
        },
      },
      {
        key: "nucleus",
        title: {
          th: "นิวเคลียส ศูนย์ควบคุม",
          en: "The nucleus, the control centre",
        },
        body: {
          th: "นิวเคลียสมักเป็นก้อนกลมใหญ่ที่สุดในเซลล์ ข้างในเก็บสารพันธุกรรมไว้ ทำหน้าที่ควบคุมการทำงานทั้งหมดของเซลล์ และส่งต่อลักษณะไปยังเซลล์ใหม่เมื่อเซลล์แบ่งตัว",
          en: "The nucleus is usually the biggest round part in the cell. It holds the cell's genetic material, controls everything the cell does, and passes its instructions on when the cell divides.",
        },
      },
    ],
    note: {
      th: "สำหรับครู: สีของแต่ละส่วนในแบบจำลองเป็นสีที่แต่งขึ้นเพื่อให้แยกได้ง่าย ในเซลล์จริงส่วนใหญ่ไม่มีสี ต้องย้อมสีจึงจะเห็นชัด ส่วนสีแดงและสีชมพูรอบนิวเคลียสคือเอนโดพลาสมิกเรติคูลัมและกอลจิบอดี ซึ่งจะได้เรียนในชั้นที่สูงขึ้น",
      en: "For teachers: the colours in the model are made up so each part is easy to tell apart. Real cell parts are mostly colourless and need staining to show up. The red and pink parts round the nucleus are the endoplasmic reticulum and Golgi body, which students meet in later grades.",
    },
  },
  {
    id: "jobs",
    title: { th: "ส่วนไหนทำงานอะไร", en: "Who does what" },
    intro: {
      th: "ส่วนประกอบเล็กๆ ในไซโทพลาซึมแต่ละชนิดมีงานของตัวเอง เหมือนแผนกต่างๆ ในโรงงาน",
      en: "Each small part in the cytoplasm has its own job, like the departments of a factory.",
    },
    steps: [
      {
        key: "mito",
        title: {
          th: "ไมโทคอนเดรีย โรงไฟฟ้า",
          en: "Mitochondria, the power stations",
        },
        body: {
          th: "ไมโทคอนเดรียเป็นก้อนรูปรีที่มีรอยพับอยู่ข้างใน เป็นที่ที่เซลล์ใช้ออกซิเจนสลายอาหาร เพื่อปล่อยพลังงานออกมาให้เซลล์ใช้ เซลล์ที่ทำงานหนักอย่างเซลล์กล้ามเนื้อจึงมีไมโทคอนเดรียมาก",
          en: "Mitochondria are oval parts with folds inside, where the cell uses oxygen to break down food for energy. Busy cells like muscle cells have lots of them.",
        },
      },
      {
        key: "vacuole",
        title: { th: "แวคิวโอล ถุงเก็บของ", en: "The vacuole, a storage bag" },
        body: {
          th: "แวคิวโอลเป็นถุงที่เก็บน้ำและสารต่างๆ พบได้ทั้งในเซลล์พืชและเซลล์สัตว์ เซลล์สัตว์มีแวคิวโอลขนาดเล็ก ส่วนเซลล์พืชมักมีแวคิวโอลใหญ่เพียงอันเดียวกินพื้นที่เกือบทั้งเซลล์ ช่วยให้เซลล์เต่งและพืชตั้งตรงได้",
          en: "A vacuole is a bag that stores water and other substances. Animal cells have small ones; a plant cell usually has one big vacuole filling most of the cell, keeping it firm so the plant stands up straight.",
        },
      },
    ],
    fact: {
      th: "เมื่อรดน้ำไม่พอ แวคิวโอลในเซลล์พืชจะเสียน้ำจนเหี่ยว ต้นไม้จึงห่อเหี่ยวลง พอได้น้ำก็กลับมาตั้งตรงอีกครั้ง",
      en: "Without water, a plant's vacuoles shrink and it wilts. Water it, and it stands tall again.",
    },
  },
  {
    id: "plant",
    title: { th: "เซลล์พืชมีอะไรเพิ่ม", en: "What plant cells add" },
    intro: {
      th: "เซลล์พืชมีส่วนเหมือนเซลล์สัตว์เกือบทุกอย่าง แต่มีอีกสองอย่างที่เซลล์สัตว์ไม่มี",
      en: "A plant cell has nearly all the parts of an animal cell, plus two that animal cells don't have.",
    },
    steps: [
      {
        key: "wall",
        title: { th: "ผนังเซลล์", en: "The cell wall" },
        body: {
          th: "ผนังเซลล์เป็นผนังแข็งอยู่นอกเยื่อหุ้มเซลล์อีกชั้นหนึ่ง ช่วยค้ำจุนและให้ความแข็งแรง เซลล์พืชจึงมักมีรูปร่างเป็นเหลี่ยมเรียงกันเป็นระเบียบ ส่วนเซลล์สัตว์ไม่มีผนังเซลล์ จึงมีรูปร่างค่อนข้างกลมหรือไม่แน่นอน",
          en: "The cell wall is a stiff layer outside the cell membrane that supports the cell and keeps it strong. That's why plant cells often look like neat boxes in rows, while animal cells, with no wall, are roundish or irregular.",
        },
      },
      {
        key: "chloro",
        title: {
          th: "คลอโรพลาสต์ ครัวสีเขียว",
          en: "Chloroplasts, the green kitchens",
        },
        body: {
          th: "คลอโรพลาสต์มีคลอโรฟิลล์สีเขียวอยู่ข้างใน ใช้พลังงานแสงสร้างอาหารจากน้ำและแก๊สคาร์บอนไดออกไซด์ เรียกว่าการสังเคราะห์ด้วยแสง ใบไม้จึงมีสีเขียว ส่วนเซลล์สัตว์ไม่มีคลอโรพลาสต์ สัตว์จึงต้องกินอาหาร",
          en: "Chloroplasts hold green chlorophyll and use the energy in light to make food from water and carbon dioxide. That's photosynthesis, and it's why leaves are green. Animal cells have none, so animals have to eat.",
        },
      },
    ],
    note: {
      th: "สำหรับครู: เซลล์พืชบางชนิด เช่น เซลล์ผิวหัวหอมและเซลล์ราก ไม่มีคลอโรพลาสต์ เพราะไม่ได้รับแสง",
      en: "For teachers: some plant cells, like onion skin and root cells, have no chloroplasts, because they get no light.",
    },
  },
  {
    id: "team",
    title: { th: "เซลล์ทำงานเป็นทีม", en: "Cells work as a team" },
    intro: {
      th: "ในสิ่งมีชีวิตหลายเซลล์ เซลล์มีรูปร่างต่างกันตามหน้าที่ และรวมกลุ่มกันเป็นระดับที่ใหญ่ขึ้นเรื่อยๆ",
      en: "In living things with many cells, each kind of cell has a shape that suits its job, and cells group into bigger and bigger levels.",
    },
    steps: [
      {
        key: "shapes",
        title: { th: "รูปร่างตามหน้าที่", en: "Shaped for the job" },
        body: {
          th: "เซลล์เม็ดเลือดแดงแบนเว้าตรงกลาง ลอดผ่านหลอดเลือดเล็กๆ และรับออกซิเจนได้ดี เซลล์ประสาทมีแขนงยาวส่งสัญญาณไปได้ไกล ส่วนเซลล์กล้ามเนื้อยาวเรียว หดตัวได้เพื่อให้ร่างกายเคลื่อนไหว",
          en: "A red blood cell is a flat disc dipped in the middle, so it slips through tiny blood vessels and takes up oxygen well. A nerve cell has long branches to carry signals far, and a muscle cell is long and thin so it can contract and move you.",
        },
      },
      {
        key: "levels",
        title: { th: "จากเซลล์สู่สิ่งมีชีวิต", en: "From cell to living thing" },
        body: {
          th: "เซลล์ชนิดเดียวกันหลายเซลล์รวมกันเป็นเนื้อเยื่อ เนื้อเยื่อหลายชนิดรวมกันเป็นอวัยวะ เช่น ใบ อวัยวะหลายอย่างทำงานร่วมกันเป็นระบบอวัยวะ และทุกระบบรวมกันเป็นสิ่งมีชีวิตหนึ่งตัว",
          en: "Many cells of one kind make a tissue. Several tissues make an organ, such as a leaf. Organs working together make an organ system, and all the systems together make one living thing.",
        },
      },
    ],
  },
];

/* ------------------------------------------------------------------ the playground */

export const PARTS = [
  "membrane",
  "cytoplasm",
  "nucleus",
  "mito",
  "vacuole",
  "wall",
  "chloro",
] as const;
export type CellPart = (typeof PARTS)[number];

/** The parts of a cell for the playground, and whether animal cells have each one too. */
export const PART: Record<
  CellPart,
  { name: Text; animal: boolean; why: Text }
> = {
  membrane: {
    name: { th: "เยื่อหุ้มเซลล์", en: "Cell membrane" },
    animal: true,
    why: {
      th: "ทุกเซลล์มีเยื่อหุ้มเซลล์ คอยควบคุมสารที่ผ่านเข้าออก",
      en: "Every cell has a membrane controlling what goes in and out.",
    },
  },
  cytoplasm: {
    name: { th: "ไซโทพลาซึม", en: "Cytoplasm" },
    animal: true,
    why: {
      th: "ทุกเซลล์มีไซโทพลาซึม ของเหลวที่ส่วนประกอบอื่นลอยอยู่",
      en: "Every cell is filled with cytoplasm, the jelly the other parts float in.",
    },
  },
  nucleus: {
    name: { th: "นิวเคลียส", en: "Nucleus" },
    animal: true,
    why: {
      th: "ทั้งเซลล์พืชและเซลล์สัตว์มีนิวเคลียสควบคุมการทำงานของเซลล์",
      en: "Plant and animal cells both have a nucleus in control.",
    },
  },
  mito: {
    name: { th: "ไมโทคอนเดรีย", en: "Mitochondria" },
    animal: true,
    why: {
      th: "พืชก็ต้องใช้พลังงาน จึงมีไมโทคอนเดรียเหมือนเซลล์สัตว์",
      en: "Plants need energy too, so their cells have mitochondria as well.",
    },
  },
  vacuole: {
    name: { th: "แวคิวโอล", en: "Vacuole" },
    animal: true,
    why: {
      th: "มีทั้งสองเซลล์ แต่เซลล์พืชมีแวคิวโอลใหญ่ ส่วนเซลล์สัตว์มีขนาดเล็ก",
      en: "Both have them, but a plant cell's is big and an animal cell's are small.",
    },
  },
  wall: {
    name: { th: "ผนังเซลล์", en: "Cell wall" },
    animal: false,
    why: {
      th: "มีเฉพาะเซลล์พืช ผนังแข็งช่วยค้ำจุนเซลล์",
      en: "Plant cells only: a stiff wall that holds the cell's shape.",
    },
  },
  chloro: {
    name: { th: "คลอโรพลาสต์", en: "Chloroplast" },
    animal: false,
    why: {
      th: "มีเฉพาะเซลล์พืช ใช้แสงสร้างอาหาร",
      en: "Plant cells only: it uses light to make food.",
    },
  },
};

export const PLAY = {
  title: { th: "พืช สัตว์ หรือทั้งสอง", en: "Plant, animal, or both?" },
  intro: {
    th: "เลือกส่วนประกอบหนึ่งอย่าง ให้ทั้งห้องช่วยกันทายว่าพบในเซลล์พืช เซลล์สัตว์ หรือทั้งสองเซลล์ แล้วกดปุ่มเพื่อดูคำตอบบนเซลล์ทั้งสอง",
    en: "Pick one cell part and get the class to guess: is it in plant cells, animal cells, or both? Then press the button to see it on the two cells.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าในเซลล์มีอะไรบ้าง",
    en: "Can you remember what's inside a cell?",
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
      th: "ใช้เลนส์ใกล้ตา 10 เท่า และเลนส์ใกล้วัตถุ 40 เท่า ภาพจะขยายกี่เท่า",
      en: "With a 10× eyepiece and a 40× objective, how many times bigger is the image?",
    },
    choices: [
      { th: "50 เท่า", en: "50 times" },
      { th: "400 เท่า", en: "400 times" },
      { th: "4 เท่า", en: "4 times" },
    ],
    answer: 1,
    why: {
      th: "กำลังขยายทั้งหมดได้จากการคูณ 10 × 40 = 400 เท่า",
      en: "Multiply the two: 10 × 40 = 400 times.",
    },
  },
  {
    q: {
      th: "ส่วนใดควบคุมการทำงานทั้งหมดของเซลล์",
      en: "Which part controls everything the cell does?",
    },
    choices: [
      { th: "แวคิวโอล", en: "The vacuole" },
      { th: "ไซโทพลาซึม", en: "The cytoplasm" },
      { th: "นิวเคลียส", en: "The nucleus" },
    ],
    answer: 2,
    why: {
      th: "นิวเคลียสเก็บสารพันธุกรรมและควบคุมการทำงานของเซลล์",
      en: "The nucleus holds the genetic material and runs the cell.",
    },
  },
  {
    q: {
      th: "ส่วนใดพบในเซลล์พืช แต่ไม่พบในเซลล์สัตว์",
      en: "Which part is in plant cells but not animal cells?",
    },
    choices: [
      { th: "ผนังเซลล์", en: "Cell wall" },
      { th: "เยื่อหุ้มเซลล์", en: "Cell membrane" },
      { th: "ไมโทคอนเดรีย", en: "Mitochondria" },
    ],
    answer: 0,
    why: {
      th: "ผนังเซลล์และคลอโรพลาสต์มีเฉพาะในเซลล์พืช",
      en: "The cell wall and chloroplasts are found only in plant cells.",
    },
  },
  {
    q: {
      th: "เซลล์กล้ามเนื้อทำงานหนัก จึงมีส่วนใดมากเป็นพิเศษ",
      en: "Muscle cells work hard, so which part do they have lots of?",
    },
    choices: [
      { th: "คลอโรพลาสต์", en: "Chloroplasts" },
      { th: "ไมโทคอนเดรีย", en: "Mitochondria" },
      { th: "ผนังเซลล์", en: "Cell walls" },
    ],
    answer: 1,
    why: {
      th: "ไมโทคอนเดรียปล่อยพลังงานจากอาหาร เซลล์ที่ใช้พลังงานมากจึงมีไมโทคอนเดรียมาก",
      en: "Mitochondria release energy from food, so busy cells have many of them.",
    },
  },
  {
    q: {
      th: "เรียงจากเล็กไปใหญ่ได้ถูกต้องข้อใด",
      en: "Which list goes from smallest to biggest?",
    },
    choices: [
      { th: "เนื้อเยื่อ → เซลล์ → อวัยวะ", en: "Tissue → cell → organ" },
      { th: "เซลล์ → อวัยวะ → เนื้อเยื่อ", en: "Cell → organ → tissue" },
      { th: "เซลล์ → เนื้อเยื่อ → อวัยวะ", en: "Cell → tissue → organ" },
    ],
    answer: 2,
    why: {
      th: "เซลล์รวมกันเป็นเนื้อเยื่อ และเนื้อเยื่อรวมกันเป็นอวัยวะ",
      en: "Cells make up tissues, and tissues make up organs.",
    },
  },
];

export const FINALE = {
  title: {
    th: "ส่องเซลล์จริงในห้องเรียน",
    en: "Look at real cells in class",
  },
  body: {
    th: "ลอกเยื่อบางๆ ด้านในกลีบหัวหอม วางบนสไลด์ หยดสารละลายไอโอดีน แล้วปิดด้วยกระจกปิดสไลด์ จากนั้นใช้ไม้จิ้มฟันสะอาดขูดกระพุ้งแก้มตัวเองเบาๆ ป้ายบนอีกสไลด์แล้วย้อมด้วยเมทิลีนบลู ส่องทั้งสองสไลด์ แล้ววาดรูปเปรียบเทียบว่าเซลล์ทั้งสองต่างกันอย่างไร",
    en: "Peel the thin skin from inside an onion layer, lay it on a slide, add a drop of iodine and a cover slip. Then gently scrape the inside of your cheek with a clean toothpick, smear it on another slide and stain it with methylene blue. Look at both, and draw how the two kinds of cell differ.",
  },
};
