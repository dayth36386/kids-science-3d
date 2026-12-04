# Round and Round We Grow (โตไปเป็นวง)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for kids on animal life cycles, in Thai and English.

**Live site:** https://kids-science-3d.vercel.app/life (Thai at
[/th](https://kids-science-3d.vercel.app/life/th), English at
[/en](https://kids-science-3d.vercel.app/life/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/life/en">
    <img src="demo.webp" width="800" alt="Scrolling through the lesson: the garden, a hen by her egg, the chick inside, the chick hatching, the butterfly's leaf, and the tadpole in the pond">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

A back garden with a chicken coop, a lime tree, a flower bed and a pond is home to three animals. Each one starts as a tiny egg and grows up to have young of its own. As you scroll, you watch:

- the chicken: a hen keeping her egg warm, the chick growing inside, the crack running round the shell as it hatches, the fluffy chick, the young chicken and the hen
- the butterfly: an egg on a lime leaf, the caterpillar (brown and white like a bird dropping when small, green when big), the chrysalis on its twig, and the swallowtail
- the frog: frogspawn in the pond, a tadpole swimming circles, legs growing as the tail shrinks, and the frog up on its lily pad
- all three going round their cycles together

Then comes a playground where you pick an animal and slide time along to grow it yourself, a game where you put the stages in order, and a short quiz.

## Screenshots

<p align="center">
  <img src="screenshots/hatch.jpg" width="800" alt="A chick just out of its egg in the straw nest, with the broken shell and its cap beside it, and the hen behind">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the garden with the coop, the lime tree, the pond and the flower bed"></td>
    <td width="50%"><img src="screenshots/loop.jpg" alt="The whole garden with all three animals going round their cycles, each with a label for its stage"></td>
  </tr>
  <tr>
    <td align="center">The garden</td>
    <td align="center">All three together</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/chrysalis-en.jpg" alt="A green chrysalis hanging from a twig of the lime tree"></td>
    <td width="50%"><img src="screenshots/butterfly.jpg" alt="A black and yellow swallowtail butterfly on the lime tree, its stage label in Thai"></td>
  </tr>
  <tr>
    <td align="center">The chrysalis</td>
    <td align="center">The butterfly (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/froglet-en.jpg" alt="Looking down into the pond at a froglet with four legs and a short tail"></td>
    <td width="50%"><img src="screenshots/order-en.jpg" alt="The ordering game: a cycle wheel waiting for the chicken's stages, with four stage cards to tap"></td>
  </tr>
  <tr>
    <td align="center">Legs grow, the tail shrinks</td>
    <td align="center">Put them in order</td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="screenshots/play-th.jpg" width="50%" alt="The playground in Thai: pick an animal, its cycle wheel, and the time slider with a drawing for each stage"></td>
  </tr>
  <tr>
    <td colspan="2" align="center">Grow one yourself (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-hatch.jpg" width="260" alt="The chick hatching, on a phone, in Thai">
</p>

## How it works

- **Each animal is one growth number** ([animals.ts](../../src/life/components/animals.ts)). It runs from 0 (the egg) through stages 1, 2 and 3 and back to the egg at 4, and the model changes smoothly in between. Scrolling, the time slider, the loop in the opening view and the final round-up all just set that number.
- **Everything is built in the browser from simple shapes.** The eggshell is made with a ragged break line, a lining and a thickness, so a crack can run round it from the first peck and the chick can push the cap off. A chick's down is drawn as a few see-through shells round its body, and the nest is about 1,600 straws woven round a packed ring.
- **One height function shapes the garden** ([garden.ts](../../src/life/lib/garden.ts)): the lawn, the soil under it and the bowl of the pond. The grass, stones, coop, nest, tree and flowers all sit on it, and the grass and leaves sway in a wind shader.
- **Scrolling blends between scene keys** ([keys.ts](../../src/life/lib/keys.ts)). Each lesson step names a key: where the camera is, how grown each animal is, and which labels show. Close-ups of the butterfly are worked out on its leaf, so the camera finds it however the leaf is turned. Up close, depth of field keeps the animal sharp and softens the garden behind.
- **The real thing sits beside the model.** When a step is about one stage, a picture of the real animal at that stage sits on the step card, and in the playground it follows the time slider. Tapping it opens it big ([RealPhoto.tsx](../../src/life/components/RealPhoto.tsx)).
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the garden, and on an upright one (a phone or a tablet held upright) it sits below. The camera measures the space left between the header and the text and frames the garden in it. Each label sits by what it names, but slides to the nearest clear spot when text, the header or another label is in the way, and fades out if there isn't one.
- **Kids can tap things.** The animals hop, the coop and the tree wobble, and the pond ripples.

## Project layout

```
src/
  app/life/[lang]/     page and layout for /life/th and /life/en
  life/components/
    Scene.tsx        the 3D stage: garden, pond, tree, coop, nest, flowers, sky, animals, effects, labels
    animals.ts       the chicken, the butterfly and the frog, each growing from egg to grown-up
    shaders.ts       sky, pond and the inside of the egg
    textures.ts      eggshell, down, straw and the swallowtail's wings, drawn in code
    icons.tsx        a drawing for each stage, and the cycle wheel
    RealPhoto.tsx    a picture of the real animal at a stage, which opens big
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, OrderGame, Quiz, LangSwitch
  life/lib/
    content.ts       all lesson text, in Thai and English
    i18n.ts          interface text, in Thai and English
    garden.ts        the garden's shape and where everything stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
public/life/real/    pictures of the real chicken, butterfly and frog at each stage
```

## Credits

Thank you to the people whose work this site builds on.

- **Fonts** are [Mitr](https://fonts.google.com/specimen/Mitr) by Cadson Demak and [Noto Sans Thai Looped](https://fonts.google.com/noto/specimen/Noto+Sans+Thai+Looped) by Google. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

- **The pictures of the real chicken, lime swallowtail and frog** at each stage were provided by the author.

Everything else was written for this project: the code, the garden, the animals and their shaders, and the lessons in Thai and English. There are no model files to download: the whole garden is built in the browser.
