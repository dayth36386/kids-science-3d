import type { Text } from "./i18n";
import type { KeyName, LabelId } from "./keys";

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
    id: "rock",
    title: { th: "หินทำมาจากอะไร", en: "What rocks are made of" },
    intro: {
      th: "หินอยู่ทุกที่ ใต้เท้าเรา ในภูเขา และบนชายหาด ลองหยิบหินขึ้นมาดูใกล้ๆ แล้วจะเห็นว่าหินแต่ละก้อนมีเรื่องเล่าของตัวเอง",
      en: "Rocks are everywhere: under our feet, in the mountains and on the beach. Pick one up and look closely, and you'll find every rock has a story to tell.",
    },
    steps: [
      {
        key: "minerals",
        title: { th: "หินเกิดจากแร่", en: "Rocks are made of minerals" },
        body: {
          th: "ส่องหินแกรนิตด้วยแว่นขยาย จะเห็นเม็ดเล็กๆ หลายสีอัดกันแน่น เม็ดใสคือแร่ควอตซ์ เม็ดสีชมพูคือแร่เฟลด์สปาร์ และจุดดำวาวคือแร่ไมกา หินทุกก้อนเกิดจากแร่มาอยู่รวมกันแบบนี้",
          en: "Look at granite through a magnifying glass and you'll see little grains of different colours packed tight. The clear ones are quartz, the pink ones are feldspar, and the shiny black specks are mica. Every rock is made of minerals packed together like this.",
        },
      },
      {
        key: "kinds",
        title: { th: "หินมีสามแบบ", en: "Three kinds of rock" },
        body: {
          th: "นักธรณีวิทยาแบ่งหินตามวิธีที่มันเกิด หินอัคนีเกิดจากหินหนืดร้อนที่เย็นตัวลง หินตะกอนเกิดจากเศษหิน ทราย และโคลนที่ทับถมกัน ส่วนหินแปรคือหินเดิมที่ถูกความร้อนและแรงบีบจนเปลี่ยนไป",
          en: "Geologists sort rocks by how they were made. Igneous rock forms when hot melted rock cools down. Sedimentary rock forms from bits of rock, sand and mud piled up in layers. Metamorphic rock is old rock that heat and squeezing have changed into something new.",
        },
      },
    ],
    fact: {
      th: "ทรายบนชายหาดส่วนใหญ่คือเม็ดแร่ควอตซ์เล็กๆ ที่หลุดออกมาจากหินอย่างหินแกรนิต",
      en: "Most beach sand is tiny grains of quartz that have broken out of rocks like granite.",
    },
  },
  {
    id: "fire",
    title: { th: "หินที่เกิดจากไฟ", en: "Rocks made by fire" },
    intro: {
      th: "ลึกลงไปใต้ดิน ร้อนจนหินละลายเป็นของเหลว เมื่อหินที่ละลายนี้เย็นลง ก็กลายเป็นหินอัคนี",
      en: "Deep underground, it's so hot that rock melts into a liquid. When that melted rock cools down, it turns into igneous rock.",
    },
    steps: [
      {
        key: "magma",
        title: { th: "หินหนืดใต้ภูเขาไฟ", en: "Magma under the volcano" },
        body: {
          th: "ใต้ภูเขาไฟมีแอ่งหินหนืดร้อนจัด เรียกว่าแมกมา แมกมาเบากว่าหินแข็งรอบๆ จึงค่อยๆ ดันขึ้นตามปล่อง เมื่อพุ่งออกมาบนพื้นโลก เราเรียกมันว่าลาวา",
          en: "Under a volcano there's a pool of very hot melted rock called magma. Magma is lighter than the solid rock around it, so it slowly pushes up the volcano's pipe. When it comes out onto the surface, we call it lava.",
        },
      },
      {
        key: "lava",
        title: { th: "ลาวาเย็นตัวเร็ว", en: "Lava cools quickly" },
        body: {
          th: "ลาวาที่ไหลออกมาโดนอากาศจึงเย็นตัวเร็ว ผลึกแร่ไม่ทันโต กลายเป็นหินบะซอลต์สีดำเนื้อละเอียด บางครั้งเย็นตัวแล้วหดจนแตกเป็นแท่งหกเหลี่ยมเรียงกันสวยงาม",
          en: "Lava that flows out meets the air, so it cools quickly. Its crystals have no time to grow, and it becomes basalt: a dark rock with tiny grains. Sometimes it shrinks as it cools and cracks into neat six-sided columns.",
        },
      },
      {
        key: "granite",
        title: { th: "เย็นตัวช้าๆ ใต้ดิน", en: "Cooling slowly underground" },
        body: {
          th: "แมกมาบางส่วนไม่ได้ออกมาข้างนอก มันค่อยๆ เย็นตัวอยู่ใต้ดินนานหลายพันปี ผลึกแร่จึงโตจนเห็นด้วยตา กลายเป็นหินแกรนิต นานไปดินและหินที่คลุมอยู่ผุพังหายไป หินแกรนิตก็โผล่ขึ้นมาเป็นภูเขา",
          en: "Some magma never gets out. It cools slowly underground for thousands of years, so its crystals grow big enough to see: granite. When the rock on top wears away, the granite ends up as mountains.",
        },
      },
    ],
    fact: {
      th: "ภูเก็ตและเกาะสมุยมีหินแกรนิตมาก ส่วนเขาพนมรุ้งที่บุรีรัมย์คือภูเขาไฟที่ดับแล้ว",
      en: "Phuket and Ko Samui are full of granite, and Phanom Rung in Buriram is an old volcano that went quiet long ago.",
    },
    note: {
      th: "ลาวาร้อนราว 1,000 องศาเซลเซียส อย่าเข้าใกล้ภูเขาไฟที่กำลังปะทุ",
      en: "Lava is about 1,000 °C. Never go near a volcano that's erupting.",
    },
  },
  {
    id: "wear",
    title: { th: "หินผุพังและถูกพาไป", en: "Rocks wear away" },
    intro: {
      th: "หินดูแข็งแรงตลอดไป แต่แดด ฝน น้ำ และต้นไม้ค่อยๆ ทำให้หินแตกเป็นชิ้นเล็กลงทีละน้อย แล้วน้ำก็พาเศษหินเหล่านั้นไปที่อื่น",
      en: "Rocks look like they'll last for ever, but sun, rain, water and plants slowly break them into smaller and smaller pieces, and then water carries the pieces away.",
    },
    steps: [
      {
        key: "weather",
        title: { th: "หินผุพัง", en: "Rocks break up" },
        body: {
          th: "กลางวันแดดทำให้หินร้อนและขยายตัว กลางคืนหินเย็นและหดตัว ทำแบบนี้ทุกวันจนหินร้าว น้ำฝนซึมเข้าไปในรอยร้าว และรากต้นไม้ก็ชอนไชเข้าไปดันจนหินแตกออก",
          en: "By day the Sun heats a rock and it swells a little; at night it cools and shrinks. Day after day, it starts to crack. Rainwater seeps into the cracks, and tree roots squeeze in and push until the rock splits apart.",
        },
      },
      {
        key: "river",
        title: { th: "แม่น้ำพาหินไป", en: "Rivers carry rocks away" },
        body: {
          th: "เศษหินที่แตกออกถูกน้ำฝนพาลงไปในลำธารและแม่น้ำ ระหว่างทางหินกลิ้งและกระแทกกันไปเรื่อยๆ เหลี่ยมคมก็ถูกขัดจนกลมมน และเล็กลงเรื่อยๆ จนกลายเป็นกรวด ทราย และโคลน",
          en: "Rain washes the broken bits down into streams and rivers. On the way they roll and knock against each other, so their sharp edges get worn round and they get smaller and smaller: pebbles, then sand, then mud.",
        },
      },
      {
        key: "delta",
        title: { th: "ตกตะกอนที่ปากแม่น้ำ", en: "Dropped where the river slows" },
        body: {
          th: "เมื่อแม่น้ำไหลลงทะเลสาบหรือทะเล น้ำไหลช้าลงจนพาเศษหินต่อไปไม่ไหว กรวดและทรายจึงจมลงก่อน ส่วนโคลนเม็ดเล็กลอยไปไกลกว่าแล้วค่อยๆ จมลง",
          en: "When a river flows into a lake or the sea, the water slows down and can't carry its load any more. Pebbles and sand sink first, while the fine mud drifts further out before it slowly settles on the bottom.",
        },
      },
    ],
    fact: {
      th: "น้องกรวดเองก็เคยเป็นส่วนหนึ่งของภูเขามาก่อน แม่น้ำใช้เวลานานมากกว่าจะขัดหินเหลี่ยมๆ ให้กลมมนอย่างนี้",
      en: "Pip was once part of a mountain too. It takes a river a very long time to wear a jagged rock into a round pebble.",
    },
  },
  {
    id: "layers",
    title: { th: "หินที่เกิดเป็นชั้น", en: "Rocks made in layers" },
    intro: {
      th: "ทรายและโคลนที่ตกตะกอนทับถมกันทีละชั้น นานนับล้านปีก็กลายเป็นหินตะกอน เหมือนหนังสือที่บันทึกเรื่องราวของโลกไว้ทีละหน้า",
      en: "Sand and mud settle layer upon layer. Over millions of years they turn into sedimentary rock, like a book that keeps the Earth's story one page at a time.",
    },
    steps: [
      {
        key: "layers",
        title: { th: "ทับถมแล้วอัดแน่น", en: "Piled up and pressed" },
        body: {
          th: "ชั้นใหม่ทับลงบนชั้นเก่าไปเรื่อยๆ น้ำหนักของชั้นข้างบนกดชั้นข้างล่างจนแน่น แร่ที่ละลายในน้ำก็เชื่อมเม็ดทรายเข้าด้วยกันเหมือนกาว ทรายจึงกลายเป็นหินทราย โคลนกลายเป็นหินดินดาน",
          en: "New layers keep landing on top of old ones. The weight of the layers above presses the ones below tight, and minerals in the water glue the grains together. Sand becomes sandstone, and mud becomes shale.",
        },
      },
      {
        key: "cliff",
        title: { th: "อ่านชั้นหินเหมือนอ่านหนังสือ", en: "Reading the layers" },
        body: {
          th: "เมื่อเวลาผ่านไปนานมาก ชั้นหินอาจถูกยกขึ้นมาเป็นหน้าผา เราจึงเห็นลายเป็นแถบๆ ชั้นล่างสุดเกิดก่อนจึงเก่าที่สุด ชั้นบนสุดใหม่ที่สุด",
          en: "After a very long time, the layers can be lifted up into a cliff, and we can see their stripes. The bottom layer was laid down first, so it's the oldest. The top layer is the youngest.",
        },
      },
    ],
    fact: {
      th: "ภูกระดึงและภูเขาหลายลูกในภาคอีสานเป็นหินทรายที่ทับถมเป็นชั้นตั้งแต่สมัยที่ไดโนเสาร์ยังเดินอยู่บนโลก",
      en: "Phu Kradueng and many other mountains in northeast Thailand are made of sandstone, laid down in layers back when dinosaurs walked the Earth.",
    },
  },
  {
    id: "fossil",
    title: { th: "ซากดึกดำบรรพ์", en: "Fossils" },
    intro: {
      th: "บางครั้งชั้นหินเก็บของล้ำค่าไว้ด้วย นั่นคือร่องรอยของสัตว์และพืชที่มีชีวิตอยู่เมื่อนานมาแล้ว เรียกว่าซากดึกดำบรรพ์",
      en: "Sometimes the layers keep a treasure inside: traces of animals and plants that lived long, long ago. We call them fossils.",
    },
    steps: [
      {
        key: "fossil",
        title: { th: "ฝังอยู่ในชั้นหิน", en: "Buried in the layers" },
        body: {
          th: "เมื่อสัตว์ตายแล้วถูกทรายหรือโคลนกลบอย่างรวดเร็ว ส่วนที่นิ่มจะเน่าไป แต่กระดูกและเปลือกแข็งยังอยู่ แร่ในน้ำค่อยๆ ซึมเข้าไปแทนที่ จนกระดูกกลายเป็นหิน อยู่ในชั้นหินนานนับล้านปี",
          en: "When an animal dies and sand or mud covers it quickly, its soft parts rot away, but bones and shells stay. Minerals in the water slowly take their place, until the bones turn to stone and wait in the layers for millions of years.",
        },
      },
      {
        key: "dig",
        title: { th: "ขุดหาไดโนเสาร์", en: "Digging for dinosaurs" },
        body: {
          th: "นักบรรพชีวินวิทยาค่อยๆ ขุดและใช้แปรงปัดเศษหินออกทีละนิด แล้ววาดตำแหน่งกระดูกทุกชิ้นไว้ก่อนยกขึ้น เพื่อให้รู้ว่าสัตว์ตัวนั้นหน้าตาและใช้ชีวิตอย่างไร",
          en: "Palaeontologists dig slowly and brush away the rock a little at a time. They draw where every bone lies before lifting it out, so they can work out what the animal looked like and how it lived.",
        },
      },
    ],
    fact: {
      th: "ที่ภูเวียง จังหวัดขอนแก่น พบกระดูกของภูเวียงโกซอรัส ไดโนเสาร์กินพืชคอยาวที่มีชีวิตอยู่เมื่อราว 130 ล้านปีก่อน",
      en: "At Phu Wiang in Khon Kaen, scientists found the bones of Phuwiangosaurus, a long-necked plant-eating dinosaur that lived about 130 million years ago.",
    },
  },
  {
    id: "change",
    title: { th: "หินเปลี่ยนแปลงได้", en: "Rocks change" },
    intro: {
      th: "หินไม่ได้อยู่เหมือนเดิมตลอดไป ใต้ดินลึกๆ หินถูกบีบและเผาจนกลายเป็นหินแบบใหม่ แล้วเรื่องราวทั้งหมดก็หมุนวนกลับมาเริ่มใหม่",
      en: "Rocks don't stay the same for ever. Deep underground they get squeezed and baked into new kinds of rock, and then the whole story goes round and starts again.",
    },
    steps: [
      {
        key: "squeeze",
        title: { th: "ถูกบีบและเผา", en: "Squeezed and baked" },
        body: {
          th: "เมื่อหินจมลงไปลึกมาก หรืออยู่ใกล้แมกมา ความร้อนและแรงบีบมหาศาลทำให้แร่ในหินเรียงตัวใหม่โดยไม่ละลาย ชั้นหินจึงคดโค้ง หินปูนกลายเป็นหินอ่อน หินดินดานกลายเป็นหินชนวน",
          en: "When rock sinks very deep, or sits near magma, huge heat and squeezing rearrange its minerals without melting them. The layers bend and fold. Limestone becomes marble, and shale becomes slate.",
        },
      },
      {
        key: "cycle",
        title: { th: "วัฏจักรหิน", en: "The rock cycle" },
        body: {
          th: "หินอัคนีผุพังกลายเป็นตะกอน ตะกอนทับถมเป็นหินตะกอน หินตะกอนถูกบีบเป็นหินแปร และหินแปรที่จมลึกจนละลายก็กลายเป็นแมกมาอีกครั้ง หินบนโลกจึงหมุนเวียนเปลี่ยนแบบไปเรื่อยๆ ไม่มีวันจบ",
          en: "Igneous rock wears into bits, the bits pile up into sedimentary rock, that rock gets squeezed into metamorphic rock, and rock that sinks deep enough melts back into magma. So rocks keep going round, changing for ever.",
        },
      },
    ],
    fact: {
      th: "หินอ่อนของจังหวัดสระบุรีเกิดจากหินปูนที่ถูกความร้อนและแรงบีบใต้ดินอยู่นานมาก",
      en: "The marble of Saraburi province was once limestone, baked and squeezed underground for a very long time.",
    },
    note: {
      th: "ภาพนี้ย่อให้เห็นง่าย ของจริงหินใช้เวลานับล้านปีกว่าจะเปลี่ยนจากแบบหนึ่งไปเป็นอีกแบบ",
      en: "The picture is simplified. In real life, rocks take millions of years to change from one kind into another.",
    },
  },
];

