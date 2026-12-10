import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  minerals: {
    src: "/rocks/photos/minerals.webp",
    width: 1200,
    height: 798,
    caption: {
      th: "หินแกรนิตขัดมัน เม็ดสีชมพู ขาว และดำ คือแร่คนละชนิดที่อยู่รวมกัน",
      en: "Polished granite: the pink, white and black grains are different minerals mixed together.",
    },
    by: "James St. John",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:%22Columbia_Pink_Granite%22_(porphyritic_granite,_Conway_Granite,_Jurassic;_east_of_Tinkerville,_New_Hampshire,_USA)_(14618798910).jpg",
  },
  lava: {
    src: "/rocks/photos/lava.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "ลาวาไหลบนเกาะฮาวาย ผิวด้านนอกเย็นตัวเป็นหินสีดำอย่างรวดเร็ว",
      en: "A lava flow in Hawaii. Its outside quickly cools into black rock.",
    },
    by: "Brocken Inaglory",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:P%C4%81hoehoe_Lava_flow.JPG",
  },
  granite: {
    src: "/rocks/photos/granite.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "ก้อนหินแกรนิตยักษ์ที่ฮัมปี ประเทศอินเดีย เกิดจากแมกมาที่เย็นตัวช้าๆ ใต้ดิน",
      en: "Giant granite boulders at Hampi, India, from magma that cooled slowly underground.",
    },
    by: "Vyacheslav Argenberg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Hampi,_India,_Rocky_landscape_of_Hampi,_Granite_rocks_of_Matanga_Hill.jpg",
  },
  layers: {
    src: "/rocks/photos/layers.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "ชั้นหินตะกอนที่หน้าผาริมทะเลบนเกาะอีบิซา ประเทศสเปน",
      en: "Layers of sedimentary rock in a sea cliff on Ibiza, Spain.",
    },
    by: "Gottfried Hoffmann",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Balearen,_Ibiza-Westk%C3%BCste,_Wanderung_Cala_Codola_geologische_Verwerfungen_-_panoramio.jpg",
  },
  fossil: {
    src: "/rocks/photos/fossil.webp",
    width: 900,
    height: 1200,
    caption: {
      th: "ซากดึกดำบรรพ์แอมโมไนต์ สัตว์ทะเลที่มีเปลือกขด อยู่ในพิพิธภัณฑ์ลอนดอน",
      en: "An ammonite fossil, a sea animal with a coiled shell, in a London museum.",
    },
    by: "Michael Rowe",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Ammonite_fossil_3.jpg",
  },
  squeeze: {
    src: "/rocks/photos/squeeze.webp",
    width: 1200,
    height: 789,
    caption: {
      th: "ทัชมาฮาลในอินเดียสร้างจากหินอ่อน หินแปรที่เกิดจากหินปูนถูกบีบและเผาให้ร้อน",
      en: "The Taj Mahal in India is built of marble, a rock made when limestone is squeezed and heated.",
    },
    by: "Yann; edited by King of Hearts",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Taj_Mahal,_Agra,_India_edit2.jpg",
  },
};
