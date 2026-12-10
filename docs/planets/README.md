# The Sun's Family (ครอบครัวดวงอาทิตย์)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on the Solar System: the Sun, the eight planets, the asteroid belt, Pluto and a comet. It comes in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/planets (Thai at
[/th](https://kids-science-3d.vercel.app/planets/th), English at
[/en](https://kids-science-3d.vercel.app/planets/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/planets/en">
    <img src="demo.webp" width="800" alt="Scrolling from the whole Solar System going round the Sun in to Earth turning with its Moon, then on out to Saturn and its rings">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Nova, a small red-and-white rocket, flies round the Solar System and stops beside each planet. The planets are drawn much bigger and much closer together than they really are, so they all fit on one screen; the lesson says so.

- the Sun's family: the planets going round the Sun on their orbits, and the Sun itself, a star
- the planets nearest the Sun: Mercury, scorching by day and freezing by night, and Venus, hottest of all under its thick clouds
- Earth, our home: air, water and the Moon, then Earth turning to make day and night, with Thailand marked on it
- Mars and the asteroid belt: the red planet with the biggest volcano, then the belt of rocks beyond it
- the giants: Jupiter and its Great Red Spot, and Saturn and its rings of ice and rock
- far away and freezing: Uranus rolling on its side and windy Neptune, then Pluto and a comet with its tail streaming away from the Sun

Then comes the planet trip: pick a planet and Nova flies there, with how big it is, how long its day and year last, how hot it gets, and what a kid who weighs 30 kg on Earth would weigh there. A short quiz closes the lesson.

The lesson makes small sounds, built in the browser with the Web Audio API: the Sun's hum, a chime for each planet, rocks in the belt, a sparkle for the comet, wind on Neptune and Nova's engine. They only play when you tap something or pick a planet, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/saturn-en.jpg" width="800" alt="Saturn up close, its rings opened towards the reader, with Nova flying beside it">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the Sun and the planets on their orbits, with Nova the rocket"></td>
    <td width="50%"><img src="screenshots/family.jpg" alt="The planets going round the Sun, with their orbits drawn, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Nova</td>
    <td align="center">Everything goes round the Sun (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/sun-en.jpg" alt="The Sun up close, glowing and churning, with arrows of light leaving it"></td>
    <td width="50%"><img src="screenshots/mercury.jpg" alt="Mercury with its hot day side and cold night side labelled, in Thai"></td>
  </tr>
  <tr>
    <td align="center">The Sun is a star</td>
    <td align="center">Mercury, hot and cold (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/earth-en.jpg" alt="Earth with its clouds, its air and its seas, and the Moon beside it"></td>
    <td width="50%"><img src="screenshots/spin.jpg" alt="Earth turning on its tilted axis, half in daylight and half in night, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Not too hot, not too cold</td>
    <td align="center">Day and night (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/mars.jpg" alt="Mars with its ice cap, its giant volcano and its dust labelled, in Thai"></td>
    <td width="50%"><img src="screenshots/belt.jpg" alt="The asteroid belt between Mars and Jupiter, in Thai"></td>
  </tr>
  <tr>
    <td align="center">The red planet (Thai)</td>
    <td align="center">The asteroid belt (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/jupiter.jpg" alt="Jupiter with its stripes and its Great Red Spot, in Thai"></td>
    <td width="50%"><img src="screenshots/ice.jpg" alt="Uranus on its side and Neptune, deep blue, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Jupiter, the biggest (Thai)</td>
    <td align="center">The ice giants (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/pluto.jpg" width="800" alt="Pluto, small and far away, and a comet with its tail pointing away from the Sun, in Thai">
</p>

<p align="center">
  <img src="screenshots/play-en.jpg" width="800" alt="The planet trip in English: Jupiter picked, with its size, day, year, temperature and what a 30 kg kid would weigh there">
</p>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-saturn.jpg" width="260" alt="Saturn's rings, on a phone, in Thai">
</p>

## How it works

- **One squeezed-up Solar System holds the whole lesson** ([room.ts](../../src/planets/lib/room.ts)). Each planet has an orbit, a size, a tilt and a spin. The distances are pulled in and the planets blown up so the whole family fits, and planets further out go round more slowly, as they really do.
- **Every planet's face is painted when the page opens** ([textures.ts](../../src/planets/components/textures.ts)). Earth's continents and clouds, Mars's volcano and ice cap, Jupiter's stripes and Red Spot, Saturn's rings and the rest are drawn on a canvas with noise that wraps round the globe without a seam. There are no picture files to download.
- **The Sun is a shader** ([stations.ts](../../src/planets/components/stations.ts)). Its surface churns and glows, and it is the only light in the scene, so every planet has a day side and a night side.
- **Nova is built in code** ([guide.ts](../../src/planets/components/guide.ts)). The rocket flies from planet to planet along an arc, nose first, with a flickering flame, and does a barrel roll when you tap it.
- **Small sounds, made on the spot** ([audio.ts](../../src/planets/lib/audio.ts)). A sound plays only after a tap or a pick.
- **Scrolling blends between scene keys** ([keys.ts](../../src/planets/lib/keys.ts)). Each lesson step names a key: where the camera is, where Nova sits, whether the planets go round or Earth spins, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the stage, and on an upright one it sits below. The camera frames each planet in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap the Sun to hear it hum, any planet for its own chime, the asteroid belt, the comet, or Nova for a barrel roll.

## Project layout

```
src/
  app/planets/[lang]/  page and layout for /planets/th and /planets/en
  planets/components/
    Scene.tsx        the 3D stage: the Sun's light, the camera, taps, labels
    stations.ts      the stars, the Sun, the planets and their orbits, the belt, Pluto and the comet
    guide.ts         Nova the rocket: flying between planets and its flame
    parts.ts         shapes, glows, and the arrows that show things moving
    world.ts         state the render loop shares: the story, taps
    textures.ts      every planet's face, Saturn's rings and the glows, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  planets/lib/
    content.ts       all lesson text, and the planet trip's facts, in Thai and English
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          where each planet goes round, and how big it is
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [K2D](https://fonts.google.com/specimen/K2D) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the planets' faces, Nova, the sounds, and the lessons in Thai and English. There are no model files or sound files to download: the 3D world is all built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/planets/photos/`, and their credits are kept with them in [src/planets/lib/photos.ts](../../src/planets/lib/photos.ts).

| Shown with                   | Photo by                                         | License                                                  | Source                                                                                                                            |
| ---------------------------- | ------------------------------------------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| The Sun is a star            | NASA/SDO, ALMA (ESO/NAOJ/NRAO)                   | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Full_disk_of_the_Sun_(eso1703e-comparisona).jpg>)                    |
| Mercury: baking and freezing | NASA/JHUAPL/Carnegie Institution of Washington   | Public domain                                            | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mercury_in_true_color.jpg)                                            |
| Venus: the hottest           | NASA/JPL-Caltech                                 | Public domain                                            | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:PIA23791-Venus-RealAndEnhancedContrastViews-20200608_(cropped).jpg>) |
| Not too hot, not too cold    | NASA, Apollo 17 crew                             | Public domain                                            | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg)                                    |
| The red planet               | NASA/USGS                                        | Public domain                                            | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mars_globe.jpg)                                                       |
| The asteroid belt            | NASA/JPL/MPS/DLR/IDA, processed by Björn Jónsson | Public domain                                            | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Vesta_in_natural_color_(cropped).jpg>)                               |
| Jupiter: the biggest         | NASA, ESA, A. Simon (GSFC)                       | Public domain                                            | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jupiter_and_its_shrunken_Great_Red_Spot.jpg)                          |
| Saturn's rings               | NASA/JPL-Caltech/SSI, colour by Gordan Ugarkovic | Public domain                                            | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Saturn_global_view_from_Cassini,_rings_open.jpg)                      |
| The blue ice giants          | NASA/JPL                                         | Public domain                                            | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Neptune_Full_(original).jpg>)                                        |
| Dwarf planets and comets     | NASA/JHUAPL/SwRI/Alex Parker                     | Public domain                                            | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pluto_in_True_Color_-_High-Res.jpg)                                   |
