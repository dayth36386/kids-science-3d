# Hide & Seek in the Sky (ซ่อนแอบบนฟ้า)

A scroll-along 3D lesson for kids on solar and lunar eclipses, in Thai and English.

**Live site:** https://hide-and-seek-in-the-sky.vercel.app (Thai at
[/th](https://hide-and-seek-in-the-sky.vercel.app/th), English at
[/en](https://hide-and-seek-in-the-sky.vercel.app/en))

<p align="center">
  <a href="https://hide-and-seek-in-the-sky.vercel.app/en">
    <img src="docs/demo.webp" width="800" alt="Scrolling from the opening view to the Moon's shadow on Earth, a total solar eclipse seen from the ground, and the red Moon of a lunar eclipse">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

The Sun, Earth and Moon play out each idea as you scroll:

- the three friends
- umbra and penumbra
- a solar eclipse from space and from the ground (partial, diamond ring, total, annular)
- how to watch the Sun safely
- a lunar eclipse and the blood moon
- why eclipses don't happen every month

It ends with a playground where you move the Moon yourself, a short quiz, and a link to NARIT, Thailand's national astronomy institute, for upcoming sky events.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/solar-shadow.jpg" alt="Solar eclipse from space: the Moon's shadow cone reaching Earth"></td>
    <td width="50%"><img src="docs/screenshots/total-eclipse.jpg" alt="A total solar eclipse seen from the ground, with the corona above hills and a chedi"></td>
  </tr>
  <tr>
    <td align="center">The Moon's shadow lands on Earth</td>
    <td align="center">Totality, seen from the ground</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/blood-moon.jpg" alt="Lunar eclipse: the Moon turned coppery red inside Earth's shadow"></td>
    <td width="50%"><img src="docs/screenshots/playground-th.jpg" alt="The playground in Thai, with the Moon moved to new moon in eclipse season"></td>
  </tr>
  <tr>
    <td align="center">Why the Moon turns red</td>
    <td align="center">Move the Moon yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="docs/screenshots/mobile-total.jpg" width="260" alt="Total solar eclipse step on a phone, in Thai">
</p>

## How it works

- **Shadows are worked out, not painted.** Each point on Earth and the Moon checks how much of the Sun's disc it can see past the other body ([shaders.ts](src/components/shaders.ts)). Umbra, penumbra, the moving spot on Earth and the red Moon all come from the geometry in [space.ts](src/lib/space.ts).
- **The view from the ground** is a full-screen shader: sky, corona, diamond ring, Earth's curved shadow on the Moon, and hills with a chedi.
- **The globe and Moon are painted at load time.** Continents come from Natural Earth via `world-atlas`, and craters and clouds are drawn with noise. There are no image files to download.
- **Scrolling blends between scene keys** ([keys.ts](src/lib/keys.ts)). Each lesson step names a key, and [ScrollDirector](src/components/ScrollDirector.tsx) maps scroll position to keys.

## Stack

- Next.js 16 (App Router, `/th` and `/en`)
- React 19
- three.js with React Three Fiber, drei and postprocessing
- Tailwind CSS 4
- Fonts: Mali and IBM Plex Sans Thai Looped

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. It redirects to `/th` or `/en` to match the browser's language.

In development, add `?k=<key>` (for example `/th?k=skyTotal`) to freeze the stage on one scene key.

## Scripts

| Script                 | What it does                          |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Development server                    |
| `npm run build`        | Production build                      |
| `npm run lint`         | ESLint                                |
| `npm run format:check` | Prettier check (`format` to fix)      |
| `npm run typecheck`    | Generate route types, then type-check |

Husky runs ESLint and Prettier on staged files before each commit.

## Models from Hyper3D

The site has a slot for a model made with [Hyper3D Rodin](https://hyper3d.ai): a friendly mascot that floats beside Earth on the opening, quiz and closing views.

1. Generate the model on hyper3d.ai. For example: _a cute chibi baby owl astronomer wearing a small space helmet, big round eyes, soft pastel colours, full body_.
2. Download it as GLB and save it as `public/models/mascot.glb`.
3. Rebuild.

The site finds the file at build time, scales it to fit, and leaves the slot empty when there's no file. The slots are listed in [models.ts](src/lib/models.ts).

Keep the file small (a few MB). Decimating in Blender before saving helps phones.

Models you generate are covered by your Hyper3D plan's terms. Check them before publishing the site.

## Project layout

```
src/
  app/[lang]/        page and layout for /th and /en
  components/
    Scene.tsx        the 3D stage: Sun, Earth, Moon, shadow cones, sky, labels
    shaders.ts       eclipse shadow, Sun surface, shadow cones, sky from the ground
    textures.ts      globe, clouds and Moon, painted at load time
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  lib/
    content.ts       all lesson text, in Thai and English
    keys.ts          scene keys: camera, Moon position, shadows, sky
    space.ts         sizes, distances, eclipse geometry
    models.ts        Hyper3D model slots
public/og/           link-preview cards, one per language
docs/                demo animation and screenshots for this README
```

## Deployment

GitHub Actions runs lint, format and type checks on every push, then deploys
to Vercel: `main` goes to production at https://hide-and-seek-in-the-sky.vercel.app,
and any other branch gets a preview link, shown on the run and in the commit's
deployments. The workflow needs a `VERCEL_TOKEN` repository secret. Vercel's
own Git deployments are turned off in `vercel.json` so each push builds once.

Shared links show a large preview card in Thai or English, drawn on the site's
own total-eclipse view.

## Credits

Thank you to the people whose work this site builds on.

- **Coastlines** come from [Natural Earth](https://www.naturalearthdata.com) (public domain), version 4.1.0. They're packaged as TopoJSON by [world-atlas](https://github.com/topojson/world-atlas) and read with [topojson-client](https://github.com/topojson/topojson-client), both by Mike Bostock (ISC).
- **Fonts** are [Mali](https://fonts.google.com/specimen/Mali) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **Shader noise.** Two short hash functions in [shaders.ts](src/components/shaders.ts) follow well-known snippets: `h31` from [Inigo Quilez](https://iquilezles.org) and `hash21` from The Art of Code (Martijn Steinrucken).
- **3D and effects** use [three.js](https://threejs.org), [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [drei](https://github.com/pmndrs/drei) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib). The starfield behind the scene is drei's `Stars`.
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the shaders and painted textures, the illustrations, and the lessons in Thai and English.
