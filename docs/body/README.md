# One Bite's Journey (การเดินทางของข้าวหนึ่งคำ)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on the human body and digestion, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/body (Thai at
[/th](https://kids-science-3d.vercel.app/body/th), English at
[/en](https://kids-science-3d.vercel.app/body/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/body/en">
    <img src="demo.webp" width="800" alt="Scrolling through the lesson: the see-through child, the organs inside, Khao in the mouth, down the food pipe, churning in the stomach, and through the small intestine">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Khao, a bite of rice, travels through a child whose skin you can see through. As you scroll, you follow it:

- inside the body: the brain, heart and lungs, then the liver, stomach and intestines
- the mouth: the first bite, teeth grinding and the tongue mixing in saliva, then the swallow down the food pipe
- the stomach: Khao drops in and gets churned with acid into a soft mush
- the small intestine: bile from the gallbladder and juice from the pancreas break the food down, and the goodness passes into the blood
- the large intestine: water is drawn back, and what's left goes out
- the blood: the heart pumps the nutrients all round the body, to give it energy and help it grow

Then come the five food groups, a playground where you pick a food and send it down the gut yourself, and a short quiz.

## Screenshots

<p align="center">
  <img src="screenshots/churn.jpg" width="800" alt="Khao, a smiling bite of rice, in the stomach with yellow acid bubbles round it, beside the liver, the gallbladder and the pancreas, with its label in Thai">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: a smiling child with see-through skin, the organs inside, and Khao floating by their face"></td>
    <td width="50%"><img src="screenshots/organs-en.jpg" alt="Looking inside the child: the brain, the lungs, the heart and the food pipe, each with its label"></td>
  </tr>
  <tr>
    <td align="center">Meet Khao</td>
    <td align="center">Brain, heart and lungs</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/chew-en.jpg" alt="Inside the mouth: the upper and lower teeth and the tongue, chewing"></td>
    <td width="50%"><img src="screenshots/swallow.jpg" alt="Khao as a bulge going down the food pipe past the lungs and the heart, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Teeth grind, the tongue mixes</td>
    <td align="center">Down the food pipe (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/absorb-en.jpg" alt="Khao inside the coiled small intestine, with glowing nutrients leaving it"></td>
    <td width="50%"><img src="screenshots/grow.jpg" alt="The whole child with sparks of nutrients spreading out from the heart, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Nutrients pass into the blood</td>
    <td align="center">Energy for the whole body (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/foods-en.jpg" alt="The five food groups, each with an example and what it does for the body"></td>
    <td width="50%"><img src="screenshots/play-th.jpg" alt="The playground in Thai: pick rice, egg, vegetables or a banana, and a slider for where the food is in the gut"></td>
  </tr>
  <tr>
    <td align="center">The five food groups</td>
    <td align="center">Send food down yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-stomach.jpg" width="260" alt="Khao churning in the stomach, on a phone, in Thai">
</p>

## How it works

- **Khao's place is one number** ([anatomy.ts](../../src/body/lib/anatomy.ts)). The whole gut is one path of seven curves: from beside the face, into the mouth, down the food pipe, through the stomach, the small intestine and the large intestine, and out. A number from -1 to 6 says where Khao is on it. Scrolling, the playground's slider and its "travel by itself" button all just set that number, and Khao gets smaller, softer and browner the further along it goes.
- **The child is one see-through shape** ([organs.ts](../../src/body/components/organs.ts)). A distance function describes the head, body, arms and legs, and is turned into one smooth skin in the browser. The skin is drawn like jelly, clearer in the middle and brighter at the edges, so the organs show through. The heart, lungs, liver and the rest are built the same way or from bumpy spheres.
- **The gut tube moves like a real one** ([shaders.ts](../../src/body/components/shaders.ts)). Its shader sends squeezing waves along it, swells round Khao, and churns the stomach. It is drawn twice, inside and out, with a clear window round Khao so you can always see it.
- **What travels is drawn as sparks.** Nutrients leave the small intestine, pass the liver and the heart, and spread to the brain, the arms and the legs. Water is drawn back out of the large intestine, bile and pancreatic juice flow in, and acid bubbles in the stomach.
- **Scrolling blends between scene keys** ([keys.ts](../../src/body/lib/keys.ts)). Each lesson step names a key: where the camera is, where Khao is, how see-through the skin is, and which labels show.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the child, and on an upright one (a phone or a tablet held upright) it sits below. The camera measures the space left between the header and the text and frames the child in it. Each label sits by its organ, but slides to the nearest clear spot when text, the header or another label is in the way, and fades out if there isn't one.
- **Kids can tap things.** Khao and the child hop, the heart beats harder, the lungs take a deep breath, the stomach churns, and the brain and liver wobble.

## Project layout

```
src/
  app/body/[lang]/     page and layout for /body/th and /body/en
  body/components/
    Scene.tsx        the 3D stage: the child, the organs, the gut, Khao, sparks, camera, labels
    organs.ts        the skin, hair, organs, teeth and gut tube, built in code
    shaders.ts       skin, organs, the gut tube and the sparks
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  body/lib/
    content.ts       all lesson text, in Thai and English
    i18n.ts          interface text, in Thai and English
    anatomy.ts       the body's shape, where each organ is, and the path through the gut
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Mali](https://fonts.google.com/specimen/Mali) by Cadson Demak and [Noto Sans Thai Looped](https://fonts.google.com/noto/specimen/Noto+Sans+Thai+Looped) by Google. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the child, the organs and their shaders, and the lessons in Thai and English. There are no model files to download: the whole body is built in the browser.
