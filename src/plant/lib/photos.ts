import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  drink: {
    src: "/plant/photos/drink.webp",
    width: 900,
    height: 1200,
    caption: {
      th: "รากงอกออกจากกิ่งที่ปักไว้ในน้ำ ปลายรากเป็นส่วนที่ยาวออกไปหาน้ำ",
      en: "Roots growing from a cutting in water. Their tips grow on, looking for water.",
    },
    by: "KATHERINE WAGNER-REISS",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Root_caps.jpg",
  },
  kitchen: {
    src: "/plant/photos/kitchen.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "ใบไม้สีเขียวรับแสงแดด เส้นใบคือท่อลำเลียงน้ำและอาหาร",
      en: "A green leaf in sunlight. Its veins are the pipes that carry water and food.",
    },
    by: "Joselodos",
    license: "CC0",
    licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source:
      "https://commons.wikimedia.org/wiki/File:Green_leaf_with_sunlight.jpg",
  },
  pollen: {
    src: "/plant/photos/pollen.webp",
    width: 1200,
    height: 1068,
    caption: {
      th: "ผึ้งตัวเปื้อนเรณูกำลังตอมดอกบวบ",
      en: "A bee covered in pollen, visiting a sponge gourd flower.",
    },
    by: "Leonardo Ré-Jorge",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Pollinating_bee_covered_with_pollen.jpg",
  },
  fruit: {
    src: "/plant/photos/fruit.webp",
    width: 1200,
    height: 798,
    caption: {
      th: "ดอกมะม่วงเป็นช่อ ดอกที่ได้รับเรณูจะค่อยๆ กลายเป็นผลมะม่วง",
      en: "Mango flowers in clusters. The ones that get pollen slowly become mangoes.",
    },
    by: "Challiyan",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:The_flowers_of_a_mango_tree,.jpg",
  },
  sprout: {
    src: "/plant/photos/sprout.webp",
    width: 1200,
    height: 979,
    caption: {
      th: "ถั่วเขียวงอกหลังเพาะไว้ 4 วัน",
      en: "Mung beans after four days of sprouting.",
    },
    by: "P1898",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Essential_Sprouting2026-06-18mung_beans_03.jpg",
  },
};
