# Inside a Cell (ส่องโลกในเซลล์)

Part of [Kids' Science in 3D](../../README.md). A scroll-along 3D lesson for Grade 7 (ม.1) on the microscope, animal and plant cells, what each part does, and how cells build whole living things, in Thai and English. It is the first lesson on the lower-secondary shelf.

**Live site:** https://kids-science-3d.vercel.app/cell (Thai at
[/th](https://kids-science-3d.vercel.app/cell/th), English at
[/en](https://kids-science-3d.vercel.app/cell/en))

<p align="center">
  <a href="https://kids-science-3d.vercel.app/cell/en">
    <img src="demo.webp" width="800" alt="Scrolling along a school lab bench, past a microscope and a dish of pond water with amoebas and paramecia, and into a big model of an animal cell cut open to show its nucleus and the parts round it">
  </a>
</p>

Made by [Dechawiwatwong Detchang](https://github.com/dayth36386).

Meeba, a little see-through amoeba with her nucleus floating inside her, shows you along one long bench in a school lab. Each spot on the bench shows one idea. As you scroll:

- too small to see: a microscope with its eyepiece, objective lenses and slide, the onion skin cells it shows, and how to work out the magnification; then a dish of pond water where amoebas and paramecia, each a single cell, swim about
- inside an animal cell: a big model of an animal cell cut open, showing the cell membrane and cytoplasm, and then the nucleus that runs the cell
- who does what: the mitochondria that release energy from food, and the vacuole, small in animal cells and big in plant cells, swelling with water
- what plant cells add: a cut-away plant cell with its stiff cell wall outside the membrane, and its green chloroplasts glowing in the light
- cells work as a team: a red blood cell, a nerve cell and a muscle cell, each shaped for its job, and a row that builds from one cell to a tissue, a leaf and a whole plant

Then comes a playground where the class picks a cell part, guesses whether plant cells, animal cells or both have it, and lights it up on the two cells side by side, a short quiz, and real cells to look at in class: onion skin and cheek cells.

## Screenshots

<p align="center">
  <img src="screenshots/skin-en.jpg" width="800" alt="The animal cell model cut open on its stand, with a blue nucleus in the middle, red and pink folds round it, yellow mitochondria and green and purple parts in the cytoplasm, labelled cell membrane and cytoplasm">
</p>

<table>
  <tr>
    <td width="50%"><img src="screenshots/hero-en.jpg" alt="Opening view in English: the lab bench with the animal cell and the plant cell, and the heading A tiny world inside you"></td>
    <td width="50%"><img src="screenshots/lens-en.jpg" alt="A microscope with its lamp on, labelled eyepiece, objective lens and slide, beside a round view of onion skin cells"></td>
  </tr>
  <tr>
    <td align="center">Welcome to the lab</td>
    <td align="center">The microscope</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/many.jpg" alt="A glass dish of pond water from above, with two amoebas and three paramecia, in Thai"></td>
    <td width="50%"><img src="screenshots/nucleus-en.jpg" alt="A close view of the animal cell's nucleus, labelled"></td>
  </tr>
  <tr>
    <td align="center">One cell, or many (Thai)</td>
    <td align="center">The nucleus</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/mito.jpg" alt="A close view of a yellow mitochondrion in the animal cell, labelled, in Thai"></td>
    <td width="50%"><img src="screenshots/vacuole.jpg" alt="The plant cell with its big see-through vacuole filling the middle, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Mitochondria (Thai)</td>
    <td align="center">The vacuole (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/wall.jpg" alt="The cut-away plant cell with its green cell wall and pink membrane labelled, in Thai"></td>
    <td width="50%"><img src="screenshots/chloro-en.jpg" alt="The plant cell's green chloroplasts glowing, with the nucleus labelled"></td>
  </tr>
  <tr>
    <td align="center">The cell wall (Thai)</td>
    <td align="center">Chloroplasts</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/shapes.jpg" alt="A red blood cell, a nerve cell and a muscle cell on little stands, in Thai"></td>
    <td width="50%"><img src="screenshots/levels.jpg" alt="A row from one plant cell to a sheet of cells, a leaf and a plant in a pot, joined by arrows, in Thai"></td>
  </tr>
  <tr>
    <td align="center">Shaped for the job (Thai)</td>
    <td align="center">From cell to living thing (Thai)</td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/play-en.jpg" alt="The playground in English: the nucleus picked and shown, glowing on both cells, and the answer says it is in both"></td>
    <td width="50%"><img src="screenshots/play-th.jpg" alt="The playground in Thai: the cell wall picked and shown, glowing on the plant cell only"></td>
  </tr>
  <tr>
    <td align="center">Plant, animal, or both?</td>
    <td align="center">Plant, animal, or both? (Thai)</td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone, in Thai">
  &nbsp;
  <img src="screenshots/mobile-skin.jpg" width="260" alt="The animal cell, on a phone, in Thai">
</p>

## How it works

- **The animal cell is a real 3D model** ([Scene.tsx](../../src/cell/components/Scene.tsx)). It is the one model file in the lesson, `public/cell/cell.glb`, squeezed with Draco to 2.4 MB, and the page waits for it behind the loading screen. Its decoder is served from `public/cell/draco/`.
- **Labels find the model's parts by themselves** ([stations.ts](../../src/cell/components/stations.ts)). The model is a single mesh, so each part's place is marked from a top view, and when the page opens a ray is cast from where the reader looks to find the surface there. The labels sit on what the reader actually sees.
- **Everything else is built in code** ([room.ts](../../src/cell/components/room.ts), [stations.ts](../../src/cell/components/stations.ts)). The lab, the microscope, the pond creatures, the plant cell, the shaped cells and the row from cell to plant are made from simple shapes when the page opens. The plant cell's nucleus and mitochondria use the same colours as the model, so the two cells are easy to compare.
- **The playground lights up whichever cells have the part** ([content.ts](../../src/cell/lib/content.ts)). Each part says whether animal cells have it too, and why. On the animal cell a glow marks the part, or an outline the whole membrane; on the plant cell the part itself glows. Only that part's names show.
- **Meeba floats beside each spot** ([meeba.ts](../../src/cell/components/meeba.ts)). Her jelly ripples, bulges the way she drifts like a pseudopod, and wobbles when she is tapped.
- **Scrolling blends between scene keys** ([keys.ts](../../src/cell/lib/keys.ts)). Each lesson step names a key: where the camera is, what is working, which labels show, and where Meeba floats.
- **The words always stay readable** ([stage.ts](../../src/lib/stage.ts)). On a wide screen the text sits beside the lab, and on an upright one it sits below. The camera frames each spot in the space left over, and each label slides to a clear spot when text, the header or another label is in the way.
- **Kids can tap things.** Meeba boings, the pond water splashes, the microscope's turret clicks round, and the cells blip.

## Project layout

```
src/
  app/cell/[lang]/  page and layout for /cell/th and /cell/en
  cell/components/
    Scene.tsx        the 3D stage: the model, lights, camera, the scroll and playground director, taps, labels
    room.ts          the lab: floor, wall, windows, bench and shelves
    stations.ts      the microscope, the pond dish, the two cells, the shaped cells and the row from cell to plant
    meeba.ts         Meeba the amoeba
    parts.ts         shared shapes
    world.ts         state the render loop shares: taps and the reduced-motion setting
    textures.ts      floor tiles, the worktop and the onion cells in the eyepiece, drawn on a canvas
    labels.ts        names that float next to things on the stage
    ScrollDirector   scroll position to scene keys and lesson steps
    StepPanel, Playground, Quiz, LangSwitch
  cell/lib/
    content.ts       all lesson text, and the cell parts for the playground, in Thai and English
    i18n.ts          interface text, in Thai and English
    lab.ts           where each spot on the bench stands
    keys.ts          scene keys
    timeline.ts      state shared between the page and the render loop
    audio.ts         the sounds for taps: a boing, a splash, a whirr, a blip
    photos.ts        the real photo for each step, with its credit
public/cell/
  cell.glb           the animal cell model
  draco/             the Draco decoder for it
```

## Facts, and where they come from

The lesson follows the Thai science curriculum for Grade 7 (ว21101, the unit "โลกใต้เลนส์" in [DLTV's Grade 7 science plan](https://dltv.ac.th/utils/files/download/195301)): the parts of a light microscope and its magnification, single-celled and many-celled living things, the structures of plant and animal cells (cell wall, cell membrane, cytoplasm, nucleus, vacuole, mitochondria and chloroplast) and what each does, cells shaped for their jobs, and the levels from cell to tissue, organ, organ system and living thing. Only those parts are named. For teachers, the lesson notes that the model's colours are made up, that the red and pink folds round the nucleus are the endoplasmic reticulum and Golgi body, taught in later grades, and that some plant cells, like onion skin, have no chloroplasts.

## Credits

Thank you to the people whose work this site builds on.

- **The animal cell model** was made by the author with [Hyper3D Rodin](https://hyper3d.ai), then reduced in Blender from 500,000 to 100,000 triangles, with its textures at 2048 pixels as WebP and its mesh squeezed with Draco.
- **Fonts** are [Niramit](https://fonts.google.com/specimen/Niramit) by Cadson Demak and [IBM Plex Sans Thai Looped](https://fonts.google.com/specimen/IBM+Plex+Sans+Thai+Looped) by IBM. Both use the SIL Open Font License 1.1 and are served through `next/font`.
- **3D and effects** use [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber) (MIT), [Draco](https://github.com/google/draco) (Apache 2.0), plus [postprocessing](https://github.com/pmndrs/postprocessing) (Zlib) and [N8AO](https://github.com/N8python/n8ao) (ISC).
- **The site itself** is built with [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com) (MIT).

Everything else was written for this project: the code, the lab, the plant cell, the microscope, Meeba, the sounds, and the lessons in Thai and English.

### Real photos

Each photo sits beside the step it shows, with the photographer's name under it. Tap it to see it bigger, with the full credit, its license and a link to the original. The photos are resized and saved as WebP in `public/cell/photos/`, and their credits are kept with them in [src/cell/lib/photos.ts](../../src/cell/lib/photos.ts).

| Shown with                | Photo by                                                    | License                                                        | Source                                                                                                                               |
| ------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| The microscope            | Chad Anderson, SFO Museum                                   | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Binocular_compound_microscope,_Carl_Zeiss_Jena,_1914_(6779276516).jpg>) |
| One cell, or many         | SmallRex                                                    | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Amoeba_proteus_another_form.jpg)                                         |
| Cell membrane, cytoplasm  | Fritzmann2002                                               | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Human_Cheek_Cells_(Methylene_Blue_Stain).jpg>)                          |
| The nucleus               | 8x57is                                                      | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Multicolor_fluorescence_image_of_a_living_HeLa_cell.jpg)                 |
| Mitochondria              | Institute of Molecular Medicine I, University of Düsseldorf | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:MEF_cell_mitochondria.jpg)                                               |
| The vacuole               | Mnolf                                                       | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rhoeo_Discolor_-_Plasmolysis.jpg)                                        |
| The cell wall             | loganrickert                                                | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)       | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Onion_Epidermis_Cells_W.M._40x_-_183.jpg)                                |
| Chloroplasts              | Cimice50                                                    | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cloroplasti_Elodea.jpg)                                                  |
| Shaped for the job        | Scootdive                                                   | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Red_blood_cells_(2).jpg>)                                               |
| From cell to living thing | Iceclanl                                                    | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mesophytic_Leaf_Cross_Section_Microscope_Image.jpg)                      |
