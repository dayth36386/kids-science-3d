import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  stars: {
    src: "/night-sky/photos/stars.webp",
    width: 800,
    height: 1200,
    caption: {
      th: "ดาวเต็มฟ้าเหนือภูเขาในคืนที่มืดสนิท ห่างไกลแสงไฟเมือง",
      en: "A sky full of stars over the mountains on a dark night, far from city lights.",
    },
    by: "卓珺 黄",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Double_Meteor_(134048953).jpeg",
  },
  mirror: {
    src: "/night-sky/photos/mirror.webp",
    width: 1189,
    height: 1200,
    caption: {
      th: "ดวงจันทร์เกือบเต็มดวง ส่วนที่สว่างคือแสงอาทิตย์ที่ส่องกระทบผิวหิน",
      en: "A nearly full Moon. Its bright face is sunlight bouncing off rock.",
    },
    by: "Luc Viatour",
    license: "CC BY-SA 3.0",
    licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Full_Moon_Luc_Viatour.jpg",
  },
  waxing: {
    src: "/night-sky/photos/waxing.webp",
    width: 1200,
    height: 801,
    caption: {
      th: "ดวงจันทร์เสี้ยวข้างขึ้นทางทิศตะวันตกหลังพระอาทิตย์ตก กับดาวศุกร์ดวงสว่าง",
      en: "A waxing crescent Moon in the west after sunset, with bright Venus.",
    },
    by: "Dnalor 01",
    license: "CC BY-SA 3.0 AT",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/at/deed.en",
    source:
      "https://commons.wikimedia.org/wiki/File:Waxing_crescent_moon_and_evening_star_4.JPG",
  },
  festival: {
    src: "/night-sky/photos/festival.webp",
    width: 1023,
    height: 681,
    caption: {
      th: "กระทงใบตองกับธูปเทียน ในคืนลอยกระทง",
      en: "A krathong of banana leaves, with incense and a candle, on Loy Krathong night.",
    },
    by: "PattayaPatrol",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:DSC_5942_Hands_light_incense_and_a_candle_on_intricately_folded_floral_floats_krathong_during_a_nighttime_river_ceremony_as_another_person_holds_a_second_decorated_krathong.jpg",
  },
  orion: {
    src: "/night-sky/photos/orion.webp",
    width: 778,
    height: 1200,
    caption: {
      th: "กลุ่มดาวนายพราน (ดาวเต่า) ถ่ายด้วยกล้องเปิดหน้ากล้องนาน จึงเห็นกลุ่มแก๊สสีแดงที่ตาเปล่ามองไม่เห็น",
      en: "Orion, the turtle, in a long-exposure photo that shows red gas clouds our eyes can't see.",
    },
    by: "Rogelio Bernal Andreo",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://commons.wikimedia.org/wiki/File:Orion_Head_to_Toe.jpg",
  },
  trails: {
    src: "/night-sky/photos/trails.webp",
    width: 1200,
    height: 804,
    caption: {
      th: "เส้นแสงดาวหมุนรอบดาวเหนือ จากการเปิดหน้ากล้องนานเกือบสองชั่วโมง เส้นตรงคือเครื่องบิน",
      en: "Star trails round the Pole Star, from almost two hours of exposure. The straight line is a plane.",
    },
    by: "TedQuackenbush",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Circumpolar_Star_Trails_With_High_Flyer.jpg",
  },
  milky: {
    src: "/night-sky/photos/milky.webp",
    width: 1200,
    height: 946,
    caption: {
      th: "ทางช้างเผือกโค้งข้ามท้องฟ้าในคืนที่มืดสนิท",
      en: "The Milky Way arching across a dark sky.",
    },
    by: "Astrobond",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:The_Milky_Way_arch_in_the_steppes_of_Kazakhstan.jpg",
  },
};
