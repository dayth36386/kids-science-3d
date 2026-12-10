import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${file}`;

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  lens: {
    src: "/cell/photos/lens.webp",
    width: 800,
    height: 1200,
    caption: {
      th: "กล้องจุลทรรศน์แบบสองตาของจริง สร้างเมื่อปี ค.ศ. 1914 มีเลนส์ใกล้ตาสองอันอยู่ด้านบน และเลนส์ใกล้วัตถุหลายอันบนแป้นหมุน",
      en: "A real binocular microscope from 1914, with two eyepieces on top and several objective lenses on a turret.",
    },
    by: "Chad Anderson, SFO Museum",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source: commons(
      "Binocular_compound_microscope,_Carl_Zeiss_Jena,_1914_(6779276516).jpg",
    ),
  },
  many: {
    src: "/cell/photos/many.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "อะมีบาตัวจริงใต้กล้องจุลทรรศน์ ยื่นส่วนของเซลล์ออกไปเป็นแขนงเพื่อเคลื่อนที่และจับอาหาร",
      en: "A real amoeba under the microscope, pushing out parts of itself to move and catch food.",
    },
    by: "SmallRex",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Amoeba_proteus_another_form.jpg"),
  },
  skin: {
    src: "/cell/photos/skin.webp",
    width: 1160,
    height: 1200,
    caption: {
      th: "เซลล์เยื่อบุกระพุ้งแก้มของคน ย้อมด้วยเมทิลีนบลู กำลังขยาย 400 เท่า จุดสีเข้มในแต่ละเซลล์คือนิวเคลียส",
      en: "Cells from inside a person's cheek, stained with methylene blue at 400×. The dark dot in each is its nucleus.",
    },
    by: "Fritzmann2002",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Human_Cheek_Cells_(Methylene_Blue_Stain).jpg"),
  },
  nucleus: {
    src: "/cell/photos/nucleus.webp",
    width: 1024,
    height: 1024,
    caption: {
      th: "เซลล์ของคนที่ย้อมด้วยสารเรืองแสง นิวเคลียสคือก้อนสีน้ำเงินตรงกลาง",
      en: "A human cell stained with glowing dyes. The nucleus is the blue shape in the middle.",
    },
    by: "8x57is",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Multicolor_fluorescence_image_of_a_living_HeLa_cell.jpg"),
  },
  mito: {
    src: "/cell/photos/mito.webp",
    width: 1024,
    height: 1024,
    caption: {
      th: "ไมโทคอนเดรีย (สีแดง) ในเซลล์ของหนูสองเซลล์ อยู่รอบนิวเคลียส (สีน้ำเงิน)",
      en: "Mitochondria (red) in two mouse cells, round the nucleus (blue).",
    },
    by: "Institute of Molecular Medicine I, University of Düsseldorf",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source: commons("MEF_cell_mitochondria.jpg"),
  },
  vacuole: {
    src: "/cell/photos/vacuole.webp",
    width: 1200,
    height: 1106,
    caption: {
      th: "เซลล์ผิวใบของต้นว่านกาบหอยที่เสียน้ำ แวคิวโอลสีชมพูหดเล็กลง แยกออกจากผนังเซลล์",
      en: "Leaf skin cells of a Rhoeo plant that have lost water. The pink vacuoles have shrunk away from the cell walls.",
    },
    by: "Mnolf",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: commons("Rhoeo_Discolor_-_Plasmolysis.jpg"),
  },
  wall: {
    src: "/cell/photos/wall.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "เซลล์เยื่อหอมใต้กล้องจุลทรรศน์ เห็นผนังเซลล์เป็นเส้นแบ่งเซลล์เป็นช่องๆ เรียงกันเป็นระเบียบ",
      en: "Onion skin cells under a microscope. The cell walls mark out neat box-shaped cells in rows.",
    },
    by: "loganrickert",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source: commons("Onion_Epidermis_Cells_W.M._40x_-_183.jpg"),
  },
  chloro: {
    src: "/cell/photos/chloro.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "เซลล์ใบสาหร่ายหางกระรอกที่มองผ่านเลนส์ใกล้ตา เม็ดสีเขียวเล็กๆ ในเซลล์คือคลอโรพลาสต์",
      en: "Leaf cells of a pond weed, seen through the eyepiece. The little green grains are chloroplasts.",
    },
    by: "Cimice50",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Cloroplasti_Elodea.jpg"),
  },
  shapes: {
    src: "/cell/photos/shapes.webp",
    width: 1200,
    height: 1000,
    caption: {
      th: "เซลล์เม็ดเลือดแดงถ่ายด้วยกล้องจุลทรรศน์อิเล็กตรอน เห็นรูปร่างแบนเว้าตรงกลางชัดเจน",
      en: "Red blood cells photographed with an electron microscope, showing their flat, dimpled shape.",
    },
    by: "Scootdive",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: commons("Red_blood_cells_(2).jpg"),
  },
  levels: {
    src: "/cell/photos/levels.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "ภาคตัดขวางของใบไม้ใต้กล้องจุลทรรศน์ ใบเป็นอวัยวะที่ประกอบด้วยเนื้อเยื่อหลายชั้น แต่ละชั้นมีเซลล์เรียงกันมากมาย",
      en: "A slice across a leaf under the microscope. A leaf is an organ made of layers of tissue, each packed with cells.",
    },
    by: "Iceclanl",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: commons("Mesophytic_Leaf_Cross_Section_Microscope_Image.jpg"),
  },
};
