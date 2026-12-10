# A Plant's Team (ต้นไม้ทำงานเป็นทีม)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on the parts of a plant and what each one does, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/plant (Thai at
[/th](https://kids-science-3d.vercel.app/plant/th), English at
[/en](https://kids-science-3d.vercel.app/plant/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/plant/en">
    <img src="demo.webp" width="800" alt="Scrolling through the glasshouse: the sunflower in its glass-fronted planter, its roots, stem, leaves and flower named, water climbing the stem and food coming down, then the fan blowing while the roots hold on">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Bumble, a round and fuzzy bumblebee, shows you round a sunny glasshouse. Each bench has a plant and an experiment. As you scroll:

- the team: a sunflower grows in a planter with a glass front, so you can see its roots, stem, leaves and flower, and watch water climb up from the roots while food made in the leaves comes down
- roots: a fan blows on the sunflower and its roots hold it steady, and a watering can soaks the soil while the roots take the water in
- the stem: white daisies stand in blue and red water and their petals slowly change colour as the stem carries it up, and a bean in a turning pot bends its stem back towards the light
- leaves: a big leaf takes in sunlight, water and air and makes food, giving out oxygen, and a bean kept in a dark cupboard grows pale and thin next to one in the sun
- flowers, fruit and seeds: Bumble carries pollen from one tomato flower to another, a flower turns into a tomato that ripens from green to red, and a mung bean in a jar puts out a root, then a shoot and its first leaves

Then comes a playground where you pick how much light a bean gets (sun, shade under a net, or a box) and how much water (none, just right, or too much), and watch how it grows, and a short quiz.

How water leaves a plant through its leaves is taught in [A Drop's Journey](../water/README.md), so this lesson does not teach it again.

## Screenshots

<p align="center">
  <img src="screenshots/parts-en.jpg" width="800" alt="The sunflower in its glass-fronted planter, labelled roots, stem, leaves and flower, with Bumble beside it">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the sunny glasshouse with the sunflower in its planter and Bumble beside her label"></td>
    <td width="50%"><img src="screenshots/together.jpg" alt="Blue water drops climbing the sunflower's stem and gold food drops coming down from the leaves, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Bumble</td>
    <td align="center">Passing things along (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/drink-en.jpg" alt="The watering can pouring onto the soil, water drops moving into the roots behind the glass and up the stem"></td>
    <td width="50%"><img src="screenshots/pipe-en.jpg" alt="Daisies standing in blue and red water, their petals turning blue and pink, labelled coloured water and stem"></td>
  </tr>
  <tr>
    <td align="center">Roots drink</td>
    <td align="center">A pipe for water</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/reach.jpg" alt="Sunlight coming in from one side and a bean in a pot bending its stem towards it, in Thai"></td>
    <td width="50%"><img src="screenshots/kitchen-en.jpg" alt="A big leaf with sunlight coming in, water climbing its veins, air going in and oxygen coming out, labelled sunlight, water, air, food and oxygen"></td>
  </tr>
  <tr>
    <td align="center">Reaching for the light (Thai)</td>
    <td align="center">Leaves make food</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/dark.jpg" alt="A green bean in the sun next to a pale, thin bean in an open dark cupboard, in Thai"></td>
    <td width="50%"><img src="screenshots/pollen-en.jpg" alt="Bumble at a tomato flower with pollen on her legs, the second tomato plant beside it, labelled pollen and flower"></td>
  </tr>
  <tr>
    <td align="center">No light, no food (Thai)</td>
    <td align="center">Bees carry pollen</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/fruit.jpg" alt="Red tomatoes on the plant where the flowers were, and a crate with a tomato cut in half to show its seeds, in Thai"></td>
    <td width="50%"><img src="screenshots/sprout.jpg" alt="A mung bean in a jar with a paper towel, its root growing down and its shoot up, in Thai"></td>
  </tr>
  <tr>
    <td align="center">A flower becomes fruit (Thai)</td>
    <td align="center">A seed sprouts (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: shade and just enough water picked, the net parasol over the bean"></td>
    <td width="50%"><img src="screenshots/play-th.jpg" alt="The playground in Thai: a box and too much water picked, the bean pale and yellow in soggy soil"></td>
  </tr>
  <tr>
    <td align="center">Try it yourself</td>
    <td align="center">Try it yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-kitchen.jpg" width="260" alt="The leaf making food, on a phone, in Thai">
</p>

## How it works

- **The glasshouse is built in code** ([stations.ts](../../src/plant/components/stations.ts)). The brick floor, the glass walls, the benches and every plant are made from simple shapes when the page opens, with their textures drawn on a canvas ([textures.ts](../../src/plant/components/textures.ts)). Leaves are bent, curled sheets, stems and roots are tubes that taper, and the sunflower's head has two rings of petals. There are no model files to download.
- **Things grow as the story goes** ([stations.ts](../../src/plant/components/stations.ts)). Each step has a clock. The daisies' petals change colour, the bean's stem bends back to the light, the tomato swells and ripens, and the sprout's root and shoot grow out of the seed. Once a step has played, it stays played when you scroll back.
- **Little drops show what moves** ([parts.ts](../../src/plant/components/parts.ts)). Blue drops are water, gold drops are food, and grey and blue balls are the air going into the leaf and oxygen coming out. Pulsing lines show sunlight.
- **The playground grows a real answer** ([stations.ts](../../src/plant/components/stations.ts)). The bean's height, colour, leaf size and droop all come from the light and water you pick. A net parasol and a cardboard box cast real shadows over the pot.
- **Bumble flies between the stations** ([bee.ts](../../src/plant/components/bee.ts)). She hovers beside each one, out of the way, shrinks in the close views of small things, and at the tomatoes flies from flower to flower with her pollen baskets filling up.
- **Scrolling blends between scene keys** ([keys.ts](../../src/plant/lib/keys.ts)). Each lesson step names a key: where the camera is, where Bumble hovers, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the glasshouse, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Bumble does a spin, the sunflower nods, the fan gives a puff and the watering can pours.

## Project layout

```
src/
  app/plant/[lang]/   page and layout for /plant/th and /plant/en
  plant/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the glasshouse and every station, built in code, and how each one plays
    bee.ts           Bumble: flying between stations and carrying pollen
    parts.ts         leaves, stems, flowers, drops and rays of light
    world.ts         state the render loop shares: the story clock, taps, the playground picks
    textures.ts      bricks, soil, the garden outside, leaves, petals and the net, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  plant/lib/
    content.ts       all lesson text, and the playground's choices, in Thai and English
    i18n.ts          interface text, in Thai and English
    house.ts         where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Pridi](https://fonts.google.com/specimen/Pridi) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the glasshouse, Bumble and the plants, and the lessons in Thai and English. There are no model files to download: the whole glasshouse is built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/plant/photos/`, and their credits are kept with them in [src/plant/lib/photos.ts](../../src/plant/lib/photos.ts).

| Shown with                 | Photo by               | License                                                         | Source                                                                                                      |
| -------------------------- | ---------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Roots drink                | KATHERINE WAGNER-REISS | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Root_caps.jpg)                                  |
| Leaves make food           | Joselodos              | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Green_leaf_with_sunlight.jpg)                   |
| Bees carry pollen          | Leonardo Ré-Jorge      | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pollinating_bee_covered_with_pollen.jpg)        |
| The flower becomes a fruit | Challiyan              | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_flowers_of_a_mango_tree,.jpg)               |
| A seed grows a new plant   | P1898                  | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)        | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Essential_Sprouting2026-06-18mung_beans_03.jpg) |
