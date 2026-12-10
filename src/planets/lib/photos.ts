import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  sun: {
    src: "/planets/photos/sun.webp",
    width: 1200,
    height: 1200,
    caption: {
      th: "ดวงอาทิตย์ถ่ายจากยานอวกาศ SDO ของนาซา ห้ามมองดวงอาทิตย์ตรงๆ ด้วยตาเปล่านะ",
      en: "The Sun, photographed by NASA's SDO spacecraft. Never look straight at the Sun yourself.",
    },
    by: "NASA/SDO, ALMA (ESO/NAOJ/NRAO)",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Full_disk_of_the_Sun_(eso1703e-comparisona).jpg",
  },
  mercury: {
    src: "/planets/photos/mercury.webp",
    width: 1040,
    height: 1040,
    caption: {
      th: "ดาวพุธถ่ายจากยานเมสเซนเจอร์ เต็มไปด้วยหลุมอุกกาบาต",
      en: "Mercury, photographed by the MESSENGER spacecraft, covered in craters.",
    },
    by: "NASA/JHUAPL/Carnegie Institution of Washington",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Mercury_in_true_color.jpg",
  },
  venus: {
    src: "/planets/photos/venus.webp",
    width: 1096,
    height: 1096,
    caption: {
      th: "ดาวศุกร์ถ่ายจากยานมาริเนอร์ 10 เมฆหนาสีขาวนวลห่อหุ้มไว้ทั้งดวง",
      en: "Venus, photographed by Mariner 10: thick pale clouds wrap the whole planet.",
    },
    by: "NASA/JPL-Caltech",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:PIA23791-Venus-RealAndEnhancedContrastViews-20200608_(cropped).jpg",
  },
  earth: {
    src: "/planets/photos/earth.webp",
    width: 1199,
    height: 1200,
    caption: {
      th: "โลกของเรา ถ่ายจากยานอะพอลโล 17 ระหว่างทางไปดวงจันทร์ เห็นทะเล เมฆ และทวีปแอฟริกา",
      en: "Our Earth, photographed by Apollo 17 on the way to the Moon: seas, clouds and Africa.",
    },
    by: "NASA, Apollo 17 crew",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg",
  },
  mars: {
    src: "/planets/photos/mars.webp",
    width: 1200,
    height: 1200,
    caption: {
      th: "ดาวอังคารจากภาพถ่ายยานไวกิ้งหลายภาพต่อกัน รอยแยกยาวกลางดวงคือหุบเขาที่ใหญ่ที่สุดในระบบสุริยะ",
      en: "Mars, pieced together from Viking photos. The long crack across it is the biggest canyon in the Solar System.",
    },
    by: "NASA/USGS",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Mars_globe.jpg",
  },
  belt: {
    src: "/planets/photos/belt.webp",
    width: 1200,
    height: 900,
    caption: {
      th: "เวสตา ดาวเคราะห์น้อยดวงใหญ่ในแถบดาวเคราะห์น้อย ถ่ายจากยานดอว์น",
      en: "Vesta, one of the biggest asteroids in the belt, photographed by the Dawn spacecraft.",
    },
    by: "NASA/JPL/MPS/DLR/IDA, processed by Björn Jónsson",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Vesta_in_natural_color_(cropped).jpg",
  },
  jupiter: {
    src: "/planets/photos/jupiter.webp",
    width: 940,
    height: 940,
    caption: {
      th: "ดาวพฤหัสบดีถ่ายจากกล้องฮับเบิล จุดแดงใหญ่คือพายุที่ใหญ่กว่าโลกทั้งใบ",
      en: "Jupiter, photographed by the Hubble telescope. The Great Red Spot is a storm bigger than Earth.",
    },
    by: "NASA, ESA, A. Simon (GSFC)",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Jupiter_and_its_shrunken_Great_Red_Spot.jpg",
  },
  saturn: {
    src: "/planets/photos/saturn.webp",
    width: 1200,
    height: 480,
    caption: {
      th: "ดาวเสาร์และวงแหวน จากภาพถ่ายยานแคสสินีหลายภาพต่อกัน",
      en: "Saturn and its rings, pieced together from Cassini photos.",
    },
    by: "NASA/JPL-Caltech/SSI, colour by Gordan Ugarkovic",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Saturn_global_view_from_Cassini,_rings_open.jpg",
  },
  ice: {
    src: "/planets/photos/ice.webp",
    width: 1200,
    height: 1198,
    caption: {
      th: "ดาวเนปจูนถ่ายจากยานวอยเอเจอร์ 2 สีน้ำเงินในภาพนี้เข้มกว่าของจริงเล็กน้อย",
      en: "Neptune, photographed by Voyager 2. Its blue is a little deeper here than in real life.",
    },
    by: "NASA/JPL",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Neptune_Full_(original).jpg",
  },
  pluto: {
    src: "/planets/photos/pluto.webp",
    width: 1200,
    height: 1200,
    caption: {
      th: "ดาวพลูโตถ่ายจากยานนิวฮอไรซันส์ มีที่ราบน้ำแข็งเป็นรูปหัวใจ",
      en: "Pluto, photographed by New Horizons, with its heart-shaped plain of ice.",
    },
    by: "NASA/JHUAPL/SwRI/Alex Parker",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Pluto_in_True_Color_-_High-Res.jpg",
  },
};
