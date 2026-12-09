# Light It Up! (ไฟติดแล้ว!)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on simple circuits, switches, conductors and insulators, batteries and bulbs in series and in parallel, and staying safe with electricity, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/circuit (Thai at
[/th](https://kids-science-3d.vercel.app/circuit/th), English at
[/en](https://kids-science-3d.vercel.app/circuit/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/circuit/en">
    <img src="demo.webp" width="800" alt="Scrolling into the workshop: a battery, wires and a bulb on the bench, the black wire pulled off and the bulb dark, then the wire goes back on, dots of electricity run round and the bulb lights up">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Glim, a small firefly with a glowing tail, shows you round a workshop at sunset. As you scroll:

- a loop for electricity: a big model battery with its + and − ends, a loop with one wire pulled off so the bulb stays dark, the same loop joined up so dots of electricity run round and the bulb lights, and a big bulb to see the filament glowing inside
- switches: a lever switch lifted open (the light goes out) and pressed shut (it comes back on)
- conductors and insulators: a tester where a spoon, a key, a paper clip, an eraser, a wooden block and a plastic ruler slide across the gap one at a time, and a big cut-open cable with copper inside and plastic outside
- more batteries, more bulbs: one battery beside two, bulbs in series that both go dark when one is taken out, and bulbs in parallel where the other stays lit
- staying safe: a wall socket with a lamp plugged in and a warning sign, and a worn cable sparking by a puddle

Then comes a playground: pick what goes in the gap and how many batteries to use, flip the switch, and see whether the bulb lights and how brightly. A short quiz closes the lesson.

The lesson makes small sounds, built in the browser with the Web Audio API: a click for a switch, a chime for a bulb, a tink for metal and a knock for wood. They only play when you tap something or pick in the playground, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/loop-en.jpg" width="800" alt="The loop joined up: dots of electricity running along the red and black wires and the bulb lit, labelled bulb and electricity flows round">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the first loop on the workbench with its bulb lit, and Glim the firefly"></td>
    <td width="50%"><img src="screenshots/cell.jpg" alt="The big model battery with its + and − ends labelled, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Glim</td>
    <td align="center">A battery (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/gap.jpg" alt="The black wire pulled off the battery, the bulb dark, labelled a gap: no flow, in Thai"></td>
    <td width="50%"><img src="screenshots/bulb-en.jpg" alt="The big bulb glowing, labelled the filament glows and glass"></td>
  </tr>
  <tr>
    <td align="center">A gap (Thai)</td>
    <td align="center">Inside the bulb</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/off.jpg" alt="The lever switch lifted open and the bulb dark, in Thai"></td>
    <td width="50%"><img src="screenshots/on-en.jpg" alt="The lever switch pressed shut and the bulb lit"></td>
  </tr>
  <tr>
    <td align="center">Switch off (Thai)</td>
    <td align="center">Switch on</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/test-en.jpg" alt="The tester with a spoon across its gap and the bulb lit, and a tray of things labelled conductors and insulators"></td>
    <td width="50%"><img src="screenshots/cord.jpg" alt="A big cut-open cable: copper wires twisted inside a plastic skin, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Testing things</td>
    <td align="center">Inside a cable (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/cells.jpg" alt="One battery with a dim bulb beside two batteries with a bright one, in Thai"></td>
    <td width="50%"><img src="screenshots/series.jpg" alt="Two bulbs in series, one lifted out and both dark, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Two batteries (Thai)</td>
    <td align="center">In series (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/parallel-en.jpg" alt="Two bulbs in parallel, one lifted out and the other still lit"></td>
    <td width="50%"><img src="screenshots/socket.jpg" alt="A wall socket with a lamp plugged in and a warning sign above it, in Thai"></td>
  </tr>
  <tr>
    <td align="center">In parallel</td>
    <td align="center">The wall socket (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/frayed.jpg" alt="A worn cable on the floor, split so its copper shows, by a puddle, in Thai"></td>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: a spoon in the gap, two batteries, the switch on and the bulb shining brightly"></td>
  </tr>
  <tr>
    <td align="center">A worn cable (Thai)</td>
    <td align="center">Build a circuit</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-test.jpg" width="260" alt="The tester, on a phone, in Thai">
</p>

## How it works

- **The workshop is built in code** ([stations.ts](../../src/circuit/components/stations.ts), [models.ts](../../src/circuit/components/models.ts)). The bench, the batteries, the bulbs, the switch, the cable, the socket and everything else are made from simple shapes when the page opens, with textures drawn on a canvas ([textures.ts](../../src/circuit/components/textures.ts)). There are no model files to download.
- **Electricity is shown as dots running along the wires** ([parts.ts](../../src/circuit/components/parts.ts)). They run out of the + end, through the bulb and back to the − end, only while the loop is complete. A wire that is pulled off is rebuilt each frame as it moves, so it really comes away from the post.
- **Bulbs glow for real.** A lit filament shines past white and blooms, the glass warms, and a soft halo spreads round it. One battery lights a bulb dimly, two brightly, and two bulbs in series each shine less.
- **Small sounds, made on the spot** ([audio.ts](../../src/circuit/lib/audio.ts)). A switch clicks, a bulb chimes as it lights, metal tinks and wood knocks. A sound plays only after a tap or a pick.
- **Glim flies between the stations** ([guide.ts](../../src/circuit/components/guide.ts)). Its tail glows softly, brighter and dimmer, and flashes when tapped.
- **Scrolling blends between scene keys** ([keys.ts](../../src/circuit/lib/keys.ts)). Each lesson step names a key: where the camera is, where Glim hovers, and which labels show. The stations read the key too, so the wire comes off at the gap step and the switch lifts at the off step.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the workshop, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap a switch to flip it, a thing on the tester's tray to try it next, a bulb in the series or parallel loops to take it out, or Glim to make it flash.

## Project layout

```
src/
  app/circuit/[lang]/  page and layout for /circuit/th and /circuit/en
  circuit/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the workshop and every station, and how each one behaves
    models.ts        batteries, holders, bulbs, the switch, wires, test items, the cable, the socket, the lamp and the bench
    guide.ts         Glim the firefly: flying between stations
    parts.ts         shapes, glows and dots that travel along wires
    world.ts         state the render loop shares: the story clock, taps
    textures.ts      floorboards, walls, the pegboard, the blueprint, the warning sign and the sunset, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  circuit/lib/
    content.ts       all lesson text, and the playground's choices, in Thai and English
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Bai Jamjuree](https://fonts.google.com/specimen/Bai+Jamjuree) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the workshop, Glim and the circuits, the sounds, and the lessons in Thai and English. There are no model files, pictures or sound files to download: it is all built in the browser.
