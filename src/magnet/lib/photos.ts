import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${file}`;

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  fish: {
    src: "/magnet/photos/fish.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "เด็กๆ เล่นเกมตกปลาแม่เหล็กในสระเป่าลมที่งานเทศกาล",
      en: "Children playing a magnet fishing game in a paddling pool at a festival.",
    },
    by: "Andre Medina, U.S. Air Force",
    license: "Public domain",
    source: commons(
      "Purple_Palooza_2026-_Misawa_AB_celebrates_strength_of_military_families_(9659069).jpg",
    ),
  },
  sort: {
    src: "/magnet/photos/sort.webp",
    width: 1100,
    height: 920,
    caption: {
      th: "หินแม่เหล็กจากธรรมชาติ ดูดตะปูเหล็กให้ติดอยู่ได้เอง",
      en: "A lodestone, a natural magnet, holding iron nails all by itself.",
    },
    by: "James St. John",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source: commons(
      "Lodestone_(Magnet_Cove_Complex,_mid-Cretaceous,_96-102_Ma;_Magnet_Cove,_Arkansas,_USA)_4.jpg",
    ),
  },
  ends: {
    src: "/magnet/photos/ends.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "แม่เหล็กเกือกม้าในกองเศษเหล็ก เศษเหล็กเกาะหนาที่ปลายทั้งสองข้าง",
      en: "A horseshoe magnet in metal shavings. They pile up thickest at both ends.",
    },
    by: "Maciej J. Mrowinski",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Horseshoe_magnet_metal_shavings.jpg"),
  },
  push: {
    src: "/magnet/photos/push.webp",
    width: 1100,
    height: 618,
    caption: {
      th: "แม่เหล็กสองแท่งหันขั้ว N เข้าหากัน ผงเหล็กตรงกลางเบนหนีออกจากกัน",
      en: "Two magnets with their N poles facing. The filings between them bend away from each other.",
    },
    by: "MikeRun, Vera Wurmsdobler",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Bar-magnets-repelling-iron-filings-max.jpg"),
  },
  filings: {
    src: "/magnet/photos/filings.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "เศษเหล็กรอบแม่เหล็กแท่งจริง เรียงตัวเป็นเส้นตามสนามแม่เหล็ก",
      en: "Metal shavings round a real bar magnet, lined up along its field.",
    },
    by: "Maciej J. Mrowinski",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Metal_shavings_around_bar_magnet_(close-up).jpg"),
  },
  through: {
    src: "/magnet/photos/through.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "นักเรียน ป.1 ใช้แม่เหล็กใต้กระดาษ ลากผงเหล็กบนกระดาษให้เคลื่อนที่ตาม",
      en: "A first-grader moves iron filings across a sheet of paper with a magnet underneath.",
    },
    by: "U.S. Marine Corps",
    license: "Public domain",
    source: commons("USMC-100522-M-1298M-110.jpg"),
  },
  north: {
    src: "/magnet/photos/north.webp",
    width: 1200,
    height: 1000,
    caption: {
      th: "เข็มทิศพลาสติกราคาถูก ปลายเข็มสีแดงชี้ไปทางทิศเหนือ",
      en: "A cheap plastic compass. The red end of the needle points north.",
    },
    by: "Evan-Amos",
    license: "Public domain",
    source: commons("Plastic-compass.jpg"),
  },
  earth: {
    src: "/magnet/photos/earth.webp",
    width: 1200,
    height: 782,
    caption: {
      th: "แสงเหนือเหนือรัฐอะแลสกา เกิดจากอนุภาคจากดวงอาทิตย์ที่สนามแม่เหล็กโลกพาเข้ามาใกล้ขั้วโลก",
      en: "The northern lights over Alaska, made by particles from the Sun that the Earth's field steers in near the pole.",
    },
    by: "Joshua Strang, U.S. Air Force",
    license: "Public domain",
    source: commons("Aurora_borealis_over_Eielson_Air_Force_Base,_Alaska.jpg"),
  },
  home: {
    src: "/magnet/photos/home.webp",
    width: 807,
    height: 1200,
    caption: {
      th: "ประตูตู้เย็นที่ติดแม่เหล็กของฝากจากหลายประเทศ",
      en: "A fridge door covered in souvenir magnets.",
    },
    by: "Rumensz",
    license: "Public domain",
    source: commons("Refrigerator_magnets_1.JPG"),
  },
  crane: {
    src: "/magnet/photos/crane.webp",
    width: 1200,
    height: 966,
    caption: {
      th: "เครนแม่เหล็กไฟฟ้ายกเศษเหล็กในลานโรงงานเหล็ก เพื่อนำไปหลอมใช้ใหม่",
      en: "An electromagnet crane lifting scrap iron at a steel works, to be melted down and used again.",
    },
    by: "Alfred T. Palmer, Library of Congress",
    license: "Public domain",
    source: commons(
      "Back_into_production_go_these_carloads_of_scrap_metal,_Allegheny_Ludlum_Steel(e)_Corp.,_Brackenridge,_Pa._The_melting_of_alloy_steels_for_defense_work_requires_that_steel_mill_scrapyards_LCCN2017878222.tif",
    ),
  },
};
