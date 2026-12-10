# Roadmap

The site follows the seven areas of the Thai primary-school science curriculum, then goes on to lower secondary (ม.1 to ม.3) on a shelf of its own. Each area is a shelf on the home page, and each lesson is a door on its shelf. A lesson that is still being made shows as a sketched door marked "being built", so children can already find it with search. The list of areas and lessons is in [src/lib/catalog.ts](../src/lib/catalog.ts).

Topics the live lessons already teach are not made again:

- **Food chains and food webs, producers and consumers, plant-eaters, meat-eaters and animals that eat both, decomposers returning nutrients to the soil, what happens when one animal is taken away, and how animals are built for where they live** are in [Who Eats Whom?](food-chain/README.md).
- **How shaking makes sound, sound travelling through air and along a string, high and low notes, loud and soft sounds and how they fade with distance, the parts of the ear, echoes, and protecting your ears from loud noise** are in [Where Sounds Come From](sound/README.md).
- **Simple circuits and what a battery's + and − ends are, what happens at a gap, inside a filament bulb, switches, conductors and insulators, what a cable is made of, more batteries, bulbs in series and in parallel, and safety with sockets and worn cables** are in [Light It Up!](circuit/README.md).
- **What wind is, why warm air rises, land and sea breezes and why they turn round between day and night, how fishing boats once sailed with them, dew and fog at dawn, and the southwest and northeast monsoons** are in [Where the Wind Comes From](wind/README.md).
- **What rocks are made of, igneous rocks from magma and lava, rocks wearing away and being carried by rivers, sediment settling into layers, fossils and digging up dinosaurs, metamorphic rocks, and the rock cycle** are in [Secrets in the Rocks](rocks/README.md).
- **Floods, landslides, earthquakes and faults, tsunamis, lightning and strong winds, and what to do to stay safe in each, with an emergency bag and a safety drill** are in [Staying Safe When Nature Strikes](hazards/README.md).
- **The Sun, the eight planets and what each one is like, day and night on a turning Earth, the asteroid belt, Pluto and comets, and what you'd weigh on other planets** are in [The Sun's Family](planets/README.md).
- **Why it gets dark and the stars come out, stars as faraway suns, how the Moon is lit by the Sun, waxing and waning, the Moon's month and the Thai lunar calendar, the constellations and finding north by the Pole Star, the sky turning through the night, the Milky Way and shooting stars** are in [The Night Sky](night-sky/README.md).
- **The parts of a plant and what each does: roots holding on and taking in water, the stem carrying water and holding leaves up to the light, leaves making food from sunlight, water and air, and flowers, pollination, fruit, seeds and sprouting** are in [A Plant's Team](plant/README.md). How water leaves through the leaves is in A Drop's Journey.
- **Light travelling in straight lines, transparent, translucent and opaque materials, how shadows form and change size and length, and mirrors** are in [My Shadow](light/README.md).
- **Pushes and pulls, gravity and weight, friction, magnets, and balanced and unbalanced forces** are in [Push, Pull, Slide](force/README.md).
- **What magnets attract and what they don't, the N and S poles, like poles pushing and unlike poles pulling, the magnetic field shown by iron filings, magnetic force through glass and water, the compass and the Earth as a magnet, and magnets in everyday life** are in [Magnet Fair](magnet/README.md).
- **Materials and their properties, melting and setting, dissolving, and separating mixtures** are in [The Kitchen Lab](matter/README.md).
- **The body, food and digestion** are in [One Bite's Journey](body/README.md).
- **The nose and airways, breathing with the diaphragm and ribs, the air sacs and gas exchange, the heart's four rooms and valves, the lung loop and the body loop, the pulse and exercise, and PM2.5 dust** are in [Every Breath, Every Beat](breath/README.md).
- **Animal life cycles** are in [Round and Round We Grow](life/README.md).
- **The water cycle, clouds and rain**, and water's three forms, are in [A Drop's Journey](water/README.md).
- **Solar and lunar eclipses**, and how the Sun, Earth and Moon line up, are in [Hide & Seek in the Sky](sky/README.md).
- **The light microscope and magnification, single-celled and many-celled living things, the parts of plant and animal cells and what each does, cells shaped for their jobs, and the levels from cell to living thing** are in [Inside a Cell](cell/README.md).

## Phase 1: areas and search (done)

- The home page groups the lessons into the seven areas, with a row of buttons to jump to each one.
- Search finds lessons by name, by curriculum topic and by the sections and steps inside them, in Thai or English. It forgives missing or wrong tone marks, and each match links straight to its section.

## Phase 2: a first lesson in every empty area (done)

Every area now has a live lesson: One Bite's Journey, The Kitchen Lab, Push, Pull, Slide and My Shadow joined the first three.

| Area                         | Lesson                       | Topics                                                                  |
| ---------------------------- | ---------------------------- | ----------------------------------------------------------------------- |
| 🫀 The human body            | One Bite's Journey (`/body`) | Organs and what they do, food and nutrients, the path from mouth to gut |
| 🧊 Materials and matter      | The Kitchen Lab (`/matter`)  | Wood, metal and rubber, melting and freezing, dissolving, separating    |
| 🧲 Forces and motion         | Push, Pull, Slide (`/force`) | Pushing and pulling, gravity, friction, magnets, several forces at once |
| 💡 Light, sound, electricity | My Shadow (`/light`)         | Straight lines, see-through materials, shadows and their sizes, mirrors |

## Phase 3: filling out the areas (done)

All four lessons in this phase are live.

| Area                         | Lesson                                  | Topics                                               |
| ---------------------------- | --------------------------------------- | ---------------------------------------------------- |
| 🌱 Plants and animals        | A Plant's Team (`/plant`), live         | What roots, stems, leaves and flowers do             |
| 🌱 Plants and animals        | Who Eats Whom? (`/food-chain`), live    | Food chains, and how animals fit where they live     |
| 💡 Light, sound, electricity | Where Sounds Come From (`/sound`), live | Vibration, high and low, loud and soft               |
| 💡 Light, sound, electricity | Light It Up! (`/circuit`), live         | Simple circuits, switches, conductors and insulators |

## Phase 4: Earth and space

All five lessons are live: Where the Wind Comes From, Secrets in the Rocks, Staying Safe When Nature Strikes, The Sun's Family and The Night Sky. Phase 4 is complete.

| Area                    | Lesson                                              | Topics                                            |
| ----------------------- | --------------------------------------------------- | ------------------------------------------------- |
| 🌧️ Water, air and Earth | Where the Wind Comes From (`/wind`), live           | Land and sea breezes, fog, monsoons               |
| 🌧️ Water, air and Earth | Secrets in the Rocks (`/rocks`), live               | The rock cycle, fossils                           |
| 🌧️ Water, air and Earth | Staying Safe When Nature Strikes (`/hazards`), live | Floods, landslides, earthquakes, tsunamis, storms |
| 🌙 Sky and space        | The Sun's Family (`/planets`), live                 | The Solar System and its planets                  |
| 🌙 Sky and space        | The Night Sky (`/night-sky`), live                  | Phases of the Moon, constellations                |

When a lesson goes live, follow [Adding a lesson](../README.md#adding-a-lesson).

## Phase 5: Going deeper

Lessons that take a topic from an earlier lesson further, with real photos beside the 3D.

| Area      | Lesson                                     | Topics                                          |
| --------- | ------------------------------------------ | ----------------------------------------------- |
| 🫀 Body   | Every Breath, Every Beat (`/breath`), live | Breathing, the heart, circulation, your pulse   |
| 🧲 Forces | Magnet Fair (`/magnet`), live              | Magnets, poles, the magnetic field, the compass |

When a lesson goes live, follow [Adding a lesson](../README.md#adding-a-lesson).

## Phase 6: On to lower secondary

A shelf for Grades 7 to 9 (ม.1 to ม.3), after all the primary areas, so teachers of older classes can use the site too. Each lesson follows the lower-secondary curriculum and keeps to the parts it names.

| Grade  | Lesson                        | Topics                                                                        |
| ------ | ----------------------------- | ----------------------------------------------------------------------------- |
| 🔬 ม.1 | Inside a Cell (`/cell`), live | The microscope, plant and animal cells, what each part does, cell to organism |

When a lesson goes live, follow [Adding a lesson](../README.md#adding-a-lesson).
