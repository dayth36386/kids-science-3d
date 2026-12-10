# Magnet Fair (แม่เหล็กหรรษา)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on magnets, their poles, the field you can't see and the compass, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/magnet (Thai at
[/th](https://kids-science-3d.vercel.app/magnet/th), English at
[/en](https://kids-science-3d.vercel.app/magnet/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/magnet/en">
    <img src="demo.webp" width="800" alt="Scrolling into a Thai temple fair at dusk, down to a paddling pool where a magnet on a fishing line lifts a fish by its iron ring, then along to a tray where the iron things jump up to the magnet and the rest stay put">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Mag, a horseshoe magnet with a red north pole and a blue south pole, shows you round a temple fair late in the afternoon, with tents, string lights, a Ferris wheel and a chedi behind. Each stall shows one idea. As you scroll:

- what magnets pick up: a magnet on a fishing line lifts toy fish by the iron rings on their mouths, then a magnet sweeps a tray of everyday things and only the iron ones jump up; the drink can stays, because it is aluminium
- two poles: a bar magnet dipped in paper clips comes out with bunches at both ends and hardly any in the middle, and two toy cars with magnets roll together when N faces S and push apart when N faces N
- a force you can't see: iron filings on a sheet of paper line up from N round to S and show the magnetic field, and a clip in a glass of water follows a magnet up the outside of the glass
- the compass: a bar magnet hanging on a string turns until its N pole faces north, next to a compass, and then the Earth turns out to be a giant magnet with its own field
- magnets around us: the hidden magnet strip in a fridge door, fridge magnets, and a crane with an electromagnet that lifts the steel cans out of a heap and leaves the aluminium ones

Then comes a playground where the class picks something from the tray, guesses whether it will stick, and lets the magnet down to see, a short quiz, and a magnet hunt to do in the classroom.

Pushes, pulls and gravity are taught in [Push, Pull, Slide](../force/README.md), so this lesson goes deeper into magnets instead.

## Screenshots

<p align="center">
  <img src="screenshots/sort-en.jpg" width="800" alt="The testing tray on a checked tablecloth: the magnet has lifted the nail, the clip and the bottle cap into the basket, and the drink can is labelled aluminium">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the temple fair with its tents, string lights, Ferris wheel and chedi, and the heading Stick together or push apart?"></td>
    <td width="50%"><img src="screenshots/fish-en.jpg" alt="A paddling pool of toy fish, with a magnet on a fishing line lifting one fish by the iron ring on its mouth"></td>
  </tr>
  <tr>
    <td align="center">Welcome to the fair</td>
    <td align="center">Magnet fishing</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/ends-en.jpg" alt="A red and blue bar magnet lifted out of a pile of paper clips, with bunches of clips hanging from both poles"></td>
    <td width="50%"><img src="screenshots/push.jpg" alt="Two toy cars carrying magnets on a wooden track, rolling together, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Strongest at the poles</td>
    <td align="center">Opposites pull, sames push (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/filings-en.jpg" alt="Iron filings on a sheet of paper lined up in curves round a bar magnet, labelled magnetic field"></td>
    <td width="50%"><img src="screenshots/through.jpg" alt="A paper clip inside a glass of water following a magnet up the outside of the glass, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Iron dust draws the lines</td>
    <td align="center">Pulling through glass and water (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/north.jpg" alt="A bar magnet hanging on a string beside a compass, both pointing north, in Thai"></td>
    <td width="50%"><img src="screenshots/earth-en.jpg" alt="A see-through globe with a giant bar magnet inside it and field lines looping round the Earth"></td>
  </tr>
  <tr>
    <td align="center">A magnet that finds north (Thai)</td>
    <td align="center">The Earth is a giant magnet</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/home.jpg" alt="A drinks fridge at a stall, labelled with the magnet strip in its door seal and the fridge magnets on its side, in Thai"></td>
    <td width="50%"><img src="screenshots/crane.jpg" alt="A yellow crane lifting a heap of steel cans with its electromagnet while the aluminium cans stay on the ground, in Thai"></td>
  </tr>
  <tr>
    <td align="center">In your home (Thai)</td>
    <td align="center">A crane with a magnet (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: the drink can picked and tested, and the result says it doesn't stick because it is aluminium"></td>
    <td width="50%"><img src="screenshots/play-th.jpg" alt="The playground in Thai: the paper clip picked and tested, and the magnet has picked it up"></td>
  </tr>
  <tr>
    <td align="center">Guess, then test</td>
    <td align="center">Guess, then test (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-push.jpg" width="260" alt="The two toy cars with magnets, on a phone, in Thai">
</p>

## How it works

- **The fair is built in code** ([fairground.ts](../../src/magnet/components/fairground.ts)). The sky, the rain trees, the tents, the string lights, the Ferris wheel and the chedis are made from simple shapes when the page opens, with their textures drawn on a canvas ([textures.ts](../../src/magnet/components/textures.ts)). There are no model files to download.
- **Every stall is a small working model** ([stations.ts](../../src/magnet/components/stations.ts)). The fishing line, the tray, the clips, the cars, the filings, the glass, the hanging magnet, the globe, the fridge and the crane each have their own part, and each moves only while its step is on screen.
- **The filings follow a real field** ([stations.ts](../../src/magnet/components/stations.ts)). The field of the bar magnet is worked out from its two poles, and each filing is turned to lie along it, so the curves on the paper and the loops round the globe are the real shape.
- **The tray knows what sticks** ([content.ts](../../src/magnet/lib/content.ts)). Each thing on it says whether it is iron and why, and the magnet lifts only those. In the playground the class picks one, says what they think, and then the magnet comes down to test it.
- **Mag floats beside each stall** ([mag.ts](../../src/magnet/components/mag.ts)). The horseshoe has its north pole painted red and its south pole blue, like a school magnet, and springs from place to place as you scroll.
- **Scrolling blends between scene keys** ([keys.ts](../../src/magnet/lib/keys.ts)). Each lesson step names a key: where the camera is, which stall is working, which labels show, and where Mag floats.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the fair, and on an upright one it sits below. The camera frames each stall in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Mag boings, the fish splash, things on the tray clink if they are iron and knock if they are not, the compass whirrs and the crane hums.

## Project layout

```
src/
  app/magnet/[lang]/  page and layout for /magnet/th and /magnet/en
  magnet/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    fairground.ts    the sky, trees, tents, string lights, Ferris wheel and chedis
    stations.ts      the stalls: fishing pool, tray, poles, filings, compass, fridge and crane
    mag.ts           Mag the horseshoe magnet
    parts.ts         shared shapes
    world.ts         state the render loop shares: taps and the reduced-motion setting
    textures.ts      grass, tablecloths, the magnet's paint, the compass card and the globe, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  magnet/lib/
    content.ts       all lesson text, and the things on the tray, in Thai and English
    i18n.ts          interface text, in Thai and English
    fair.ts          where each stall stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    audio.ts         the sounds for taps: a splash, a clink, a knock, a hum
    photos.ts        the real photo for each step, with its credit
```

## Facts, and where they come from

The lesson follows the Thai primary-school science curriculum (IPST) for magnets in Grade 3: what magnets attract, the two poles, like poles pushing and unlike poles pulling, magnetic force acting without touching, and the compass. The Earth's field comes from moving molten iron in its outer core. For teachers, the lesson notes that the Earth's magnetic pole near the geographic North Pole is in fact a south pole, which is why a magnet's N pole is pulled towards it.

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Pattaya](https://fonts.google.com/specimen/Pattaya) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the fair, the stalls, Mag, the sounds, and the lessons in Thai and English. There are no model files to download: the whole fair is built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/magnet/photos/`, and their credits are kept with them in [src/magnet/lib/photos.ts](../../src/magnet/lib/photos.ts).

| Shown with                      | Photo by                              | License                                                        | Source                                                                                                                                                                                                                                                                       |
| ------------------------------- | ------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Magnet fishing                  | Andre Medina, U.S. Air Force          | Public domain                                                  | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Purple_Palooza_2026-_Misawa_AB_celebrates_strength_of_military_families_(9659069).jpg>)                                                                                                                         |
| Sticks or not?                  | James St. John                        | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Lodestone_(Magnet_Cove_Complex,_mid-Cretaceous,_96-102_Ma;_Magnet_Cove,_Arkansas,_USA)_4.jpg>)                                                                                                                  |
| Strongest at the poles          | Maciej J. Mrowinski                   | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Horseshoe_magnet_metal_shavings.jpg)                                                                                                                                                                             |
| Opposites pull, sames push      | MikeRun, Vera Wurmsdobler             | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bar-magnets-repelling-iron-filings-max.jpg)                                                                                                                                                                      |
| Iron dust draws the lines       | Maciej J. Mrowinski                   | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Metal_shavings_around_bar_magnet_(close-up).jpg>)                                                                                                                                                               |
| Pulling through glass and water | U.S. Marine Corps                     | Public domain                                                  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:USMC-100522-M-1298M-110.jpg)                                                                                                                                                                                     |
| A magnet that finds north       | Evan-Amos                             | Public domain                                                  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Plastic-compass.jpg)                                                                                                                                                                                             |
| The Earth is a giant magnet     | Joshua Strang, U.S. Air Force         | Public domain                                                  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Aurora_borealis_over_Eielson_Air_Force_Base,_Alaska.jpg)                                                                                                                                                         |
| In your home                    | Rumensz                               | Public domain                                                  | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Refrigerator_magnets_1.JPG)                                                                                                                                                                                      |
| A crane with a magnet           | Alfred T. Palmer, Library of Congress | Public domain                                                  | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Back_into_production_go_these_carloads_of_scrap_metal,_Allegheny_Ludlum_Steel(e)_Corp.,_Brackenridge,_Pa._The_melting_of_alloy_steels_for_defense_work_requires_that_steel_mill_scrapyards_LCCN2017878222.tif>) |
