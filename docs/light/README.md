# My Shadow (เงาของฉัน)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on light and shadows, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/light (Thai at
[/th](https://kids-science-3d.vercel.app/light/th), English at
[/en](https://kids-science-3d.vercel.app/light/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/light/en">
    <img src="demo.webp" width="800" alt="Scrolling through the dark bedroom: the torch's straight beam, three cards whose holes line up, clear glass, tracing paper and a wooden board in the beam, then a cardboard rabbit whose shadow appears on the wall">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Flick, a firefly with a glowing tail, shows you round a bedroom at night with the lights out. Each corner of the room has a torch and an experiment. As you scroll:

- light travels in straight lines: the torch shines a straight beam onto the wall, and light gets through three cards only while their holes line up
- what light gets through: clear glass lets almost all of it through, tracing paper lets some through and spreads it, and a wooden board stops it and leaves a shadow
- how shadows form: a cardboard rabbit's shadow falls on the side away from the torch, a bird and a cat have shadows with their outlines, and a party hat's shadow turns from a triangle into a circle as it turns
- big and small shadows: a teddy's shadow grows as it rides towards the torch, and a doll's shadow grows longer as the torch rides down an arch from high to low
- light bounces: a mirror sends the torch's light round a box onto a hidden teddy, and Flick sees the teddy only while light bounces off it into Flick's eyes

Then comes a playground where you pick what a star is made of and how far from the torch it stands, and see its shadow on the wall, and a short quiz.

## Screenshots

<p align="center">
  <img src="screenshots/shadow-en.jpg" width="800" alt="A cardboard rabbit in the torch's beam and its big dark shadow on the wall behind it, labelled shadow and light, with Flick in the dark behind the rabbit">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the dark bedroom with fairy lights, the moon in the window and Flick the firefly glowing beside its label"></td>
    <td width="50%"><img src="screenshots/cards-en.jpg" alt="Three cards in a row with their holes lined up, the torchlight getting through all three to a bright dot on the wall"></td>
  </tr>
  <tr>
    <td align="center">Meet Flick</td>
    <td align="center">Light travels in straight lines</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/frosted-en.jpg" alt="Tracing paper glowing in the torch's beam, the wall behind it only dimly lit, labelled translucent"></td>
    <td width="50%"><img src="screenshots/solid.jpg" alt="A wooden board stopping the beam, leaving a dark square shadow on the wall, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Tracing paper lets some light through</td>
    <td align="center">Wood stops it all (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/shape.jpg" alt="A cardboard cat in the beam and its shadow with the same outline on the wall, in Thai"></td>
    <td width="50%"><img src="screenshots/near-en.jpg" alt="A teddy on a skateboard near the torch, its shadow on the wall much bigger than the teddy, labelled big shadow"></td>
  </tr>
  <tr>
    <td align="center">A shadow has the thing's outline (Thai)</td>
    <td align="center">Nearer the light, bigger shadow</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/long.jpg" alt="A torch riding an arch over a wooden doll on a mat, the doll's shadow on the mat, in Thai"></td>
    <td width="50%"><img src="screenshots/mirror-en.jpg" alt="The torch's beam hitting a mirror on the wall and bouncing off round a box onto a teddy on a stool, labelled mirror, reflected light and teddy"></td>
  </tr>
  <tr>
    <td align="center">Low light, long shadow (Thai)</td>
    <td align="center">A mirror sends light round a corner</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: a wooden star near the torch picked, and its dark shadow on the wall more than three times its size"></td>
    <td width="50%"><img src="screenshots/play-th.jpg" alt="The playground in Thai: a tracing-paper star near the wall picked, and its pale shadow"></td>
  </tr>
  <tr>
    <td align="center">Try it yourself</td>
    <td align="center">Try it yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-shadow.jpg" width="260" alt="The rabbit's shadow on the wall, on a phone, in Thai">
</p>

## How it works

- **The bedroom is built in code** ([stations.ts](../../src/light/components/stations.ts)). The walls, the floor, the bed, the window and every station are made from simple shapes when the page opens, with their textures drawn on a canvas ([textures.ts](../../src/light/components/textures.ts)). There are no model files to download.
- **The shadows are real.** Each torch is a spotlight that casts shadows, so every shadow on the wall is worked out from where the torch, the thing and the wall are. Clear glass casts none. Tracing paper stops only half the light, so its shadow is pale. When the torch moves, the shadow grows, shrinks or stretches by itself.
- **The light bounces off the mirror** ([stations.ts](../../src/light/components/stations.ts)). A second light shines from where the torch's reflection is, behind the wall, through the mirror only, so the teddy lights up just where the bounced light lands.
- **The beams show which way light goes** ([parts.ts](../../src/light/components/parts.ts)). Faint cones show each torch's beam, and lines with little pulses running along them show single rays: through the holes, onto the mirror and into Flick's eyes.
- **Flick flies between the stations** ([flick.ts](../../src/light/components/flick.ts)). Flick hovers out of the beam at each one, so Flick never gets in the way of a shadow, and turns to watch the teddy when it is lit.
- **Scrolling blends between scene keys** ([keys.ts](../../src/light/lib/keys.ts)). Each lesson step names a key: where the camera is, where Flick hovers, which torch is on, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the room, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Flick spins and its tail flares, a torch blinks off and on, the cards, the cut-out animals, the teddies, the doll and the star wobble, and the mirror flashes.

## Project layout

```
src/
  app/light/[lang]/   page and layout for /light/th and /light/en
  light/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the bedroom and every station, built in code, and how each one plays
    flick.ts         Flick: flying between stations and glowing
    parts.ts         the torch, its beam and rays, the teddy and the doll
    world.ts         state the render loop shares: the story clock, the torch lights, taps
    textures.ts      plaster, floorboards, cardboard, paper, the rug and the night sky, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  light/lib/
    content.ts       all lesson text, and the playground's materials and spots, in Thai and English
    i18n.ts          interface text, in Thai and English
    room.ts          where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Sriracha](https://fonts.google.com/specimen/Sriracha) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the bedroom, Flick and the toys, and the lessons in Thai and English. There are no model files or pictures to download: the whole room is built in the browser.
