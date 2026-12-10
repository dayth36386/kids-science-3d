import type { Photo } from "@/lib/photo";
import type { KeyName } from "./keys";

/** A real photo for each step that has one, from Wikimedia Commons, with its credit. Listed in the lesson README too. */
export const PHOTOS: Partial<Record<KeyName, Photo>> = {
  bag: {
    src: "/hazards/photos/bag.webp",
    width: 1112,
    height: 1200,
    caption: {
      th: "กระเป๋าฉุกเฉินและชุดปฐมพยาบาล เตรียมไว้ให้หยิบได้ทันที",
      en: "An emergency bag and first-aid kit, ready to grab.",
    },
    by: "ABORISADEADETONA",
    license: "CC0",
    licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source:
      "https://commons.wikimedia.org/wiki/File:Standard_First_Aid_Kit_and_Essential_Emergency_Medical_Supplies_01.jpg",
  },
  flood: {
    src: "/hazards/photos/flood.webp",
    width: 1024,
    height: 680,
    caption: {
      th: "อาสาสมัครช่วยผู้ประสบภัยน้ำท่วมใหญ่ที่จังหวัดพระนครศรีอยุธยา ปี 2554",
      en: "Volunteers helping people in the great flood in Ayutthaya, Thailand, in 2011.",
    },
    by: "Donavanik",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2011_Thailand_Floods_03.jpg",
  },
  slope: {
    src: "/hazards/photos/slope.webp",
    width: 1200,
    height: 882,
    caption: {
      th: "ดินถล่มที่มัดครีก รัฐแคลิฟอร์เนีย ดินและหินทั้งภูเขาไถลลงมาทับถนน",
      en: "The Mud Creek landslide in California: soil and rock slid down the mountain over the road.",
    },
    by: "USGS",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Mud_Creek_Landslide_(southeast_of_Gorda,_California,_USA).jpg",
  },
  plates: {
    src: "/hazards/photos/plates.webp",
    width: 1200,
    height: 908,
    caption: {
      th: "ตึกเอียงหลังแผ่นดินไหวที่ฮัวเหลียน ไต้หวัน ปี 2567",
      en: "A leaning building after the 2024 earthquake in Hualien, Taiwan.",
    },
    by: "Office of the President, Taiwan",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Rescue_workers_near_the_semi-collapsed_ten-story_Uranus_Building_on_Xuanyuan_Road_after_the_2024_Hualien_earthquake.jpg",
  },
  wave: {
    src: "/hazards/photos/wave.webp",
    width: 799,
    height: 1200,
    caption: {
      th: "ป้ายเส้นทางหนีคลื่นยักษ์ในประเทศไทย บอกทางไปที่สูง",
      en: "A tsunami evacuation sign in Thailand, pointing the way to high ground.",
    },
    by: "Alexander Klink",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Tsunami_Evacuation_Route_Sign_Thailand.jpg",
  },
  lightning: {
    src: "/hazards/photos/lightning.webp",
    width: 1200,
    height: 807,
    caption: {
      th: "ฟ้าแลบหลายสายในพายุฝนฟ้าคะนองตอนกลางคืน",
      en: "Many lightning strokes in a night-time thunderstorm.",
    },
    by: "C. Clark, NOAA",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Lightning_NOAA.jpg",
  },
};
