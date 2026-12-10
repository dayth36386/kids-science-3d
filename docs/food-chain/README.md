# Who Eats Whom? (ใครกินใคร)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on food chains, food webs, decomposers and how animals fit where they live, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/food-chain (Thai at
[/th](https://kids-science-3d.vercel.app/food-chain/th), English at
[/en](https://kids-science-3d.vercel.app/food-chain/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/food-chain/en">
    <img src="demo.webp" width="800" alt="Scrolling into the meadow: the sun shining on the grass, then orange arrows joining the grass, the grasshopper, the frog, the snake on its rock and the hawk on its post">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Zip, a small blue dragonfly, shows you round a field beside the rice paddies. As you scroll:

- a food chain: the sun shines on the grass, which makes its own food, then arrows join the grass to a grasshopper, a frog, a snake on a warm rock and a hawk on a fence post
- who eats what: a water buffalo grazes, a frog snaps up a fly with its tongue, and a hen pecks at both rice grains and an earthworm
- decomposers: mushrooms come up on a fallen log, the leaves round it rot into dark soil, and nutrients travel through the soil to feed a young tree
- a food web: in the rice paddy, grasshoppers and a mouse eat the rice, frogs eat the grasshoppers, and the snake and the hawk eat more than one thing. Take the frogs away and the grasshoppers spread and eat the rice
- animals at home: a fish breathes through its gills and a duck paddles with webbed feet in the pond, and a moth on bark and a green grasshopper on grass are hard to spot

Then comes a playground where you take one animal out of the paddy (none, the grasshoppers, the frogs or the snake) and see what happens to the others and to the rice, and a short quiz.

How a leaf makes food is taught in [A Plant's Team](../plant/README.md), and how animals are born and grow up is in [Round and Round We Grow](../life/README.md), so this lesson does not teach them again.

## Screenshots

<p align="center">
  <img src="screenshots/chain-en.jpg" width="800" alt="The meadow food chain in English: arrows from the grass to the grasshopper, the frog, the snake and the hawk, each labelled">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the meadow with the hawk on its post, the snake's rock and Zip by her label"></td>
    <td width="50%"><img src="screenshots/sun.jpg" alt="Sunlight coming down onto the grass, labelled sun and producer, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Zip</td>
    <td align="center">Plants make food (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/herb.jpg" alt="A water buffalo grazing long grass, labelled plant-eater, in Thai"></td>
    <td width="50%"><img src="screenshots/meat-en.jpg" alt="A frog on a stone by a puddle with a fly over the water, labelled meat-eater"></td>
  </tr>
  <tr>
    <td align="center">Plant-eaters (Thai)</td>
    <td align="center">Meat-eaters</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/both.jpg" alt="A hen pecking at rice grains next to an earthworm, labelled eats both, in Thai"></td>
    <td width="50%"><img src="screenshots/rot-en.jpg" alt="Mushrooms on a fallen log and rotting leaves turning to dark soil, labelled decomposer"></td>
  </tr>
  <tr>
    <td align="center">Eating both (Thai)</td>
    <td align="center">Decomposers</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/loop.jpg" alt="Purple nutrient dots moving through the soil from the log to a young tree, in Thai"></td>
    <td width="50%"><img src="screenshots/web-en.jpg" alt="The rice paddy with arrows from the rice to the grasshoppers and the mouse, and on to the frogs, the snake and the hawk"></td>
  </tr>
  <tr>
    <td align="center">Back to the soil (Thai)</td>
    <td align="center">A food web</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/balance.jpg" alt="The paddy without frogs: many grasshoppers and short, yellow rice, in Thai"></td>
    <td width="50%"><img src="screenshots/pond-en.jpg" alt="A duck paddling and a fish swimming in the pond, labelled gills and webbed feet"></td>
  </tr>
  <tr>
    <td align="center">If the frogs were gone (Thai)</td>
    <td align="center">Living in water</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/hide.jpg" alt="A moth flat on tree bark and a green grasshopper on a blade of grass, in Thai"></td>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: the frogs taken away, the grasshoppers spreading over yellow rice"></td>
  </tr>
  <tr>
    <td align="center">Hiding in plain sight (Thai)</td>
    <td align="center">Try it yourself</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-web.jpg" width="260" alt="The rice paddy food web, on a phone, in Thai">
</p>

## How it works

- **The field is built in code** ([stations.ts](../../src/food-chain/components/stations.ts)). The meadow, the trees, the pond and the paddy are made from simple shapes when the page opens, with textures drawn on a canvas ([textures.ts](../../src/food-chain/components/textures.ts)). Every animal is put together from rounded shapes and tapering tubes ([animals.ts](../../src/food-chain/components/animals.ts)). There are no model files to download.
- **Arrows show who eats whom.** Each arrow points from the food to the eater and grows in one link at a time, so the chain builds up as you read.
- **The paddy counts its animals** ([content.ts](../../src/food-chain/lib/content.ts)). Each choice in the playground sets how many grasshoppers, frogs and snakes live there and how healthy the rice is. The grasshoppers and frogs are drawn many at once, so they can come and go smoothly.
- **Things change as the story goes.** Each step has a clock. Mushrooms grow, leaves shrink and darken, the soil spreads and the young tree grows. Once a step has played, it stays played when you scroll back.
- **Zip flies between the stations** ([guide.ts](../../src/food-chain/components/guide.ts)). She hovers beside each one, out of the way, and shrinks in the close views of small animals.
- **Scrolling blends between scene keys** ([keys.ts](../../src/food-chain/lib/keys.ts)). Each lesson step names a key: where the camera is, where Zip hovers, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the field, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Zip does a spin, the frogs hop, the hen pecks, the buffalo nods and the hawk looks round.

## Project layout

```
src/
  app/food-chain/[lang]/  page and layout for /food-chain/th and /food-chain/en
  food-chain/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the field and every station, built in code, and how each one plays
    animals.ts       the grasshopper, frog, snake, hawk, buffalo, hen, worm, mouse, fish, duck, moth and mushrooms
    guide.ts         Zip: flying between stations
    parts.ts         shapes, leaves, stems, drops and lines
    world.ts         state the render loop shares: the story clock, taps, the playground pick
    textures.ts      the meadow, the hills far away, bark, mud and ripples, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  food-chain/lib/
    content.ts       all lesson text, and the playground's choices, in Thai and English
    i18n.ts          interface text, in Thai and English
    field.ts         where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Kodchasan](https://fonts.google.com/specimen/Kodchasan) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the field, Zip and the animals, and the lessons in Thai and English. There are no model files to download: the whole field is built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/food-chain/photos/`, and their credits are kept with them in [src/food-chain/lib/photos.ts](../../src/food-chain/lib/photos.ts).

| Shown with            | Photo by              | License                                                        | Source                                                                                                                                        |
| --------------------- | --------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Plant eaters          | Zeynel Cebeci         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bubalus_bubalis_-_Water_buffalo_01.jpg)                                           |
| Meat eaters           | Brian Gratwicke       | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Leptophis_ahaetulla_Snake_Eating_a_Frog_(Craugastor_gollmeri).jpg>)              |
| Eaters of both        | GerifalteDelSabana    | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Crow_eating_and_slobbering_on_dead_fish.jpg)                                      |
| Mushrooms and mould   | National Park Service | Public domain                                                  | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Mushrooms_growing_on_a_decaying_log_(c38034ff-a26d-4099-9c65-5b8cfa02e9d6).jpg>) |
| Living in water       | Marie-Lan Nguyen      | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pelophylax_ridibundus_JdP_2013-06-16.jpg)                                         |
| Hiding in plain sight | Pavel Kirillov        | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Moss-camouflaged_stick_insect_Parobrimus_sp._(14631766289).jpg>)                 |