/* ------------------------------------------------------------------ the playground */

export const START_ROCKS = ["granite", "sandstone", "limestone"] as const;
export type StartRock = (typeof START_ROCKS)[number];
export const PROCESSES = ["erupt", "slow", "wear", "squeeze"] as const;
export type Process = (typeof PROCESSES)[number];
export type RockName =
  | "granite"
  | "basalt"
  | "sandstone"
  | "limestone"
  | "gneiss"
  | "quartzite"
  | "marble";
export type Family = "igneous" | "sedimentary" | "metamorphic";

export const ROCK: Record<
  RockName,
  { name: Text; family: Family; label: LabelId }
> = {
  granite: {
    name: { th: "หินแกรนิต", en: "granite" },
    family: "igneous",
    label: "rockGranite",
  },
  basalt: {
    name: { th: "หินบะซอลต์", en: "basalt" },
    family: "igneous",
    label: "rockBasalt",
  },
  sandstone: {
    name: { th: "หินทราย", en: "sandstone" },
    family: "sedimentary",
    label: "rockSandstone",
  },
  limestone: {
    name: { th: "หินปูน", en: "limestone" },
    family: "sedimentary",
    label: "rockLimestone",
  },
  gneiss: {
    name: { th: "หินไนส์", en: "gneiss" },
    family: "metamorphic",
    label: "rockGneiss",
  },
  quartzite: {
    name: { th: "หินควอตไซต์", en: "quartzite" },
    family: "metamorphic",
    label: "rockQuartzite",
  },
  marble: {
    name: { th: "หินอ่อน", en: "marble" },
    family: "metamorphic",
    label: "rockMarble",
  },
};

