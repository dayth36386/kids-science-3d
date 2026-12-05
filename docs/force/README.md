# Push, Pull, Slide (ผลัก ดึง ไถล)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on forces and motion, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/force (Thai at
[/th](https://kids-science-3d.vercel.app/force/th), English at
[/en](https://kids-science-3d.vercel.app/force/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/force/en">
    <img src="demo.webp" width="800" alt="Scrolling through the school playground: Rolly pushing and pulling the cart, bouncing off the wall, squashing the clay, then climbing the tower and falling off, faster and faster">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Rolly, a bouncy orange ball, shows you round a school playground where every corner is an experiment. Each force is an arrow in its own colour, so you can see which way it pushes or pulls. As you scroll:

- pushes and pulls: Rolly pushes the cart away and pulls it back by its handle, bounces off a brick wall and turns round, and squashes a lump of clay flat
- gravity: Rolly climbs the tower and falls, going faster and faster, then whizzes down the slide; on a spring scale Rolly's weight stretches the spring, and with a friend in the basket too it stretches further
- friction: four crates get the same push on ice, wood, grass and sand and stop at different places, and a cart on wheels rolls much further than a crate
- magnets: a magnet pulls paper clips across the table without touching them but leaves the eraser and the ruler alone, and two toy cars with magnets pull together or push apart depending on which ends face
- several forces at once: an even tug of war goes nowhere, the stronger team wins, and Rolly and a friend push a heavy crate together

Then comes a playground where you pick a floor and how hard to push, and see how far the crate slides with Rolly riding on top, and a short quiz.

## Screenshots

<p align="center">
  <img src="screenshots/race-en.jpg" width="800" alt="Four crates pushed the same on ice, wood, grass and sand, stopped at different distances along the lanes, each floor's name beside its crate">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: Rolly, a smiling orange ball with a white band, on the blue playground floor with the red cart and the school behind"></td>
    <td width="50%"><img src="screenshots/pull-en.jpg" alt="Rolly pulling the red cart by its rope, labelled pull"></td>
  </tr>
  <tr>
    <td align="center">Meet Rolly</td>
    <td align="center">A pull brings the cart closer</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/turn.jpg" alt="Rolly rolling back from the brick wall it bounced off, in Thai"></td>
    <td width="50%"><img src="screenshots/slide-en.jpg" alt="Rolly sliding off the end of the chute from the tower"></td>
  </tr>
  <tr>
    <td align="center">The wall turns Rolly round (Thai)</td>
    <td align="center">Gravity pulls Rolly down the slide</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/weigh-en.jpg" alt="Rolly in the basket of a spring scale, the needle pointing at the newtons on the ruler"></td>
    <td width="50%"><img src="screenshots/wheels.jpg" alt="A crate and a cart pushed by the same bar, the cart on wheels rolling much further, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Weight is the Earth's pull</td>
    <td align="center">Wheels cut friction (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/poles-en.jpg" alt="Two toy cars with bar magnets on the picnic table, their ends labelled north pole and south pole"></td>
    <td width="50%"><img src="screenshots/tug.jpg" alt="A tug of war on the field, the stronger team pulling the rope its way, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Opposite poles pull together</td>
    <td align="center">The stronger side wins (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: ice and a hard push picked, and the crate with Rolly on top slid all the way to the mat"></td>
    <td width="50%"><img src="screenshots/play-th.jpg" alt="The playground in Thai: grass and a hard push picked, and how far the crate went"></td>
  </tr>
  <tr>
    <td align="center">Try it yourself</td>
    <td align="center">Try it yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-slide.jpg" width="260" alt="Rolly sliding down the chute, on a phone, in Thai">
</p>

## How it works

- **The playground is built in code** ([stations.ts](../../src/force/components/stations.ts)). The field, the soft blue floor, the school, the trees and every station are made from simple shapes when the page opens, with their textures drawn on a canvas ([textures.ts](../../src/force/components/textures.ts)). There are no model files to download.
- **Every force is an arrow** ([parts.ts](../../src/force/components/parts.ts)). Pushes and pulls are orange, gravity purple, friction pink, magnets blue, the wall's push teal, and the total of several forces gold. An arrow grows with the force and shows only while the force acts, so you see the push end when the hand lets go.
- **The motion follows simple physics.** Rolly falls with steady gravity, so the dots it leaves behind spread out as it speeds up. A pushed crate speeds up while the hand is on it, then friction slows it at a steady rate until it stops where the floor says. The spring stretches in proportion to the weight and settles with a little bounce.
- **Rolly hops between the stations** ([rolly.ts](../../src/force/components/rolly.ts)). Rolly bounces from spot to spot, goes round the tower, the cart and the table instead of through them, and lands on the tower top or the table when the story goes there. At a station the station takes over and moves Rolly and its hands.
- **The playground runs the real lane** ([content.ts](../../src/force/lib/content.ts)). Each floor has a reach and each push a strength, and the crate's speed and slowing are worked out from them, so the crate stops where the answer says and the answer appears when it stops. On a short slide the camera comes in closer.
- **Scrolling blends between scene keys** ([keys.ts](../../src/force/lib/keys.ts)). Each lesson step names a key: where the camera is, where Rolly stands, which station is playing, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the playground, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Rolly hops and spins, the cart rocks, the wall shakes, the clay wobbles, the spring scale bounces and the magnet wiggles.

## Project layout

```
src/
  app/force/[lang]/   page and layout for /force/th and /force/en
  force/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the field and every station, built in code, and how each one plays
    rolly.ts         Rolly: hopping between stations and round the things in the way
    parts.ts         the ball, the force arrows and Rolly's friends
    world.ts         state the render loop shares: the story clock, Rolly, taps
    textures.ts      grass, rubber floor, ice, sand, planks, bricks, the scale's ruler and the sky, drawn on a canvas
    labels.ts        names that float next to things on the stage, in each force's colour
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  force/lib/
    content.ts       all lesson text, and the playground's floors and pushes, in Thai and English
    i18n.ts          interface text, in Thai and English
    yard.ts          where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the playground, Rolly and friends, and the lessons in Thai and English. There are no model files or pictures to download: the whole playground is built in the browser.
