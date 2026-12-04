# Hide & Seek in the Sky (ซ่อนแอบบนฟ้า)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on solar and lunar eclipses, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/sky (Thai at
[/th](https://kids-science-3d.vercel.app/sky/th), English at
[/en](https://kids-science-3d.vercel.app/sky/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/sky/en">
    <img src="demo.webp" width="800" alt="Scrolling from the opening view to the Moon's shadow on Earth, a total solar eclipse seen from the ground, and the red Moon of a lunar eclipse">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

The Sun, Earth and Moon play out each idea as you scroll:

- the three friends
- umbra and penumbra
- a solar eclipse from space and from the ground (partial, diamond ring, total, annular)
- how to watch the Sun safely
- a lunar eclipse and the blood moon
- why eclipses don't happen every month

It ends with a playground where you move the Moon yourself, a short quiz, and a link to NARIT, Thailand's national astronomy institute, for upcoming sky events.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="screenshots/solar-shadow.jpg" alt="Solar eclipse from space: the Moon's shadow cone reaching Earth"></td>
    <td width="50%"><img src="screenshots/total-eclipse.jpg" alt="A total solar eclipse seen from the ground, with the corona above hills and a chedi"></td>
  </tr>
  <tr>
    <td align="center">The Moon's shadow lands on Earth</td>
    <td align="center">Totality, seen from the ground</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/blood-moon.jpg" alt="Lunar eclipse: the Moon turned coppery red inside Earth's shadow"></td>
    <td width="50%"><img src="screenshots/playground-th.jpg" alt="The playground in Thai, with the Moon moved to new moon in eclipse season"></td>
  </tr>
  <tr>
    <td align="center">Why the Moon turns red</td>
    <td align="center">Move the Moon yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-total.jpg" width="260" alt="Total solar eclipse step on a phone, in Thai">
</p>

## How it works

- **Shadows are worked out, not painted.** Each point on Earth and the Moon checks how much of the Sun's disc it can see past the other body ([shaders.ts](../../src/sky/components/shaders.ts)). Umbra, penumbra, the moving spot on Earth and the red Moon all come from the geometry in [space.ts](../../src/sky/lib/space.ts).
- **The view from the ground** is a full-screen shader: sky, corona, diamond ring, Earth's curved shadow on the Moon, and hills with a chedi.
- **The globe and Moon are painted at load time.** Continents come from Natural Earth via `world-atlas`, and craters and clouds are drawn with noise. There are no image files to download.
- **Scrolling blends between scene keys** ([keys.ts](../../src/sky/lib/keys.ts)). Each lesson step names a key, and [ScrollDirector](../../src/sky/components/ScrollDirector.tsx) maps scroll position to keys.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the Sun, Earth and Moon, and on an upright one (a phone or a tablet held upright) it sits below. The camera measures the space left between the header and the text and frames the Sun, Earth and Moon in it. Each label sits by what it names, but slides to the nearest clear spot when text, the header or another label is in the way, and fades out if there isn't one.

## Models from Hyper3D

The site has a slot for a model made with [Hyper3D Rodin](https://hyper3d.ai): a friendly mascot that floats beside Earth on the opening, quiz and closing views.

1. Generate the model on hyper3d.ai. For example: _a cute chibi baby owl astronomer wearing a small space helmet, big round eyes, soft pastel colours, full body_.
2. Download it as GLB and save it as `public/sky/models/mascot.glb`.
3. Rebuild.

The site finds the file at build time, scales it to fit, and leaves the slot empty when there's no file. The slots are listed in [models.ts](../../src/sky/lib/models.ts).

Keep the file small (a few MB). Decimating in Blender before saving helps phones.

Models you generate are covered by your Hyper3D plan's terms. Check them before publishing the site.

## Project layout

```
src/
  app/sky/[lang]/    page and layout for /sky/th and /sky/en
  sky/components/
    Scene.tsx        the 3D stage: Sun, Earth, Moon, shadow cones, sky, labels
    shaders.ts       eclipse shadow, Sun surface, shadow cones, sky from the ground
    textures.ts      globe, clouds and Moon, painted at load time
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  sky/lib/
    content.ts       all lesson text, in Thai and English
    keys.ts          scene keys: camera, Moon position, shadows, sky
    space.ts         sizes, distances, eclipse geometry
    models.ts        Hyper3D model slots
    photos.ts        the real photo for each step, with its credit
public/sky/og/       link-preview cards, one per language
public/sky/photos/   real photos beside the steps (credits below)
docs/sky/           demo animation and screenshots for this README
```

## Credits

Thank you to the people whose work this site builds on.

- **Coastlines** come from [Natural Earth](https://www.naturalearthdata.com) (public domain), version 4.1.0. They're packaged as TopoJSON by [world-atlas](https://github.com/topojson/world-atlas) and read with [topojson-client](https://github.com/topojson/topojson-client), both by Mike Bostock (ISC).
- **Fonts** are [Mali](https://fonts.google.com/specimen/Mali) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **Shader noise.** Two short hash functions in [shaders.ts](../../src/sky/components/shaders.ts) follow well-known snippets: `h31` from [Inigo Quilez](https://iquilezles.org) and `hash21` from The Art of Code (Martijn Steinrucken).
- **3D and effects** use [three.js](https://threejs.org), [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [drei](https://github.com/pmndrs/drei) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib). The starfield behind the scene is drei's `Stars`.
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the shaders and painted textures, the illustrations, and the lessons in Thai and English.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/sky/photos/`, and their credits are kept with them in [src/sky/lib/photos.ts](../../src/sky/lib/photos.ts).

| Shown with                            | Photo by              | License                                                        | Source                                                                                                                            |
| ------------------------------------- | --------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| The Sun                               | NASA/SDO/HMI          | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:The_Sun_with_sunspots_(iau1508d).jpg>)                               |
| Earth                                 | NASA/Apollo 17        | Public domain                                                  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg)                                    |
| The Moon                              | Gregory H. Revera     | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg)                                                     |
| The Moon's shadow lands on Earth      | NASA                  | Public domain                                                  | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:The_2024_Eclipse_Umbra_Pictured_from_Space_(iss071e002694).jpg>)     |
| Partial                               | Steve Elliott         | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Partial_Solar_Eclipse_(54420442631).jpg>)                            |
| Diamond ring                          | NASA/Aubrey Gemignani | Public domain                                                  | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:2017_Total_Solar_Eclipse_(NHQ201708210102).jpg>)                     |
| Total                                 | Bernd Thaller         | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Total_Solar_Eclipse_2017_-_Corona_and_Earthlight_(36450742744).jpg>) |
| Annular                               | Kevin Baird           | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Annular_eclipse_%22ring_of_fire%22.jpg)                               |
| Full moon                             | Gregory H. Revera     | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg)                                                     |
| Earth's shadow creeps in              | tonynetone            | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Partial_lunar_eclipse_16_August_2008_(2803835525).jpg>)              |
| Why it turns red                      | Brucewaters           | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Total_Lunar_Eclipse_Totality_-_large_image.jpg)                       |
| Blood moon                            | Brucewaters           | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Total_Lunar_Eclipse_Totality_-_large_image.jpg)                       |
| Go see a real one! (the last section) | Mtj141                | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Solar_eclipse_watch_party.jpg)                                        |
