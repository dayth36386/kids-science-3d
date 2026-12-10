# Secrets in the Rocks (ความลับในก้อนหิน)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on what rocks are made of, the three kinds of rock, how rocks wear away and pile up in layers, fossils, and the rock cycle, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/rocks (Thai at
[/th](https://kids-science-3d.vercel.app/rocks/th), English at
[/en](https://kids-science-3d.vercel.app/rocks/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/rocks/en">
    <img src="demo.webp" width="800" alt="Scrolling down to the cut face of a block of land: magma glows in a pool under a volcano cut in half, bubbles rise up its pipe, then the view moves on to lava cooling into black basalt columns">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Pip, a round river pebble with a smiling face, hops round a block of the Earth's crust cut out like a slice of cake. Its front is cut away, so you can see what lies underground: a pool of magma under a volcano, granite that cooled slowly, folded rock, and layers of sand and mud with fossils inside.

- what rocks are made of: granite under a magnifying glass, and a tray with one rock of each kind
- rocks made by fire: magma under the volcano, lava cooling into black basalt columns, and granite cooling slowly deep underground
- rocks wear away: a boulder cracked by sun, rain and a tree's roots, a river rolling pebbles round, and sand and mud settling where the river meets the lake
- rocks made in layers: new layers settling on old ones under the lake, and a striped sandstone cliff
- fossils: an ammonite and a dinosaur's bones in the layers, and a dig where a long-necked dinosaur is being uncovered
- rocks that change: rock squeezed and baked into folds beside the magma, a marble quarry, and the whole rock cycle going round the block

Then comes the rock changer: pick a rock (granite, sandstone or limestone) and what happens to it, and see what it becomes and the path it takes round the rock cycle. A short quiz closes the lesson.

The lesson makes small sounds, built in the browser with the Web Audio API: a knock on a rock, magma rumbling, lava sizzling, a rock cracking, a stream over pebbles, mud settling, a brush at the dig and Pip hopping. They only play when you tap something or pick in the rock changer, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/magma-en.jpg" width="800" alt="The volcano cut in half: a glowing pool of magma underground and a pipe of magma rising to the crater">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the whole block of land, with the volcano, mountains, river, lake and cliff on top and the cut face underneath"></td>
    <td width="50%"><img src="screenshots/minerals.jpg" alt="A magnifying glass over a piece of granite, showing its mineral grains, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Pip</td>
    <td align="center">Rocks are made of minerals (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/kinds.jpg" alt="A tray with granite, sandstone and marble, labelled igneous, sedimentary and metamorphic, in Thai"></td>
    <td width="50%"><img src="screenshots/lava.jpg" alt="A lava flow running down the volcano and cooling into black basalt columns, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Three kinds of rock (Thai)</td>
    <td align="center">Lava cools quickly (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/granite.jpg" alt="Speckled granite cooling slowly underground, with granite mountains above, in Thai"></td>
    <td width="50%"><img src="screenshots/weather-en.jpg" alt="A boulder split by a crack, with a tree's root pushing into it and rain falling"></td>
  </tr>
  <tr>
    <td align="center">Cooling slowly underground (Thai)</td>
    <td align="center">Rocks break up</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/river.jpg" alt="Pebbles rolling down a river, in Thai"></td>
    <td width="50%"><img src="screenshots/delta.jpg" alt="Sand and mud settling where the river flows into the lake, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Rivers carry rocks away (Thai)</td>
    <td align="center">Dropped where the river slows (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/layers-en.jpg" alt="Layers of rock under the lake, with new layers settling on top and old ones below"></td>
    <td width="50%"><img src="screenshots/cliff.jpg" alt="A striped sandstone cliff, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Piled up and pressed</td>
    <td align="center">Reading the layers (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/fossil.jpg" alt="An ammonite and a dinosaur's bones in the rock layers, in Thai"></td>
    <td width="50%"><img src="screenshots/dig-en.jpg" alt="A dinosaur skeleton half dug out of the ground, with pegs, string, a brush, a bucket and a tent"></td>
  </tr>
  <tr>
    <td align="center">Buried in the layers (Thai)</td>
    <td align="center">Digging for dinosaurs</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/squeeze.jpg" alt="Folded rock squeezed beside the magma, and a marble quarry above, in Thai"></td>
    <td width="50%"><img src="screenshots/cycle-en.jpg" alt="Arrows going round the whole block: magma to lava, rock wearing away down the river, layers sinking and changing, and melting back into magma"></td>
  </tr>
  <tr>
    <td align="center">Squeezed and baked (Thai)</td>
    <td align="center">The rock cycle</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/play-en.jpg" width="800" alt="The rock changer in English: granite picked and squeezed and baked deep down, becoming gneiss, a metamorphic rock, with arrows along its path">
</p>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-magma.jpg" width="260" alt="The magma under the volcano, on a phone, in Thai">
</p>

## How it works

- **One block of land holds the whole lesson** ([room.ts](../../src/rocks/lib/room.ts)). The ground is worked out from a few shapes added together: a volcano cut in half by the front edge, granite mountains, a flat-topped cliff, a lake bed, a river channel and a quarry pit. Everything on the block stands on that same ground.
- **The cut face is a picture painted when the page opens** ([textures.ts](../../src/rocks/components/textures.ts)). Sheets of old lava inside the volcano, the magma and its pipe, the speckled granite, the folded rock and the layers under the lake are drawn on a canvas that fits the block's outline exactly. The magma is drawn a second time on its own, so it glows.
- **The rocks are painted too.** Granite, basalt, sandstone, limestone, gneiss, quartzite and marble each have their own pattern, wrapped round a lumpy ball.
- **Things move to show what happens.** Bubbles of magma rise up the pipe, lava glows and crusts over, the boulder splits as a root pushes in, pebbles roll down the river, mud drifts out and sinks, new layers settle on top, and arrows go round the rock cycle.
- **The block is built in code** ([stations.ts](../../src/rocks/components/stations.ts), [land.ts](../../src/rocks/components/land.ts)). The volcano, the basalt columns, the boulder, the dinosaur skeletons, the ammonite, the dig and the rest are made from simple shapes. There are no model files to download.
- **Small sounds, made on the spot** ([audio.ts](../../src/rocks/lib/audio.ts)). A sound plays only after a tap or a pick.
- **Scrolling blends between scene keys** ([keys.ts](../../src/rocks/lib/keys.ts)). Each lesson step names a key: where the camera is, where Pip sits, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the block, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap the volcano or the magma to make it rumble, the lava, the basalt, the boulder to crack it, the river, the layers, the fossils, the dig to brush it, the marble, the rocks on the tray, or Pip for a spinning jump.

## Project layout

```
src/
  app/rocks/[lang]/  page and layout for /rocks/th and /rocks/en
  rocks/components/
    Scene.tsx        the 3D stage: the Sun, the camera, the scroll director, taps, labels
    land.ts          the ground, the cut face and the other sides, the lake, the river, trees, the stand, the sky
    stations.ts      every station and how each one behaves
    guide.ts         Pip the pebble: hopping between stations
    parts.ts         shapes, glows, and the arrows and dots that show things moving
    world.ts         state the render loop shares: the story, taps
    textures.ts      the rocks, the cut face, the lava, the river and Pip's face, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  rocks/lib/
    content.ts       all lesson text, and the rock changer's rules, in Thai and English
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          the shape of the land, and where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Kanit](https://fonts.google.com/specimen/Kanit) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the block of land, Pip and the rocks, the sounds, and the lessons in Thai and English. There are no model files or sound files to download: the 3D world is all built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/rocks/photos/`, and their credits are kept with them in [src/rocks/lib/photos.ts](../../src/rocks/lib/photos.ts).

| Shown with                 | Photo by                       | License                                                        | Source                                                                                                                                                                                                |
| -------------------------- | ------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rocks are made of minerals | James St. John                 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:%22Columbia_Pink_Granite%22_(porphyritic_granite,_Conway_Granite,_Jurassic;_east_of_Tinkerville,_New_Hampshire,_USA)_(14618798910).jpg>) |
| Lava cools quickly         | Brocken Inaglory               | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:P%C4%81hoehoe_Lava_flow.JPG)                                                                                                              |
| Cooling slowly underground | Vyacheslav Argenberg           | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hampi,_India,_Rocky_landscape_of_Hampi,_Granite_rocks_of_Matanga_Hill.jpg)                                                                |
| Piled up and pressed       | Gottfried Hoffmann             | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Balearen,_Ibiza-Westk%C3%BCste,_Wanderung_Cala_Codola_geologische_Verwerfungen_-_panoramio.jpg)                                           |
| Buried in the layers       | Michael Rowe                   | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ammonite_fossil_3.jpg)                                                                                                                    |
| Squeezed and baked         | Yann; edited by King of Hearts | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Taj_Mahal,_Agra,_India_edit2.jpg)                                                                                                         |
