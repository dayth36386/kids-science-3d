# The Kitchen Lab (ครัววิทยาศาสตร์)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on materials and how they change, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/matter (Thai at
[/th](https://kids-science-3d.vercel.app/matter/th), English at
[/en](https://kids-science-3d.vercel.app/matter/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/matter/en">
    <img src="demo.webp" width="800" alt="Scrolling through the kitchen: Pinch on the counter, the wooden spoon, the metal spoon and the rubber band, chocolate melting on the stove and setting in a heart mould, the candle and the egg, and Pinch jumping into a glass of water">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Pinch, a little salt crystal, shows you round a sunny kitchen where every cupboard is an experiment. As you scroll:

- what things are made of: a wooden spoon and a metal one standing in hot soup, where the heat creeps up the metal; a rubber band that stretches and springs back; and a glass jar of sweets next to a plastic cup that bounces when it lands
- melting and setting: chocolate melts in the pan, is poured into a heart mould and sets again; a candle's wax melts and drips; and an egg cooks, a change that can't be undone
- dissolving: Pinch jumps into a glass of water and slowly disappears, sugar goes faster when you stir it, and sand and oil don't dissolve at all
- separating: a sieve keeps the beans, a paper filter clears muddy water, sand settles to the bottom, a magnet pulls out iron filings, and drying the water away brings the salt back

Then comes a playground where you pick something mixed into water and a way to get it back out, and see whether it works, and a short quiz.

## Screenshots

<p align="center">
  <img src="screenshots/drop-en.jpg" width="800" alt="Pinch breaking up into sparkles inside a glass of water, labelled salt water, a solution">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: Pinch, a smiling salt crystal, on a wooden counter with the stove, a candle and teal cupboards"></td>
    <td width="50%"><img src="screenshots/metal-en.jpg" alt="A wooden spoon and a metal spoon in a pot of hot soup, the metal one glowing where the heat has crept up it"></td>
  </tr>
  <tr>
    <td align="center">Meet Pinch</td>
    <td align="center">Heat travels through metal</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/choc-en.jpg" alt="Chocolate melted into a pool in a copper pan on the hob, labelled liquid, with Pinch standing in front"></td>
    <td width="50%"><img src="screenshots/egg.jpg" alt="An egg cooked in a pan, its white gone solid, beside the melted chocolate, with the Thai lesson text and a fun fact"></td>
  </tr>
  <tr>
    <td align="center">Chocolate melts</td>
    <td align="center">A cooked egg can't go back (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/sieve.jpg" alt="Mung beans caught in a wire sieve over a bowl of water, in Thai"></td>
    <td width="50%"><img src="screenshots/filter-en.jpg" alt="Muddy water running through a paper filter in a funnel, and clear water dripping into the jar below"></td>
  </tr>
  <tr>
    <td align="center">A sieve keeps the beans (Thai)</td>
    <td align="center">A filter clears muddy water</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/magnet.jpg" alt="A red magnet lifting iron filings out of a dish of sand, in Thai"></td>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: iron filings and a magnet picked, and the answer that the magnet pulls the iron out"></td>
  </tr>
  <tr>
    <td align="center">A magnet pulls out the iron (Thai)</td>
    <td align="center">Try it yourself</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-choc.jpg" width="260" alt="Chocolate melting on the stove, on a phone, in Thai">
</p>

## How it works

- **The kitchen is built in code** ([stations.ts](../../src/matter/components/stations.ts)). The counter, cupboards, tiles, window, stove and every station are made from simple shapes when the page opens, with their textures drawn on a canvas ([textures.ts](../../src/matter/components/textures.ts)). Glass is clear in the middle and shows at its edges, like a real glass, and the chocolate, wax, egg and water are shapes that change as the lesson goes.
- **Changes take time, and stay done** ([world.ts](../../src/matter/components/world.ts)). Melting, setting, cooking, dissolving and each way of separating runs at its own pace once the lesson reaches it, so you watch the chocolate melt instead of seeing it jump. Scrolling on doesn't undo it: the chocolate stays set and the egg stays cooked, unless you scroll back to before it happened.
- **Pinch hops between the stations.** Pinch hops from one spot to the next, goes round the glasses instead of through them, climbs out over a rim, and lands on the counter, the hob or the board. On the dissolving step Pinch jumps into the glass and shrinks into sparkles.
- **The playground runs the real station** ([content.ts](../../src/matter/lib/content.ts)). Each pair of thing and tool has an answer: it works, it works but slowly, or it doesn't, with a reason. The camera moves in on that station and plays the experiment with what you picked, so sand in a sieve leaves the water muddy, and beans in a filter take a long time.
- **Scrolling blends between scene keys** ([keys.ts](../../src/matter/lib/keys.ts)). Each lesson step names a key: where the camera is, where Pinch stands, which changes have started, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the kitchen, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Pinch hops and spins, the soup pot puffs steam, the rubber band twangs, the cup jumps, the candle flares and the magnet wobbles.

## Project layout

```
src/
  app/matter/[lang]/   page and layout for /matter/th and /matter/en
  matter/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the kitchen, every station and Pinch, built in code, and how Pinch hops between them
    world.ts         state the render loop shares: the changes under way, Pinch, taps
    textures.ts      wood, tiles, cupboard doors, the sieve's mesh, steam and the sky, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  matter/lib/
    content.ts       all lesson text, and the playground's answers, in Thai and English
    i18n.ts          interface text, in Thai and English
    kitchen.ts       where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Playpen Sans Thai](https://fonts.google.com/specimen/Playpen+Sans+Thai) by TypeTogether, its Thai drawn by Sirin Gunkloy, and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the kitchen, Pinch, and the lessons in Thai and English. There are no model files or pictures to download: the whole kitchen is built in the browser.
