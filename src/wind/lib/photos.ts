import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  rise: {
    src: "/wind/photos/rise.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "บอลลูนลอยขึ้นเพราะอากาศร้อนข้างในเบากว่าอากาศเย็นรอบๆ",
      en: "Hot-air balloons rise because the hot air inside is lighter than the cool air around.",
    },
    by: "Wknight94",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Hot_air_balloons_rising.jpg",
  },
  kite: {
    src: "/wind/photos/kite.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "ว่าวลอยลมทะเลบนชายหาด",
      en: "A kite flying in the sea breeze on a beach.",
    },
    by: "Kiran891",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Kite_flying_at_South_beach_in_Vero_Beach,_Florida_(2023).jpg",
  },
  fog: {
    src: "/wind/photos/fog.webp",
    width: 1200,
    height: 857,
    caption: {
      th: "หมอกยามเช้าในหุบเขาของเทือกเขาเพชรบูรณ์",
      en: "Morning fog in a valley of the Phetchabun mountains, Thailand.",
    },
    by: "Ahoerstemeier",
    license: "CC BY-SA 3.0",
    licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Phetchabun_mountains.jpg",
  },
  southwest: {
    src: "/wind/photos/southwest.webp",
    width: 1200,
    height: 877,
    caption: {
      th: "ฝนมรสุมตกจากเมฆก้อนใหญ่",
      en: "Monsoon rain falling from big clouds.",
    },
    by: "Adityamadhav83",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Rain_from_the_clouds_during_monsoon_spotted_at_Rajanagaram.jpg",
  },
};
