# Where the Wind Comes From (ลมพัดมาจากไหน)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on what wind is, why warm air rises, land and sea breezes, dew and fog, and the monsoons, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/wind (Thai at
[/th](https://kids-science-3d.vercel.app/wind/th), English at
[/en](https://kids-science-3d.vercel.app/wind/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/wind/en">
    <img src="demo.webp" width="800" alt="Scrolling along the beach: arrows of cool air blow in off the sea and warm air rises over the land, then the sun sets, night falls and the arrows turn round to blow out to sea">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Kit, a red paper kite with a smiling face, shows you round a beach on the Andaman coast. As you scroll, the day moves on: from late morning, through a sunset over the sea and the night, to dawn and the next morning.

- air is all around: a beach ball full of nothing but air, and a pinwheel and a windsock moved by the wind
- warm air rises: hot sand at midday with warm air shimmering over it, a hot-air balloon going up, and cool air from the sea flowing in to take the warm air's place
- the sea breeze: by day the land is warmer than the sea, so air goes round in a loop, blowing onto the shore, with a thermometer on the sand and one on a buoy; then kites flying in the afternoon breeze
- the land breeze: at night the sea is the warmer one and the loop turns round; sailing boats head out to fish with the land breeze behind them
- early morning: dew on the leaves of a garden bush, and fog lying over the village's low ground
- winds of the seasons: the southwest monsoon bringing rain clouds in off the sea, and the dry northeast monsoon of the cool season, shown by a windsock over a compass

Then comes a playground: pick a time of day and see how warm the land and the sea are, which way the wind blows, and what the beach looks like. A short quiz closes the lesson.

The lesson makes small sounds, built in the browser with the Web Audio API: a gust of wind, a wind chime, a bouncing ball, a balloon's burner, waves, a kite's tail and crickets at night. They only play when you tap something or pick in the playground, never on their own.

## Screenshots

<p align="center">
  <img src="screenshots/sea-breeze-en.jpg" width="800" alt="The sea breeze: arrows of air going round, cool blue blowing onto the shore low down and warm orange rising over the land, with a thermometer on the sand and one on a buoy">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the beach in the afternoon, the sea on the left and palms on the right, with Kit the kite"></td>
    <td width="50%"><img src="screenshots/air.jpg" alt="A beach ball on the sand, labelled nothing inside but air, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Meet Kit</td>
    <td align="center">Air takes up space (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/wind-en.jpg" alt="A pinwheel spinning and a windsock pointing downwind"></td>
    <td width="50%"><img src="screenshots/heat.jpg" alt="Hot sand at midday with warm air shimmering over it, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Wind is moving air</td>
    <td align="center">Hot sand (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/rise-en.jpg" alt="A striped hot-air balloon going up, with arrows of warm air rising"></td>
    <td width="50%"><img src="screenshots/fill.jpg" alt="Cool blue arrows sliding in from the sea along the sand and turning warm as they rise, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Warm air rises</td>
    <td align="center">Cool air rushes in (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/kite.jpg" alt="Kites flying over the sand and a flag streaming inland, in Thai"></td>
    <td width="50%"><img src="screenshots/land-breeze-en.jpg" alt="Night at the beach: the loop of arrows turned round, blowing out to sea"></td>
  </tr>
  <tr>
    <td align="center">Kite time (Thai)</td>
    <td align="center">The land breeze</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/boats.jpg" alt="Sailing boats out at sea at night with their lanterns lit, in Thai"></td>
    <td width="50%"><img src="screenshots/dew.jpg" alt="Drops of dew on the leaves of a garden bush at dawn, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Out to fish (Thai)</td>
    <td align="center">Dew (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/fog-en.jpg" alt="Morning fog lying low over the village"></td>
    <td width="50%"><img src="screenshots/southwest.jpg" alt="Rain clouds coming in off the sea and a windsock over a compass, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Fog</td>
    <td align="center">The southwest monsoon (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/northeast.jpg" alt="Clear skies and the windsock turned round for the northeast monsoon, in Thai"></td>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: the afternoon picked, the land warmer than the sea, and a sea breeze blowing onto the shore"></td>
  </tr>
  <tr>
    <td align="center">The northeast monsoon (Thai)</td>
    <td align="center">Turn the day</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-breeze.jpg" width="260" alt="The sea breeze, on a phone, in Thai">
</p>

## How it works

- **The whole day follows one clock** ([weather.ts](../../src/wind/lib/weather.ts)). Every step of the lesson names an hour, and the hours only ever go forward, on past midnight, so scrolling down moves the day on. From the hour come where the Sun is, how warm the land and the sea are, which way the breeze blows and how hard, how thick the fog is, how much dew there is, and how far out the boats are. The thermometers, the playground and everything on the beach read the same numbers, so they always agree.
- **The sky is painted for the hour** ([beach.ts](../../src/wind/components/beach.ts)). A dome behind everything blends from blue by day to orange at sunset and deep blue at night, with the Sun's disc, the Moon and twinkling stars. The sunlight, the Moon's light and the sky's soft light change colour and strength with it, and the haze thickens in the morning fog.
- **The sea is drawn by a shader.** Small waves drift with the wind, the sky shows in the water, the Sun or the Moon leaves a glittering path, foam washes up the sand, and the monsoon brings white caps.
- **Everything shows the wind.** The windsocks, the flag, the pinwheel, the kites, the palms, the boats' sails, the clouds and Kit's own tail all lean and stream the way the wind is blowing, and go slack in a calm.
- **The beach is built in code** ([stations.ts](../../src/wind/components/stations.ts)). The sand, the palms, the stilt houses, the hut, the balloon, the boats and everything else are made from simple shapes when the page opens, with textures drawn on a canvas ([textures.ts](../../src/wind/components/textures.ts)). There are no model files to download.
- **Small sounds, made on the spot** ([audio.ts](../../src/wind/lib/audio.ts)). A sound plays only after a tap or a pick.
- **Scrolling blends between scene keys** ([keys.ts](../../src/wind/lib/keys.ts)). Each lesson step names a key: where the camera is, where Kit hovers, the hour, the season's wind, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the beach, and on an upright one it sits below. The camera frames each station in the space left over, and each label slides to a clear spot when something is in the way.
- **Kids can tap things.** Tap the pinwheel to spin it, the ball to bounce it, the wind chime to ring it, the balloon to fire its burner, a boat, a windsock, the kites, the dewy bush, or Kit for a loop-the-loop.

## Project layout

```
src/
  app/wind/[lang]/  page and layout for /wind/th and /wind/en
  wind/components/
    Scene.tsx        the 3D stage: the Sun, the Moon, the haze, the camera, the scroll and playground director, taps, labels
    beach.ts         the sky, the sea, the sand and grass, palms, stilt houses, clouds, fog and monsoon rain
    stations.ts      every station and how each one behaves
    guide.ts         Kit the kite: flying between stations, its tail streaming in the wind
    parts.ts         shapes, glows, and the arrows that show air on the move
    world.ts         state the render loop shares: the story clock, the weather this frame, taps
    textures.ts      grain, thatch, planks, palm fronds, clouds, the balloon, Kit's face and the compass, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  wind/lib/
    content.ts       all lesson text, and the playground's times of day, in Thai and English
    weather.ts       the weather at any hour: the Sun, warmth, breezes, fog, dew and boats
    audio.ts         the sounds, made with the Web Audio API
    i18n.ts          interface text, in Thai and English
    room.ts          where each station stands, and the shape of the ground
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    photos.ts        the real photo for each step, with its credit
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Fahkwang](https://fonts.google.com/specimen/Fahkwang) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the beach, Kit and the weather, the sounds, and the lessons in Thai and English. There are no model files or sound files to download: the 3D world is all built in the browser. The only pictures are the real photos below.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/wind/photos/`, and their credits are kept with them in [src/wind/lib/photos.ts](../../src/wind/lib/photos.ts).

| Shown with            | Photo by       | License                                                        | Source                                                                                                                      |
| --------------------- | -------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Warm air is lighter   | Wknight94      | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hot_air_balloons_rising.jpg)                                    |
| Kite time             | Kiran891       | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Kite_flying_at_South_beach_in_Vero_Beach,_Florida_(2023).jpg>) |
| Fog                   | Ahoerstemeier  | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Phetchabun_mountains.jpg)                                       |
| The southwest monsoon | Adityamadhav83 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rain_from_the_clouds_during_monsoon_spotted_at_Rajanagaram.jpg) |
