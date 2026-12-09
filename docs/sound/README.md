# Where Sounds Come From (เสียงมาจากไหน)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on how sound is made, how it travels, high and low notes, loud and soft sounds, and hearing, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/sound (Thai at
[/th](https://kids-science-3d.vercel.app/sound/th), English at
[/en](https://kids-science-3d.vercel.app/sound/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/sound/en">
    <img src="demo.webp" width="800" alt="Scrolling into the music room: the big red drum is struck, its skin bounces, the rice on it jumps and rings of sound spread out">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Chirp, a small brown cricket, shows you round a school music room. As you scroll:

- making a sound: a drum is struck and the rice on its skin jumps, a ruler twangs over the edge of a desk, and a tuning fork dipped in water makes it splash
- how sound travels: the drum's push passes along rows of air like people in a line, and a string telephone carries a voice along its string from one paper cup to the other
- high and low: a ranat's bars play low on the long bars and high on the short ones, with the rings of sound closer together for higher notes, and a spoon taps bottles holding more or less water
- loud and soft: two drums, one tapped softly and one hit hard, and two crickets near and far from a drum, the near one hearing it much louder
- hearing: Chirp's song goes into a big model of the ear, where the eardrum shakes, the three tiny bones rock and the inner ear lights up; a clap bounces off the far wall as an echo; and Chirp puts on ear defenders by a loud loudspeaker

Then comes a playground with a one-string box: pick how long the string is and how hard to pluck it, watch it shake and its wave on a little screen, and hear the note. A short quiz closes the lesson.

The lesson makes real sounds, built in the browser with the Web Audio API. They only play when you tap something or pick in the playground, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/drum-en.jpg" width="800" alt="The big red drum just struck, its skin bouncing and rice jumping on it, labelled drum, rice jumps and the skin shakes">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the music room with the drum, its stick and Chirp the cricket"></td>
    <td width="50%"><img src="screenshots/fork.jpg" alt="A tuning fork over a bowl of water, the water splashing, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Chirp</td>
    <td align="center">A tuning fork in water (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/air-en.jpg" alt="Rows of air balls next to the drum, nudged to and fro as the sound passes, labelled air and sound travels"></td>
    <td width="50%"><img src="screenshots/phone.jpg" alt="A string telephone: two paper cups on stools joined by a string, dots running along it, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Through the air</td>
    <td align="center">Along a string (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/ranat-en.jpg" alt="A ranat with its bars from long to short, labelled long bar, low and short bar, high"></td>
    <td width="50%"><img src="screenshots/bottles.jpg" alt="Five bottles of coloured water on a table, labelled more water, low and less water, high, in Thai"></td>
  </tr>
  <tr>
    <td align="center">The ranat</td>
    <td align="center">Bottles of water (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/hit-en.jpg" alt="Two drums, one tapped softly with the rice barely moving, one hit hard with the rice jumping high"></td>
    <td width="50%"><img src="screenshots/far.jpg" alt="Two crickets, one near the drum and one far away, labelled near: loud and far: quiet, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Soft and hard hits</td>
    <td align="center">Near or far (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/ear-en.jpg" alt="The ear model cut open, labelled outer ear, eardrum, ear bones and inner ear"></td>
    <td width="50%"><img src="screenshots/echo.jpg" alt="Rings of sound going out to the side wall and coming back, labelled wall and echo, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Into the ear</td>
    <td align="center">Echoes (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/noise.jpg" alt="A loudspeaker pouring out red rings and Chirp wearing ear defenders, in Thai"></td>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: a short string plucked hard, its wave on the little screen"></td>
  </tr>
  <tr>
    <td align="center">Too loud (Thai)</td>
    <td align="center">Try it yourself</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-ranat.jpg" width="260" alt="The ranat, on a phone, in Thai">
</p>

## How it works

- **The room is built in code** ([stations.ts](../../src/sound/components/stations.ts), [instruments.ts](../../src/sound/components/instruments.ts)). The floor, the walls, the drums, the ranat, the bottles, the ear model and everything else are made from simple shapes when the page opens, with textures drawn on a canvas ([textures.ts](../../src/sound/components/textures.ts)). There are no model files to download.
- **Rings show sound travelling** ([parts.ts](../../src/sound/components/parts.ts)). Rings spread out from whatever is making a sound. A higher note sends them out closer together, a louder one makes them stronger, and they fade as they spread. The echo's returning rings are drawn from the wall's mirror image of the clap, so they come back the way a real echo does.
- **Things shake as they would.** The drum's skin bounces in a dome and dies away, and the rice on it flies up and bounces. The air balls are nudged to and fro as the push passes them, and the strings bow up and down, faster when they are shorter.
- **Real sounds, made on the spot** ([audio.ts](../../src/sound/lib/audio.ts)). Drums, ranat bars, bottles, the ruler, the tuning fork, the plucked string and Chirp's chirp are each built from a few tones and a little noise. A sound plays only after a tap or a pick.
- **Chirp flies between the stations** ([guide.ts](../../src/sound/components/guide.ts)). It hovers beside each one, rubs its wing cases to chirp now and then, and wears ear defenders by the loudspeaker.
- **Scrolling blends between scene keys** ([keys.ts](../../src/sound/lib/keys.ts)). Each lesson step names a key: where the camera is, where Chirp hovers, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the room, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap the drums, the ruler, the fork, the cups, the ranat, each bottle, the string box, the loudspeaker, the far wall or Chirp to hear it.

## Project layout

```
src/
  app/sound/[lang]/  page and layout for /sound/th and /sound/en
  sound/components/
    Scene.tsx        the 3D stage: lights, camera, the scroll and playground director, taps, labels
    stations.ts      the room and every station, and how each one plays
    instruments.ts   the drums, desk, tuning fork, cups, ranat, bottles, string box, screen, ear model and loudspeaker
    guide.ts         Chirp the cricket: flying between stations
    parts.ts         shapes, dots that travel, and the rings of sound
    world.ts         state the render loop shares: the story clock, taps
    textures.ts      floorboards, walls, the chalkboard, the drum's shell and skin, teak, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  sound/lib/
    content.ts       all lesson text, and the playground's choices, in Thai and English
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          where each station stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Chonburi](https://fonts.google.com/specimen/Chonburi) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the music room, Chirp and the instruments, the sounds, and the lessons in Thai and English. There are no model files, pictures or sound files to download: it is all built in the browser.
