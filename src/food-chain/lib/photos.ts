import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  herb: {
    src: "/food-chain/photos/herb.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "ควายกินหญ้า เป็นสัตว์กินพืช",
      en: "A water buffalo grazing: a plant eater.",
    },
    by: "Zeynel Cebeci",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Bubalus_bubalis_-_Water_buffalo_01.jpg",
  },
  meat: {
    src: "/food-chain/photos/meat.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "งูเขียวกำลังกินกบ เป็นสัตว์กินเนื้อ",
      en: "A green snake eating a frog: a meat eater.",
    },
    by: "Brian Gratwicke",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Leptophis_ahaetulla_Snake_Eating_a_Frog_(Craugastor_gollmeri).jpg",
  },
  both: {
    src: "/food-chain/photos/both.webp",
    width: 1200,
    height: 675,
    caption: {
      th: "อีกากินซากปลา อีกากินได้ทั้งพืชและสัตว์",
      en: "A house crow eating a dead fish. Crows eat both plants and animals.",
    },
    by: "GerifalteDelSabana",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Crow_eating_and_slobbering_on_dead_fish.jpg",
  },
  rot: {
    src: "/food-chain/photos/rot.webp",
    width: 1200,
    height: 798,
    caption: {
      th: "เห็ดขึ้นบนขอนไม้ผุ ช่วยย่อยสลายไม้ให้กลับเป็นดิน",
      en: "Mushrooms on a rotting log, breaking the wood down into soil.",
    },
    by: "National Park Service",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Mushrooms_growing_on_a_decaying_log_(c38034ff-a26d-4099-9c65-5b8cfa02e9d6).jpg",
  },
  pond: {
    src: "/food-chain/photos/pond.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "กบนั่งบนใบบัวในบ่อน้ำ",
      en: "A frog sitting on a water-lily pad in a pond.",
    },
    by: "Marie-Lan Nguyen",
    license: "CC BY 2.5",
    licenseUrl: "https://creativecommons.org/licenses/by/2.5",
    source:
      "https://commons.wikimedia.org/wiki/File:Pelophylax_ridibundus_JdP_2013-06-16.jpg",
  },
  hide: {
    src: "/food-chain/photos/hide.webp",
    width: 1200,
    height: 797,
    caption: {
      th: "แมลงกิ่งไม้ตัวลายเหมือนมอส พรางตัวจนแทบมองไม่เห็น",
      en: "A stick insect patterned like moss, almost invisible.",
    },
    by: "Pavel Kirillov",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Moss-camouflaged_stick_insect_Parobrimus_sp._(14631766289).jpg",
  },
};