export const FAMILY: Record<Family, Text> = {
  igneous: { th: "หินอัคนี", en: "an igneous rock" },
  sedimentary: { th: "หินตะกอน", en: "a sedimentary rock" },
  metamorphic: { th: "หินแปร", en: "a metamorphic rock" },
};

export const PROCESS: Record<Process, Text> = {
  erupt: { th: "ละลาย แล้วพุ่งออกจากภูเขาไฟ", en: "Melt it and erupt it" },
  slow: {
    th: "ละลาย แล้วเย็นช้าๆ ใต้ดิน",
    en: "Melt it and cool it slowly underground",
  },
  wear: { th: "ผุพัง แล้วทับถมใหม่", en: "Wear it away and pile it up again" },
  squeeze: { th: "บีบและเผาใต้ดินลึก", en: "Squeeze and bake it deep down" },
};

const TURNS: Record<StartRock, Record<Process, RockName>> = {
  granite: {
    erupt: "basalt",
    slow: "granite",
    wear: "sandstone",
    squeeze: "gneiss",
  },
  sandstone: {
    erupt: "basalt",
    slow: "granite",
    wear: "sandstone",
    squeeze: "quartzite",
  },
  limestone: {
    erupt: "basalt",
    slow: "granite",
    wear: "limestone",
    squeeze: "marble",
  },
};

