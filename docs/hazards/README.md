# Staying Safe When Nature Strikes (รู้ทันภัยธรรมชาติ)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on floods, landslides, earthquakes, tsunamis and storms: how each one happens, and what to do to stay safe. It comes in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/hazards (Thai at
[/th](https://kids-science-3d.vercel.app/hazards/th), English at
[/en](https://kids-science-3d.vercel.app/hazards/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/hazards/en">
    <img src="demo.webp" width="800" alt="Scrolling down to the cut face of a block of land: rock slips along a crack under the village and rings of shaking spread out, then the view moves on to a tsunami running up the beach towards a warning tower and a hill">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Tao, a small green turtle, walks round a block of land cut out like a slice of cake. On top are a hill with forest and a bare farm slope, a village by a river, a two-storey school and its field, a lone tall tree, a beach and the sea, and a small hill by the beach with a shelter on top. The front is cut away, so you can see what lies underground: soil soaking up rain on the hill, a crack in the rock (a fault) under the village, and the sea's plate sliding under the land.

- getting ready: the five hazards on the block, and an emergency bag with water, a torch, a whistle, a radio and a first-aid kit
- floods: the river rising over its banks, a Thai house on stilts, and going upstairs, away from the water and the electricity
- landslides: rain soaking into the soil on a slope with no trees left, then the slope sliding down, and moving out of its way to the side
- earthquakes: rock slipping along the fault and rings of shaking spreading out, then drop, cover and hold on under a school desk
- tsunamis: an earthquake under the sea lifting the sea floor, then the sea pulling back and the wave running up the beach, and running uphill
- storms: lightning striking the tall tree while Tao shelters inside, and a strong wind blowing a power line down

Then comes the safety drill: pick a hazard, then pick one of three things Tao could do. A safe choice sends Tao to safety, and a dangerous one explains why it's dangerous. A short quiz closes the lesson.

The lesson makes small sounds, built in the browser with the Web Audio API: rain, a river, a rumbling landslide, an earthquake, a wave, a siren, a whistle, thunder, wind and Tao hopping. They only play when you tap something or pick in the drill, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/plates-en.jpg" width="800" alt="The cut face under the village: rock slipping along a crack, with red arrows showing which way each side moves">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the whole block of land, with the hill, the village, the river, the school, the beach and the sea on top and the cut face underneath"></td>
    <td width="50%"><img src="screenshots/hazards.jpg" alt="The whole block with labels for floods, landslides, earthquakes and storms, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Tao</td>
    <td align="center">Five kinds of natural hazard (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/bag-en.jpg" alt="An emergency bag with water, a torch, a whistle, a radio and a first-aid kit laid out on a mat"></td>
    <td width="50%"><img src="screenshots/flood-en.jpg" alt="Muddy floodwater over the village, with a house on stilts standing above it"></td>
  </tr>
  <tr>
    <td align="center">An emergency bag</td>
    <td align="center">The river overflows</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/upstairs.jpg" alt="Tao upstairs in the school while floodwater fills the yard, in Thai"></td>
    <td width="50%"><img src="screenshots/slope.jpg" alt="Rain soaking into the soil on the hill, seen in the cut, with a forest on one side and a bare farm slope on the other, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Go upstairs (Thai)</td>
    <td align="center">Soaked soil on a bare slope (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/slide.jpg" alt="The bare slope sliding down the hill in a tongue of mud, in Thai"></td>
    <td width="50%"><img src="screenshots/drop.jpg" alt="Tao hiding under a desk inside the school, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Get out of its way (Thai)</td>
    <td align="center">Drop, cover, hold on (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/sea-quake.jpg" alt="Rings of shaking spreading from where the sea's plate slips under the land, in Thai"></td>
    <td width="50%"><img src="screenshots/wave-en.jpg" alt="A tsunami running up the beach past the warning tower, with Tao on the high ground"></td>
  </tr>
  <tr>
    <td align="center">An earthquake under the sea (Thai)</td>
    <td align="center">Run uphill</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/lightning-en.jpg" alt="A dark storm over the field, with the lone tall tree and Tao sheltering inside the school"></td>
    <td width="50%"><img src="screenshots/gale.jpg" alt="A strong wind blowing a power pole over, its wire lying on the ground, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Thunder and lightning</td>
    <td align="center">Strong winds (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/play-en.jpg" width="800" alt="The safety drill in English: tsunami picked, and following the signs to high ground chosen, with the answer marked safe">
</p>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-quake.jpg" width="260" alt="Rock slipping along the fault, on a phone, in Thai">
</p>

## How it works

- **One block of land holds the whole lesson** ([room.ts](../../src/hazards/lib/room.ts)). The ground is worked out from a few shapes added together: a hill cut in half by the front edge, a river channel, a beach sloping into the sea, a small hill by the beach and the scar where the slope slides. Everything on the block stands on that same ground.
- **The cut face is a picture painted when the page opens** ([textures.ts](../../src/hazards/components/textures.ts)). The soil and rock under the hill, the layers broken by the fault, and the sea's plate diving under the land are drawn on a canvas that fits the block's outline exactly.
- **Each hazard runs on its own clock** ([stations.ts](../../src/hazards/components/stations.ts)). Once you reach it, it plays and plays again. Rain falls harder and the sky darkens, floodwater rises round the village, the slope slides, the ground and the camera shake while rings spread out, the sea pulls back before the wave comes in, and lightning lights up the whole block.
- **The block is built in code** ([stations.ts](../../src/hazards/components/stations.ts), [land.ts](../../src/hazards/components/land.ts)). The houses, the school and its desks, the bag, the warning tower, the palms and the rest are made from simple shapes. There are no model files to download.
- **Small sounds, made on the spot** ([audio.ts](../../src/hazards/lib/audio.ts)). A sound plays only after a tap or a pick.
- **Scrolling blends between scene keys** ([keys.ts](../../src/hazards/lib/keys.ts)). Each lesson step names a key: where the camera is, where Tao sits, how much rain, floodwater, wind and dark there is, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the block, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap the river or the floodwater, the hill to make it rumble, the school or the fault to make it shake, the sea, the warning tower to sound it, the whistle, the tall tree for a flash of lightning, the palms, or Tao for a hop.

## Project layout

```
src/
  app/hazards/[lang]/  page and layout for /hazards/th and /hazards/en
  hazards/components/
    Scene.tsx        the 3D stage: the Sun and the storm light, the camera and its shaking, taps, labels
    land.ts          the ground, the cut face and the other sides, the river, trees, the sky, clouds and rain
    stations.ts      every station, and each hazard's clock
    guide.ts         Tao the turtle: walking between stations and tucking in when the ground shakes
    parts.ts         shapes, glows, and the arrows and dots that show things moving
    world.ts         state the render loop shares: the story, the weather, taps
    textures.ts      the cut face, the river, the floodwater, Tao's shell and the signs, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  hazards/lib/
    content.ts       all lesson text, and the safety drill's choices, in Thai and English
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          the shape of the land, and where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Prompt](https://fonts.google.com/specimen/Prompt) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the block of land, Tao, the sounds, and the lessons in Thai and English. There are no model files or sound files to download: the 3D world is all built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/hazards/photos/`, and their credits are kept with them in [src/hazards/lib/photos.ts](../../src/hazards/lib/photos.ts).

| Shown with                   | Photo by                        | License                                                         | Source                                                                                                                                                                               |
| ---------------------------- | ------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| An emergency bag             | ABORISADEADETONA                | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Standard_First_Aid_Kit_and_Essential_Emergency_Medical_Supplies_01.jpg)                                                  |
| The river overflows          | Donavanik                       | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2011_Thailand_Floods_03.jpg)                                                                                             |
| Soaked soil on a steep slope | USGS                            | Public domain                                                   | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Mud_Creek_Landslide_(southeast_of_Gorda,_California,_USA).jpg>)                                                         |
| Rock slips underground       | Office of the President, Taiwan | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)        | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rescue_workers_near_the_semi-collapsed_ten-story_Uranus_Building_on_Xuanyuan_Road_after_the_2024_Hualien_earthquake.jpg) |
| Sea pulls back? Run uphill   | Alexander Klink                 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)        | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tsunami_Evacuation_Route_Sign_Thailand.jpg)                                                                              |
| Thunder and lightning        | C. Clark, NOAA                  | Public domain                                                   | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lightning_NOAA.jpg)                                                                                                      |
