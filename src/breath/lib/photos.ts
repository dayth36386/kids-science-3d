import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${file}`;

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  in: {
    src: "/breath/photos/in.webp",
    width: 1200,
    height: 886,
    caption: {
      th: "หมอดูภาพเอกซเรย์ทรวงอก เห็นปอดสองข้างเป็นสีเข้ม มีซี่โครงโค้งล้อมไว้",
      en: "Medics reading a chest X-ray: the two lungs show dark, with the curved ribs round them.",
    },
    by: "1st Lt. Katherine Sibilla, U.S. Army",
    license: "Public domain",
    source: commons(
      "US,_Burundi_military_healthcare_teams_work_together_in_the_ER_(8550208).jpg",
    ),
  },
  sacs: {
    src: "/breath/photos/sacs.webp",
    width: 1012,
    height: 679,
    caption: {
      th: "เนื้อปอดจริงใต้กล้องจุลทรรศน์ ช่องว่างแต่ละช่องคือถุงลมหนึ่งถุง ผนังบางมาก",
      en: "Real lung under a microscope. Each space is one air sac, with very thin walls.",
    },
    by: "Yale Rosen",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source: commons("Normal_lung_(3660695207).jpg"),
  },
  swap: {
    src: "/breath/photos/swap.webp",
    width: 1200,
    height: 1000,
    caption: {
      th: "เม็ดเลือดแดงจริงใต้กล้องจุลทรรศน์อิเล็กตรอน กลมแบนและบุ๋มตรงกลางเหมือนน้องแดง",
      en: "Real red blood cells under an electron microscope: round, flat and dipped in the middle, like Rosy.",
    },
    by: "Scootdive",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: commons("Red_blood_cells_(2).jpg"),
  },
  valves: {
    src: "/breath/photos/valves.webp",
    width: 1200,
    height: 800,
    caption: {
      th: "หมอใช้หูฟังฟังเสียงหัวใจ เสียงตึก-ตักคือเสียงลิ้นหัวใจปิด",
      en: "A doctor listens with a stethoscope. The lub-dub is the sound of the valves shutting.",
    },
    by: "Shixart1985",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source: commons("Child_receives_checkup_from_doctor_in_a_clinic.jpg"),
  },
  faster: {
    src: "/breath/photos/faster.webp",
    width: 1200,
    height: 801,
    caption: {
      th: "วิ่งผลัดในวันกีฬาสี ตอนวิ่งเต็มแรง หัวใจเต้นเร็วและหายใจแรงขึ้นมาก",
      en: "A relay race on sports day. Running flat out, your heart beats fast and you breathe hard.",
    },
    by: "曾 成訓",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source: commons(
      "2014-11-15_Relay_race_on_the_Sports_day_of_Haikou_Elementary_School_(Zhunan).jpg",
    ),
  },
  haze: {
    src: "/breath/photos/haze.webp",
    width: 1200,
    height: 861,
    caption: {
      th: "เชียงใหม่ในเดือนมีนาคม หมอกควันจากการเผาทำให้มองแทบไม่เห็นภูเขาหลังเมือง",
      en: "Chiang Mai in March. Smoke from burning hides the mountains behind the city.",
    },
    by: "FredTC",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: commons("Chiang_Mai_Air_Pollution_P_20180306_144750_1_p.jpg"),
  },
  active: {
    src: "/breath/photos/active.webp",
    width: 798,
    height: 1200,
    caption: {
      th: "กระโดดเชือกท่าไขว้แขน เล่นสนุกและทำให้หัวใจกับปอดแข็งแรง",
      en: "Skipping with crossed arms: good fun, and good for your heart and lungs.",
    },
    by: "Wonderlane",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source: commons("Jump_rope_-_cross_over_-_1.jpg"),
  },
};
