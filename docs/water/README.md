# A Drop's Journey (การเดินทางของหยดน้ำ)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on the water cycle, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/water (Thai at
[/th](https://kids-science-3d.vercel.app/water/th), English at
[/en](https://kids-science-3d.vercel.app/water/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/water/en">
    <img src="demo.webp" width="800" alt="Scrolling through the lessons: Drip in the sea, vapour rising to the cloud, rain on the mountains, the river running past the city, groundwater on the island's cut face, and arrows round the whole cycle">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Drip, a little drop of water, travels round a floating island on a bright, sunny day. The island has a sea with coral and fish, limestone mountains, a forest, a waterfall, and a small city on the river plain. As you scroll, Drip goes through:

- the sea, and the three forms of water
- evaporation from the sea and transpiration from the forest
- condensation into a cloud, and rain
- runoff down the mountain and off the city's roofs and roads, the waterfall, the river past the city and the mangroves
- soaking into the ground and the groundwater layer, seen on the island's cut face, and why paved cities flood while parks and trees help water soak in
- the whole cycle, round and round

Then comes a picture of all Earth's water as 100 drops, a playground where you set the Sun's heat and watch the cloud fill up until it rains, and a short quiz.

## Screenshots

<p align="center">
  <img src="screenshots/loop.jpg" width="800" alt="The floating island on a bright day, with arrows round the whole water cycle: vapour rising from the sea, rain from the cloud, and the river running past the city back to the sea">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the island with its glass-sided sea, waterfall, city and a white cloud"></td>
    <td width="50%"><img src="screenshots/rain.jpg" alt="A dark grey cloud raining on the mountains above the city, with Drip falling in the rain"></td>
  </tr>
  <tr>
    <td align="center">The island</td>
    <td align="center">Rain on the mountains (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/river-en.jpg" alt="The river winding past the city to the mangroves and the sea, with labels for the river, the city and the mangroves"></td>
    <td width="50%"><img src="screenshots/soak.jpg" alt="Drip soaking down through the soil under the city, seen on the island's cut face"></td>
  </tr>
  <tr>
    <td align="center">River to the sea</td>
    <td align="center">Soaking into the ground (Thai)</td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="screenshots/play-th.jpg" width="50%" alt="The playground in Thai, with the heat slider and the cloud meter"></td>
  </tr>
  <tr>
    <td colspan="2" align="center">Be the Sun (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-states.jpg" width="260" alt="Drip with an ice cube and a puff of vapour, showing the three forms of water, on a phone">
</p>

## How it works

- **One height function shapes the whole island** ([island.ts](../../src/water/lib/island.ts)): seabed, beach, the green hill, the limestone towers, the waterfall pool and the river channel. Trees, streams, labels and shaders all read the same function, so everything sits where it should.
- **The city is laid out on the same map.** A `cityness` field marks the flat land beside the river. It is cut into blocks, and a small hash picks which blocks are parks. The terrain shader paints roads, pavements and parks from the same grid and the same hash, so the buildings, park trees and streets line up. Taller buildings gather downtown, and some roofs have blue water tanks.
- **The sea is see-through at the cut.** The sea surface, the glass side and the seabed share a height map, so you see coral and fish under the waves. The soil, rock and the glinting groundwater layer are drawn on the cut face by a shader ([shaders.ts](../../src/water/components/shaders.ts)).
- **Streams find their own way down.** Little streams start on the slopes and walk downhill until they reach the river or the sea.
- **Scrolling blends between scene keys** ([keys.ts](../../src/water/lib/keys.ts)). Each lesson step names a key: camera, where Drip is, how hot the Sun is, how grown and grey the cloud is, rain, runoff and so on. [ScrollDirector](../../src/water/components/ScrollDirector.tsx) maps scroll position to keys.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the island, and on an upright one (a phone or a tablet held upright) it sits below. The camera measures the space left between the header and the text and frames the island in it. Each label sits by what it names, but slides to the nearest clear spot when text, the header or another label is in the way, and fades out if there isn't one.
- **The playground runs a tiny weather model**: heat lifts water into the cloud, a full cloud rains until it is light again, and the river swells while it rains.

## Project layout

```
src/
  app/water/[lang]/    page and layout for /water/th and /water/en
  water/components/
    Scene.tsx        the 3D stage: island, city, sea, reef, plants, water, clouds, rain, Drip, labels
    shaders.ts       sky, sea, glass side, cut face, streets, buildings, streams, clouds, rain, vapour
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  water/lib/
    content.ts       all lesson text, in Thai and English
    i18n.ts          interface text, in Thai and English
    island.ts        the island's shape, river, waterfall, city grid and cloud positions
    keys.ts          scene keys
    photos.ts        the real photo for each step, with its credit
    timeline.ts      state shared between the page and the render loop
public/water/photos/ real photos beside the steps (credits below)
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Itim](https://fonts.google.com/specimen/Itim) by Cadson Demak and [Noto Sans Thai Looped](https://fonts.google.com/noto/specimen/Noto+Sans+Thai+Looped) by Google. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the island, the city and their shaders, Drip, and the lessons in Thai and English. There are no model files to download: the whole island is built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/water/photos/`, and their credits are kept with them in [src/water/lib/photos.ts](../../src/water/lib/photos.ts).

| Shown with               | Photo by             | License                                                          | Source                                                                                                                                                                                                                                       |
| ------------------------ | -------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Most water is in the sea | Vyacheslav Argenberg | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)         | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Koh_Lipe_(island),_Sandy_beach,_Thailand.jpg>)                                                                                                                                  |
| Water has three forms    | Cleiton Andrade      | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ice_cubes_on_water.jpg)                                                                                                                                                          |
| Evaporation              | el cajon yacht club  | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)         | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Laundry_hanging_to_dry_in_the_sun_P1010175.jpg)                                                                                                                                  |
| Condensation             | Yinan Chen           | Public domain                                                    | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gfp-grass-with-morning-dew.jpg)                                                                                                                                                  |
| The cloud fills up       | Arnold Paul          | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5)   | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Cloud_cumulonimbus_at_baltic_sea(1).jpg>)                                                                                                                                       |
| Precipitation            | M.Chanya Pun         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)   | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ok_Thalu_mountain_in_heavy_rain.jpg)                                                                                                                                             |
| Runoff                   | Retired electrician  | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Moscow,_surface_runoff_drain_after_rain,_Apr_2026_01.jpg)                                                                                                                        |
| The waterfall            | Drimascus            | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Erawan_waterfall.JPG)                                                                                                                                                            |
| River to the sea         | Adbar                | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)   | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lielupe_Baltic_Sea_aerial.jpg)                                                                                                                                                   |
| Groundwater              | คณพร                 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0)         | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AA%E0%B8%B9%E0%B8%9A%E0%B8%97%E0%B8%94%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%94%E0%B8%B2%E0%B8%A5.jpg) |
