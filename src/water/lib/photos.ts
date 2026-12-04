import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  sea: {
    src: "/water/photos/sea.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "ทะเลอันดามันที่เกาะหลีเป๊ะ จังหวัดสตูล",
      en: "The Andaman Sea at Koh Lipe, Satun, Thailand.",
    },
    by: "Vyacheslav Argenberg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Koh_Lipe_(island),_Sandy_beach,_Thailand.jpg",
  },
  states: {
    src: "/water/photos/ice.webp",
    width: 800,
    height: 1200,
    caption: {
      th: "น้ำแข็งลอยอยู่ในน้ำ: น้ำที่เป็นของแข็งกับของเหลวอยู่ด้วยกัน ส่วนไอน้ำนั้นมองไม่เห็น",
      en: "Ice floating in water: solid and liquid water together. Water vapour is invisible.",
    },
    by: "Cleiton Andrade",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source: "https://commons.wikimedia.org/wiki/File:Ice_cubes_on_water.jpg",
  },
  vapour: {
    src: "/water/photos/drying.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "ผ้าที่ตากแดดแห้งได้ เพราะน้ำในผ้าระเหยกลายเป็นไอน้ำลอยไปในอากาศ",
      en: "Washing dries in the sun because the water in it evaporates into the air.",
    },
    by: "el cajon yacht club",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Laundry_hanging_to_dry_in_the_sun_P1010175.jpg",
  },
  cool: {
    src: "/water/photos/dew.webp",
    width: 1200,
    height: 836,
    caption: {
      th: "น้ำค้างบนใบหญ้าตอนเช้า: ไอน้ำในอากาศเจอความเย็นแล้วกลับเป็นหยดน้ำ แบบเดียวกับตอนเกิดเมฆ",
      en: "Morning dew on grass: water vapour in the air cools and turns back into drops, just as it does to make clouds.",
    },
    by: "Yinan Chen",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Gfp-grass-with-morning-dew.jpg",
  },
  cloudGrey: {
    src: "/water/photos/rain-cloud.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "เมฆฝนก้อนใหญ่สีเทาเข้มกำลังเคลื่อนเข้ามาเหนือทะเล",
      en: "A big, dark rain cloud rolling in over the sea.",
    },
    by: "Arnold Paul",
    license: "CC BY-SA 2.5",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.5",
    source:
      "https://commons.wikimedia.org/wiki/File:Cloud_cumulonimbus_at_baltic_sea(1).jpg",
  },
  rain: {
    src: "/water/photos/rain.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "ฝนตกหนักที่เขาอกทะลุ จังหวัดพัทลุง มองผ่านกระจกหน้าต่าง",
      en: "Heavy rain at Ok Thalu mountain in Phatthalung, Thailand, seen through a window.",
    },
    by: "M.Chanya Pun",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Ok_Thalu_mountain_in_heavy_rain.jpg",
  },
  runoff: {
    src: "/water/photos/drain.webp",
    width: 800,
    height: 1200,
    caption: {
      th: "น้ำฝนจากถนนไหลลงท่อระบายน้ำ แล้วพุ่งออกไปลงแม่น้ำ",
      en: "Rainwater from the streets rushing out of a drain on its way to the river.",
    },
    by: "Retired electrician",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source:
      "https://commons.wikimedia.org/wiki/File:Moscow,_surface_runoff_drain_after_rain,_Apr_2026_01.jpg",
  },
  waterfall: {
    src: "/water/photos/waterfall.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "น้ำตกเอราวัณ จังหวัดกาญจนบุรี",
      en: "Erawan Waterfall in Kanchanaburi, Thailand.",
    },
    by: "Drimascus",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Erawan_waterfall.JPG",
  },
  river: {
    src: "/water/photos/river-mouth.webp",
    width: 1118,
    height: 1200,
    caption: {
      th: "แม่น้ำไหลคดเคี้ยวไปลงทะเล มองจากมุมสูง",
      en: "A river winding its way to the sea, seen from above.",
    },
    by: "Adbar",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Lielupe_Baltic_Sea_aerial.jpg",
  },
  groundwater: {
    src: "/water/photos/groundwater.webp",
    width: 1024,
    height: 768,
    caption: {
      th: "สูบน้ำบาดาลขึ้นมาจากใต้ดิน กลางทุ่งนาในประเทศไทย",
      en: "Pumping groundwater up from deep underground, in a rice field in Thailand.",
    },
    by: "คณพร",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AA%E0%B8%B9%E0%B8%9A%E0%B8%97%E0%B8%94%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%94%E0%B8%B2%E0%B8%A5.jpg",
  },
};