const WHY: Record<Process, Text> = {
  erupt: {
    th: "หินละลายเป็นแมกมา พุ่งออกมาเป็นลาวา แล้วเย็นตัวเร็วในอากาศ ผลึกจึงเล็กจนมองแทบไม่เห็น",
    en: "The rock melts into magma, bursts out as lava, and cools quickly in the air, so its crystals are almost too small to see.",
  },
  slow: {
    th: "หินละลายเป็นแมกมา แล้วเย็นตัวช้าๆ ใต้ดินนานหลายพันปี ผลึกแร่จึงโตจนเห็นเป็นเม็ดๆ",
    en: "The rock melts into magma, then cools slowly underground for thousands of years, so its crystals grow big enough to see.",
  },
  wear: {
    th: "หินผุพังเป็นเม็ดเล็กๆ น้ำพาไปตกตะกอนเป็นชั้น แล้วถูกกดทับจนเชื่อมกันเป็นหินใหม่",
    en: "The rock breaks into tiny bits that water carries off and drops in layers, which get pressed and glued into new rock.",
  },
  squeeze: {
    th: "หินไม่ละลาย แต่ความร้อนและแรงบีบทำให้แร่ข้างในเรียงตัวใหม่ จนเป็นหินแบบใหม่ที่แข็งกว่าเดิม",
    en: "The rock doesn't melt, but heat and squeezing rearrange the minerals inside, making a new, tougher kind of rock.",
  },
};

