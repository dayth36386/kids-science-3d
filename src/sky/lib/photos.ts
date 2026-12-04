import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  sun: {
    src: "/sky/photos/sun.webp",
    width: 1200,
    height: 1200,
    caption: {
      th: "ดวงอาทิตย์ถ่ายจากดาวเทียม จุดสีเข้มคือจุดดับบนดวงอาทิตย์ ห้ามมองดวงอาทิตย์ด้วยตาเปล่านะ",
      en: "The Sun, photographed by a satellite. The dark specks are sunspots. Never look straight at the Sun.",
    },
    by: "NASA/SDO/HMI",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:The_Sun_with_sunspots_(iau1508d).jpg",
  },
  earth: {
    src: "/sky/photos/earth.webp",
    width: 1199,
    height: 1200,
    caption: {
      th: "โลกที่นักบินอวกาศของยาน Apollo 17 ถ่ายไว้ระหว่างเดินทางไปดวงจันทร์ เมื่อปี 1972",
      en: "Earth, photographed by the Apollo 17 astronauts on their way to the Moon in 1972.",
    },
    by: "NASA/Apollo 17",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg",
  },
  moon: {
    src: "/sky/photos/moon.webp",
    width: 1200,
    height: 1141,
    caption: {
      th: "ดวงจันทร์ถ่ายผ่านกล้องโทรทรรศน์ เห็นหลุมอุกกาบาตและที่ราบสีเข้ม",
      en: "The Moon through a telescope, with its craters and dark plains.",
    },
    by: "Gregory H. Revera",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg",
  },
  solarShadow: {
    src: "/sky/photos/moon-shadow.webp",
    width: 1200,
    height: 674,
    caption: {
      th: "เงาของดวงจันทร์ (ส่วนที่มืด) ทาบลงบนโลก ถ่ายจากสถานีอวกาศนานาชาติระหว่างสุริยุปราคาปี 2024",
      en: "The Moon's shadow (the dark patch) falling on Earth, seen from the International Space Station during the 2024 eclipse.",
    },
    by: "NASA",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:The_2024_Eclipse_Umbra_Pictured_from_Space_(iss071e002694).jpg",
  },
  skyPartial: {
    src: "/sky/photos/partial.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "สุริยุปราคาบางส่วน ถ่ายผ่านแผ่นกรองแสง ดวงจันทร์บังดวงอาทิตย์ไปแค่บางส่วน",
      en: "A partial solar eclipse, through a solar filter: the Moon covers only part of the Sun.",
    },
    by: "Steve Elliott",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Partial_Solar_Eclipse_(54420442631).jpg",
  },
  skyRing: {
    src: "/sky/photos/diamond-ring.webp",
    width: 1200,
    height: 814,
    caption: {
      th: "แหวนเพชร แสงดวงอาทิตย์จุดสุดท้ายลอดผ่านขอบดวงจันทร์ก่อนมืดเต็มดวง ที่สหรัฐอเมริกา ปี 2017",
      en: "The diamond ring: the last bit of sunlight shining past the Moon's edge just before totality. USA, 2017.",
    },
    by: "NASA/Aubrey Gemignani",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:2017_Total_Solar_Eclipse_(NHQ201708210102).jpg",
  },
  skyTotal: {
    src: "/sky/photos/total.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "สุริยุปราคาเต็มดวง แสงฟุ้งสีขาวรอบๆ คือโคโรนา บรรยากาศชั้นนอกของดวงอาทิตย์ ที่สหรัฐอเมริกา ปี 2017",
      en: "A total solar eclipse. The white glow around it is the corona, the Sun's outer atmosphere. USA, 2017.",
    },
    by: "Bernd Thaller",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Total_Solar_Eclipse_2017_-_Corona_and_Earthlight_(36450742744).jpg",
  },
  skyAnnular: {
    src: "/sky/photos/annular.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "สุริยุปราคาวงแหวน ดวงจันทร์อยู่ไกลจึงบังดวงอาทิตย์ไม่มิด เหลือขอบเป็นวงแหวนไฟ",
      en: "An annular eclipse: the Moon is farther away, so it can't cover the whole Sun and leaves a ring of fire.",
    },
    by: "Kevin Baird",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Annular_eclipse_%22ring_of_fire%22.jpg",
  },
  skyFull: {
    src: "/sky/photos/moon.webp",
    width: 1200,
    height: 1141,
    caption: {
      th: "คืนวันเพ็ญ ดวงจันทร์สว่างเต็มดวง",
      en: "A full moon, lit all the way across.",
    },
    by: "Gregory H. Revera",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg",
  },
  skyBite: {
    src: "/sky/photos/lunar-partial.webp",
    width: 991,
    height: 547,
    caption: {
      th: "จันทรุปราคาบางส่วน เงาของโลกบังดวงจันทร์ไปบางส่วนแล้ว",
      en: "A partial lunar eclipse: Earth's shadow has covered part of the Moon.",
    },
    by: "tonynetone",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Partial_lunar_eclipse_16_August_2008_(2803835525).jpg",
  },
  lunarRed: {
    src: "/sky/photos/blood-moon.webp",
    width: 1200,
    height: 679,
    caption: {
      th: "จันทรุปราคาเต็มดวง ดวงจันทร์เป็นสีแดงอิฐ เพราะแสงแดดที่ลอดผ่านอากาศของโลกไปถึง",
      en: "A total lunar eclipse. The Moon turns brick red from sunlight that passes through Earth's air.",
    },
    by: "Brucewaters",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Total_Lunar_Eclipse_Totality_-_large_image.jpg",
  },
  skyBlood: {
    src: "/sky/photos/blood-moon.webp",
    width: 1200,
    height: 679,
    caption: {
      th: "จันทรุปราคาเต็มดวง ดวงจันทร์เป็นสีแดงอิฐ เพราะแสงแดดที่ลอดผ่านอากาศของโลกไปถึง",
      en: "A total lunar eclipse. The Moon turns brick red from sunlight that passes through Earth's air.",
    },
    by: "Brucewaters",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Total_Lunar_Eclipse_Totality_-_large_image.jpg",
  },
};

/** Watching an eclipse safely, for the last section. */
export const FINALE_PHOTO: Photo = {
  src: "/sky/photos/watchers.webp",
  width: 1200,
  height: 800,
  caption: {
    th: "ผู้คนใส่แว่นสำหรับดูดวงอาทิตย์ ดูสุริยุปราคาที่รัฐเกรละ ประเทศอินเดีย ปี 2019 ต้องใช้แว่นแบบนี้เท่านั้น แว่นกันแดดธรรมดาไม่ปลอดภัย",
    en: "People in Kerala, India, watching a solar eclipse through eclipse glasses in 2019. Only glasses made for the Sun are safe: ordinary sunglasses are not.",
  },
  by: "Mtj141",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  source:
    "https://commons.wikimedia.org/wiki/File:Solar_eclipse_watch_party.jpg",
};
