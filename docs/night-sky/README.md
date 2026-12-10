# The Night Sky (ฟ้ายามค่ำคืน)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on the night sky: why it gets dark and the stars come out, how the Moon shines, its phases, the Thai lunar calendar, the constellations and the sky turning through the night. It comes in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/night-sky (Thai at
[/th](https://kids-science-3d.vercel.app/night-sky/th), English at
[/en](https://kids-science-3d.vercel.app/night-sky/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/night-sky/en">
    <img src="demo.webp" width="800" alt="Scrolling from the constellations to the Pole Star, then into the turning sky with its star trails and on to the Milky Way">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Huk, a small brown owl, sits with you on a hilltop in Thailand on a clear night. A lamp, a globe and a grey ball on a little table show how the Moon is lit. The stars are real stars in their real places, as seen from 14° north. The Moon is drawn four times bigger than it looks, so its shape is easy to see; the lesson says so.

- night falls: the sky going dark after sunset, the first stars, and stars being suns that are very far away
- how the Moon shines: it makes no light of its own, and the Sun always lights one half of it
- waxing and waning: the Moon growing from a thin crescent to full, then shrinking again
- the Moon calendar: a month of 29½ days, Thai days counted as ขึ้น and แรม, and Loy Krathong on the full moon
- star patterns: Orion (ดาวเต่า, ดาวไถ) and the Pleiades (ดาวลูกไก่), then the Big Dipper (ดาวจระเข้) pointing to the Pole Star
- the turning sky: star trails round the Pole Star as Earth turns, then the Milky Way and shooting stars

Then comes Tonight's Moon: pick a night of the month, and the sky shows the Moon's shape, how much of it is lit, and when and where to look for it. A short quiz closes the lesson.

The lesson makes small sounds, built in the browser with the Web Audio API: Huk's hoot, a bell for the Moon, a twinkle for the telescope, a streak for a shooting star, crickets in the grass and water lapping at the river. They only play when you tap something or pick a night, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/trails.jpg" width="800" alt="Star trails circling the Pole Star above the hill, with Huk the owl, in Thai">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: a hilltop at night with a tree, a lamp on a table and a crescent Moon"></td>
    <td width="50%"><img src="screenshots/dusk.jpg" alt="The last glow of sunset in the west and the first bright star, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Huk</td>
    <td align="center">Night falls (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/mirror-en.jpg" alt="The lamp, the globe and the grey ball on the table, with sunlight going from the lamp to the ball and on to the globe"></td>
    <td width="50%"><img src="screenshots/half.jpg" alt="The ball going round the globe seen from above, half of it always lit, in Thai"></td>
  </tr>
  <tr>
    <td align="center">The Moon has no light of its own</td>
    <td align="center">Always half lit (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/waxing-en.jpg" alt="A thin crescent Moon low in the west after sunset, growing night by night"></td>
    <td width="50%"><img src="screenshots/waning.jpg" alt="The waning Moon low in the east before dawn, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Waxing</td>
    <td align="center">Waning (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/month.jpg" alt="The Moon's month round the globe, with the Thai days marked, in Thai"></td>
    <td width="50%"><img src="screenshots/festival.jpg" alt="The full Moon rising over the river, with krathong floating on it, in Thai"></td>
  </tr>
  <tr>
    <td align="center">A month of 29½ days (Thai)</td>
    <td align="center">The full moon of Loy Krathong (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/orion-en.jpg" alt="Orion with its belt, and the Pleiades, joined by lines"></td>
    <td width="50%"><img src="screenshots/north.jpg" alt="The Big Dipper's two pointer stars leading to the Pole Star, in Thai"></td>
  </tr>
  <tr>
    <td align="center">The turtle, the plough and the chicks</td>
    <td align="center">Finding north (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/milky.jpg" width="800" alt="The Milky Way across the southern sky with Scorpius, in Thai">
</p>

<p align="center">
  <img src="screenshots/play-en.jpg" width="800" alt="Tonight's Moon in English: the full moon picked, with which night it is, how much is lit and when to look">
</p>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-trails.jpg" width="260" alt="Star trails round the Pole Star, on a phone, in Thai">
</p>

## How it works

- **A real sky over a real place** ([room.ts](../../src/night-sky/lib/room.ts)). The bright stars are placed by their real right ascension and declination, and turned for a hilltop at 14° north and the time of night, so Orion, the Pleiades, the Pole Star and Scorpius are where a kid in Thailand would see them.
- **The sky is endlessly far away, so the camera turns instead of moving** ([Scene.tsx](../../src/night-sky/components/Scene.tsx)). It turns to look, widens its lens where the text leaves less room, and on wide screens shifts the picture clear of the text.
- **The Moon is a shader** ([stations.ts](../../src/night-sky/components/stations.ts)). It is lit from the Sun's direction for each night of the month, so its shape is worked out, not drawn; the lamp-and-globe model on the table uses the same idea.
- **The Moon's face and Earth are painted when the page opens** ([textures.ts](../../src/night-sky/components/textures.ts)). Its seas and craters are drawn on a canvas. There are no picture files to download.
- **Huk is built in code** ([guide.ts](../../src/night-sky/components/guide.ts)). The owl flies between perches, blinks, and swivels its head when you tap it.
- **Small sounds, made on the spot** ([audio.ts](../../src/night-sky/lib/audio.ts)). A sound plays only after a tap or a pick.
- **Scrolling blends between scene keys** ([keys.ts](../../src/night-sky/lib/keys.ts)). Each lesson step names a key: where the camera looks, the time of night, the Moon's shape and place, which star patterns are drawn, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the stage, and on an upright one it sits below. Each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap the Moon, the sky for a shooting star, the telescope, the lamp, the river, the grass, or Huk.

## Project layout

```
src/
  app/night-sky/[lang]/  page and layout for /night-sky/th and /night-sky/en
  night-sky/components/
    Scene.tsx        the 3D stage: the camera, taps, labels
    stations.ts      the sky, the stars and their patterns, the Moon, the hill and river, the lamp-and-globe model
    guide.ts         Huk the owl: flying, blinking and turning its head
    parts.ts         shapes, glows, and the arrows that show light travelling
    world.ts         state the render loop shares: the story, taps
    textures.ts      the Moon's face and Earth, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  night-sky/lib/
    content.ts       all lesson text, and each night's Moon, in Thai and English
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          the hill, the river, and where the stars are
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Trirong](https://fonts.google.com/specimen/Trirong) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **Star positions** are the bright stars' published right ascension and declination, which are facts anyone may use.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the sky, the Moon, Huk, the sounds, and the lessons in Thai and English. There are no model files or sound files to download: the 3D world is all built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/night-sky/photos/`, and their credits are kept with them in [src/night-sky/lib/photos.ts](../../src/night-sky/lib/photos.ts).

| Shown with                                 | Photo by              | License                                                                      | Source                                                                                                                                                                                                                                        |
| ------------------------------------------ | --------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stars are faraway suns                     | 卓珺 黄               | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)               | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Double_Meteor_(134048953).jpeg>)                                                                                                                                                 |
| The Moon has no light of its own           | Luc Viatour           | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/)               | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Full_Moon_Luc_Viatour.jpg)                                                                                                                                                        |
| Waxing: the Moon grows                     | Dnalor 01             | [CC BY-SA 3.0 AT](https://creativecommons.org/licenses/by-sa/3.0/at/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Waxing_crescent_moon_and_evening_star_4.JPG)                                                                                                                                      |
| Full moon night                            | PattayaPatrol         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)               | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:DSC_5942_Hands_light_incense_and_a_candle_on_intricately_folded_floral_floats_krathong_during_a_nighttime_river_ceremony_as_another_person_holds_a_second_decorated_krathong.jpg) |
| The turtle, the plough and the chicks      | Rogelio Bernal Andreo | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)               | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Orion_Head_to_Toe.jpg)                                                                                                                                                            |
| Stars rise in the east and set in the west | TedQuackenbush        | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)               | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Circumpolar_Star_Trails_With_High_Flyer.jpg)                                                                                                                                      |
| The Milky Way and shooting stars           | Astrobond             | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)               | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Milky_Way_arch_in_the_steppes_of_Kazakhstan.jpg)                                                                                                                              |