/** Extra words for the few picks with something more to say. */
function extraFor(rock: StartRock, process: Process): Text | null {
  if (process === "wear" && rock === "granite")
    return {
      th: "เม็ดควอตซ์จากหินแกรนิตกลายเป็นทรายที่ทับถมเป็นหินทราย",
      en: "The quartz grains from the granite become sand, which piles up into sandstone.",
    };
  if (process === "wear" && rock === "limestone")
    return {
      th: "หินปูนละลายในน้ำได้ แล้วเปลือกหอยและแร่ในทะเลก็ทับถมเป็นหินปูนใหม่",
      en: "Limestone dissolves in water, and shells and minerals in the sea pile up into new limestone.",
    };
  if (process === "squeeze" && rock === "limestone")
    return {
      th: "ประติมากรชอบหินอ่อน เพราะเนื้อเนียนและแกะสลักได้สวย",
      en: "Sculptors love marble because it's smooth and carves beautifully.",
    };
  return null;
}

export function result(rock: StartRock, process: Process) {
  const made = TURNS[rock][process];
  const r = ROCK[made];
  const same = made === rock;
  const verdict: Text = same
    ? { th: `ได้${r.name.th}อีกครั้ง`, en: `It's ${r.name.en} again` }
    : { th: `กลายเป็น${r.name.th}`, en: `It becomes ${r.name.en}` };
  return {
    made,
    family: r.family,
    verdict,
    kind: FAMILY[r.family],
    why: WHY[process],
    extra: extraFor(rock, process),
  };
}

