# Every Breath, Every Beat (ลมหายใจกับหัวใจ)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on breathing, the heart and the blood's two loops, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/breath (Thai at
[/th](https://kids-science-3d.vercel.app/breath/th), English at
[/en](https://kids-science-3d.vercel.app/breath/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/breath/en">
    <img src="demo.webp" width="800" alt="Scrolling across the school field to the see-through statue: air going in at the nose, down the windpipe and into the branching airways, then the lungs filling as the diaphragm pulls down">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Rosy, a red blood cell with a smile and a bubble of oxygen, shows you round a school field. In the middle stands a giant see-through statue of a child, with a stand of air sacs and a big model heart beside it. As you scroll:

- the way air goes in: air comes in at the nose, where hairs and mucus catch the dust, then goes down the windpipe and splits into airways that branch like an upside-down tree
- breathing in and out: the diaphragm pulls down and the ribs swing up and out, so the lungs fill; then they relax and the air goes back out
- the swap in the air sacs: the airways end in bunches of tiny sacs wrapped in hair-thin blood vessels, where oxygen goes into the blood and carbon dioxide comes out
- a heart with four rooms: two rooms upstairs take blood in and two downstairs squeeze it out, and four one-way doors make the lub-dub you hear
- blood goes round and round: a small loop takes blood from the heart to the lungs and back, and a big loop takes it round the whole body; Rosy rides along each one
- what happens when you run: Ploy feels her pulse at her wrist, then runs, and the scoreboard shows her heart and breathing speed up
- looking after them: the sky turns hazy with PM2.5 dust and Ploy puts on a mask, then she skips to keep her heart and lungs strong

Then comes a playground where you pick whether Ploy rests, jogs or sprints and watch her pulse and breathing on the scoreboard, with a 15-second timer for taking your own pulse, and a short quiz.

What each organ is for and the path food takes are taught in [One Bite's Journey](../body/README.md), so this lesson goes deeper into the lungs, the heart and the blood instead.

## Screenshots

<p align="center">
  <img src="screenshots/rooms-en.jpg" width="800" alt="The big model heart cut open to show its four rooms, labelled upstairs rooms, downstairs rooms and thick wall">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the school field with the see-through statue, the air sacs and the heart on their stands, and Rosy beside her label"></td>
    <td width="50%"><img src="screenshots/nose-en.jpg" alt="Close up on the statue's face, with air going in at the nose, labelled nose and air in"></td>
  </tr>
  <tr>
    <td align="center">Meet Rosy</td>
    <td align="center">In through the nose</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/pipe-en.jpg" alt="The windpipe splitting into airways that branch into both lungs, labelled windpipe, branching airways and lungs"></td>
    <td width="50%"><img src="screenshots/in-en.jpg" alt="The lungs full inside the ribs, the diaphragm pulled down and arrows showing the ribs moving out"></td>
  </tr>
  <tr>
    <td align="center">A pipe that branches</td>
    <td align="center">Breathing in</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/sacs.jpg" alt="Bunches of pink air sacs at the end of an airway, with a blood vessel running beneath, in Thai"></td>
    <td width="50%"><img src="screenshots/swap-en.jpg" alt="One air sac on a blood vessel that turns from blue to red, oxygen going into the blood and carbon dioxide coming out"></td>
  </tr>
  <tr>
    <td align="center">Bunches of air sacs (Thai)</td>
    <td align="center">Oxygen in, carbon dioxide out</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/valves.jpg" alt="The heart with its valves lit, and the vessels named: from the body, to the lungs, from the lungs and to the body, in Thai"></td>
    <td width="50%"><img src="screenshots/lungloop.jpg" alt="Inside the statue's chest, a loop of vessels going from the heart to both lungs and back, in Thai"></td>
  </tr>
  <tr>
    <td align="center">One-way doors (Thai)</td>
    <td align="center">The small loop (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/bodyloop.jpg" alt="Red and blue vessels running from the heart to the statue's head, arms and legs and back, in Thai"></td>
    <td width="50%"><img src="screenshots/pulse.jpg" alt="Ploy on the running track with two fingers on her wrist, labelled pulse, in Thai"></td>
  </tr>
  <tr>
    <td align="center">The big loop (Thai)</td>
    <td align="center">Feel your pulse (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/haze.jpg" alt="The field gone hazy with dust, the scoreboard showing PM2.5 92 in red and Ploy in a mask, in Thai"></td>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: sprint picked, the scoreboard showing 175 beats and 48 breaths a minute"></td>
  </tr>
  <tr>
    <td align="center">Watch out for PM2.5 (Thai)</td>
    <td align="center">Run with Ploy</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-heart.jpg" width="260" alt="The heart's four rooms, on a phone, in Thai">
</p>

## How it works

- **The field is built in code** ([stations.ts](../../src/breath/components/stations.ts)). The grass, the running track, the school, the trees and the flagpole are made from simple shapes when the page opens, with their textures drawn on a canvas ([textures.ts](../../src/breath/components/textures.ts)). There are no model files to download.
- **The statue is see-through** ([stations.ts](../../src/breath/components/stations.ts)). Its skin is a frosted-glass shader that is clear in the middle and pale at the edges, so the windpipe, the airways, the lungs, the heart, the diaphragm and the ribs inside all show. The lungs swell, the diaphragm drops and the ribs lift with each breath.
- **One clock keeps time for the whole body** ([stations.ts](../../src/breath/components/stations.ts)). Breathing and heartbeats run on a shared rhythm whose speed comes from the step, so the air, the lungs, the heart's valves and the flow of blood all move together, and faster when Ploy runs.
- **Blood is a stream of little cells** ([parts.ts](../../src/breath/components/parts.ts)). Each vessel is a tube shaded from blue to red, or red to blue, and real-shaped red blood cells, dipped in the middle, flow along it and change colour as they go.
- **Rosy rides the loops** ([cell.ts](../../src/breath/components/cell.ts)). She floats beside each station, and in the loops she rides a vessel, filling up with oxygen bubbles in the lungs and handing them out in the body.
- **The heart's doors really open and shut** ([stations.ts](../../src/breath/components/stations.ts)). Each valve is a set of flaps on hinges that open as blood goes through and close behind it. Tap the heart and you hear the lub-dub for a few seconds.
- **The scoreboard is drawn on a canvas** ([textures.ts](../../src/breath/components/textures.ts)). It shows Ploy's pulse and breaths a minute, and in the haze step the PM2.5 level on the Thai colour scale.
- **Scrolling blends between scene keys** ([keys.ts](../../src/breath/lib/keys.ts)). Each lesson step names a key: where the camera is, how fast the body works, which vessels and labels show, and where Rosy floats.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the field, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Rosy flips over, the statue breathes out, the heart beats out loud, the air sacs pop and Ploy blows a whistle.

## Project layout

```
src/
  app/breath/[lang]/  page and layout for /breath/th and /breath/en
  breath/components/
    Scene.tsx        the 3D stage: lights, camera, haze, the scroll and playground director, taps, labels
    stations.ts      the field, the statue, the air sacs, the heart and Ploy, built in code, and the body's rhythm
    cell.ts          Rosy: floating between stations and riding the loops
    parts.ts         tubes, flowing cells, the red blood cell's shape and arrows
    world.ts         state the render loop shares: taps and the reduced-motion setting
    textures.ts      grass, the track, the school, lung and muscle, and the scoreboard, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  breath/lib/
    content.ts       all lesson text, and the playground's paces, in Thai and English
    i18n.ts          interface text, in Thai and English
    field.ts         where each station stands, and the organs inside the statue
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    audio.ts         the sounds for taps: the heartbeat, a breath, a whistle
    photos.ts        the real photo for each step, with its credit
```

## Facts, and where they come from

The numbers in the lesson are rounded for kids. Children's resting heart rate (about 70 to 110 beats a minute) and breathing rate (about 20 breaths a minute) follow common paediatric ranges. The area of the air sacs (about a badminton court) and the length of the blood vessels (about two and a half times round the Earth) are the usual textbook figures. The PM2.5 colour scale and the advice for hazy days follow Thailand's Pollution Control Department and its Air4Thai app.

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Krub](https://fonts.google.com/specimen/Krub) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the field, the statue, Rosy and Ploy, the sounds, and the lessons in Thai and English. There are no model files to download: the whole field is built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/breath/photos/`, and their credits are kept with them in [src/breath/lib/photos.ts](../../src/breath/lib/photos.ts).

| Shown with                    | Photo by                             | License                                                        | Source                                                                                                                                          |
| ----------------------------- | ------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Breathing in                  | 1st Lt. Katherine Sibilla, U.S. Army | Public domain                                                  | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:US,_Burundi_military_healthcare_teams_work_together_in_the_ER_(8550208).jpg>)      |
| Bunches of air sacs           | Yale Rosen                           | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Normal_lung_(3660695207).jpg>)                                                     |
| Oxygen in, carbon dioxide out | Scootdive                            | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Red_blood_cells_(2).jpg>)                                                          |
| One-way doors                 | Shixart1985                          | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Child_receives_checkup_from_doctor_in_a_clinic.jpg)                                 |
| A faster heart                | 曾 成訓                              | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:2014-11-15_Relay_race_on_the_Sports_day_of_Haikou_Elementary_School_(Zhunan).jpg>) |
| Watch out for PM2.5           | FredTC                               | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chiang_Mai_Air_Pollution_P_20180306_144750_1_p.jpg)                                 |
| Get moving every day          | Wonderlane                           | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jump_rope_-_cross_over_-_1.jpg)                                                     |