export const PLAY = {
  title: { th: "โรงเปลี่ยนหิน", en: "The rock changer" },
  intro: {
    th: "เลือกหินหนึ่งก้อน แล้วเลือกว่าจะให้เกิดอะไรกับมัน ดูว่ามันจะกลายเป็นหินอะไร และเดินทางไปที่ไหนในวัฏจักรหิน",
    en: "Pick a rock, then pick what happens to it. See what kind of rock it turns into, and where it goes on its trip round the rock cycle.",
  },
};

/* ------------------------------------------------------------------ the quiz */

export const QUIZ_TITLE = {
  title: { th: "มาทายกัน", en: "Quiz time" },
  intro: {
    th: "จำได้ไหมว่าหินเกิดขึ้นอย่างไร",
    en: "How much do you remember about rocks?",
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
    q: { th: "หินเกิดจากอะไรมารวมกัน", en: "What are rocks made of?" },
    choices: [
      { th: "แร่", en: "Minerals" },
      { th: "ไม้", en: "Wood" },
      { th: "น้ำแข็ง", en: "Ice" },
    ],
    answer: 0,
    why: {
      th: "หินทุกก้อนเกิดจากแร่หลายชนิดอัดอยู่รวมกัน เช่น ควอตซ์ เฟลด์สปาร์ และไมกาในหินแกรนิต",
      en: "Every rock is made of minerals packed together, like the quartz, feldspar and mica in granite.",
    },
  },
  {
    q: {
      th: "ลาวาที่เย็นตัวเร็วบนพื้นโลกกลายเป็นหินอะไร",
      en: "What does lava turn into when it cools quickly on the surface?",
    },
    choices: [
      { th: "หินอ่อน", en: "Marble" },
      { th: "หินบะซอลต์", en: "Basalt" },
      { th: "หินทราย", en: "Sandstone" },
    ],
    answer: 1,
    why: {
      th: "ลาวาเย็นตัวเร็ว ผลึกไม่ทันโต จึงกลายเป็นหินบะซอลต์สีดำเนื้อละเอียด เป็นหินอัคนี",
      en: "Lava cools fast, so its crystals stay tiny: it becomes dark, fine-grained basalt, an igneous rock.",
    },
  },
  {
    q: {
      th: "ทำไมก้อนกรวดในแม่น้ำจึงกลมมน",
      en: "Why are pebbles in a river round?",
    },
    choices: [
      { th: "มีคนมาขัดไว้", en: "Someone polished them" },
      { th: "เกิดมากลมตั้งแต่แรก", en: "They were always round" },
      {
        th: "กลิ้งและกระแทกกันไปตามน้ำ",
        en: "They roll and knock together in the water",
      },
    ],
    answer: 2,
    why: {
      th: "น้ำพาหินกลิ้งไปกระทบกันเรื่อยๆ เหลี่ยมคมจึงถูกขัดออกจนกลมมน",
      en: "The water rolls them along, knocking them together, so their sharp edges wear away.",
    },
  },
  {
    q: {
      th: "ในหน้าผาที่มีชั้นหิน ชั้นไหนเก่าที่สุด",
      en: "In a cliff of rock layers, which layer is the oldest?",
    },
    choices: [
      { th: "ชั้นบนสุด", en: "The top one" },
      { th: "ชั้นล่างสุด", en: "The bottom one" },
      { th: "ชั้นตรงกลาง", en: "The middle one" },
    ],
    answer: 1,
    why: {
      th: "ชั้นล่างสุดตกตะกอนก่อน ชั้นใหม่ๆ ค่อยๆ ทับลงไปข้างบน ชั้นล่างจึงเก่าที่สุด",
      en: "The bottom layer settled first and newer ones piled on top, so the bottom is the oldest.",
    },
  },
  {
    q: {
      th: "ซากดึกดำบรรพ์มักพบในหินแบบไหน",
      en: "Which kind of rock are fossils usually found in?",
    },
    choices: [
      { th: "หินตะกอน", en: "Sedimentary rock" },
      { th: "หินบะซอลต์จากลาวา", en: "Basalt from lava" },
      { th: "หินแกรนิต", en: "Granite" },
    ],
    answer: 0,
    why: {
      th: "สัตว์และพืชถูกทรายและโคลนกลบแล้วกลายเป็นหินไปพร้อมกับชั้นตะกอน ส่วนหินที่เกิดจากหินหนืดร้อนจะเผาทุกอย่างจนหมด",
      en: "Plants and animals get buried in sand and mud and turn to stone along with the layers. Melted rock is far too hot for anything to survive in it.",
    },
  },
  {
    q: {
      th: "หินปูนที่ถูกบีบและเผาใต้ดินจะกลายเป็นอะไร",
      en: "What does limestone become when it's squeezed and baked underground?",
    },
    choices: [
      { th: "ทราย", en: "Sand" },
      { th: "ลาวา", en: "Lava" },
      { th: "หินอ่อน", en: "Marble" },
    ],
    answer: 2,
    why: {
      th: "ความร้อนและแรงบีบเปลี่ยนหินปูนเป็นหินอ่อน ซึ่งเป็นหินแปร",
      en: "Heat and squeezing turn limestone into marble, a metamorphic rock.",
    },
  },
];

export const FINALE = {
  title: { th: "ออกไปตามหาหิน", en: "Go rock hunting" },
  body: {
    th: "ลองเก็บหินจากสวน ลำธาร หรือชายหาดมาสักสองสามก้อน ล้างให้สะอาด แล้วส่องดูใกล้ๆ หินก้อนไหนมีเม็ดแร่ให้เห็น ก้อนไหนเป็นชั้นๆ ก้อนไหนกลมมนเพราะเคยกลิ้งมากับน้ำ แล้วเดาดูว่ามันเกิดมาแบบไหน",
    en: "Collect a few rocks from a garden, a stream or a beach. Wash them, then look closely: which ones show grains of minerals, which have layers, and which are round from rolling in water? Then guess how each one was made.",
  },
};
