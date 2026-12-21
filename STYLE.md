# Paper Atlas 4.0 — cinematic illustrated documentary worlds (16:9 / 9:16)

**Creative target:** richly designed, colourful 2D / 2.5D illustrated documentary scenes. Think a hand-built animated editorial world: recognisable locations, detailed architecture, distinct people, vehicles, products, landscapes, and clear physical action. The supplied reference is the benchmark for *scene richness and story clarity*, not an artwork to copy.

This is not a parchment slideshow and not photorealistic 3D. It is a polished illustrated-film language: clean confident outlines, carefully layered colour, dimensional faces, glazing, perspective, light and shadow. The image must show the story, not just decorate the narration.

The example project remains a deterministic local Canvas → Chrome capture → FFmpeg pipeline. No AI image/video calls, external assets, APIs, runtime packages or paid services are introduced.

## 1. Non-negotiable directing rule: every narration beat gets its own visual idea

Before writing `shots.js`, read the complete narration and the word timings. For **every line / meaningful clause**, write a visual brief with all of these fields:

1. **Meaning:** what exact fact, action, cause, consequence or emotion is being said?
2. **Visible subject:** the main person, place, object, group or process. Name the thing; never write only “illustration of the topic”.
3. **Specific setting:** where the action takes place and what identifies that place or era.
4. **Physical action:** what changes on screen, and which spoken word triggers it?
5. **Composition:** foreground, middle-ground and background; relative size; occlusion; clear focal point.
6. **Camera:** shot size and a motivated move (establishing, tracking, push-through, orbit-like layered reveal, overhead, low angle, close-up, pull-back).
7. **Transition:** what visual element carries the viewer into the next beat?

A shot brief that cannot answer “what exact thing do we see?” is not ready to code. Do not recycle one composition for consecutive narration lines. A new sentence does not automatically need a new scene, but every new *idea* must visibly develop or change the image.

### Narration-to-visual translation matrix

| Narration describes… | Show… | Avoid… |
|---|---|---|
| A place / country / city | Establishing environment, skyline, street layout, landmark and ground plane | A floating map as the only visual |
| A shop / company / business | Actual storefront or workplace, sign, products, staff, customers, delivery / operations | One logo floating on a blank background |
| A person / decision | A designed character performing the action in a believable location; show the consequence | A generic person standing next to a label |
| A phone / product / technology | Physical object at a readable angle, screen state, hand interaction, supporting context | An isolated rectangle with text |
| A network / infrastructure | Tower, cables, devices, vehicles, connected locations and signal behaviour | Random waves or symbols without a source |
| Growth / adoption / scale | Growing streetscape, varied crowd, more stores / devices / vehicles, or an anchored data visual | A giant pie chart unrelated to the environment |
| Money / financial change | The actual business transaction, ledger, shop floor, goods, bank / cash / payment action; use graphs only when they clarify a real quantity | Floating currency icons as the whole scene |
| Cause and effect | Show the cause first, then the physical consequence, with continuous spatial logic | Two unrelated symbolic images |
| Time passing / history | Specific era cues, changing architecture, clothing, transport, signage and a motivated match-cut | Generic parchment + date ribbon for every era |
| An abstract idea | One clear visual metaphor integrated into the world, then return to a concrete consequence | A pile of decorative icons |

## 2. Visual identity

- Full-bleed environments, not a blank parchment canvas. Use sky, horizon, architecture, ground, streets, interiors, foliage, clouds and atmospheric perspective where appropriate.
- Bright but controlled colour. Use subject-specific palettes: daylight blues / greens, warm interiors, cool shadow planes, clear brand colours only when factually relevant.
- Crisp, deliberate line work. Use outlines to clarify structure; do not put the same thick white border around every object.
- Dimensionality comes from front / side / top faces, overlap, perspective, contact shadows, window reflections, light direction, and scale falloff — not from stacking generic drop shadows.
- Distinguish materials: glass is reflective and transparent; metal has narrow highlights; wood has grain and joinery; concrete / stone has broad value variation; cloth has folds; skin has warm light and shadow planes.
- People are characters, not pictograms. Use varied skin tones, hairstyles, silhouettes, clothing, gestures, orientation and scale. Main characters need a clear pose and readable face; crowds need variation and perspective.
- Keep labels and infographics inside the world only when they are actually part of the story. No giant floating charts, badges or titles unless narration calls for them.
- Keep paper-map elements for genuine geographical explanation or archival inserts. They are accents, not the default look of every scene.

## 3. Shot rhythm and camera

- Usually change the visual every 1.5–3.5 seconds, but let an important action breathe. Split at meaning changes, not mechanically at every punctuation mark.
- Every shot must contain one clear focal point and one main action. Background details support it; they do not compete.
- Establish → reveal → act → consequence. Do not jump straight to a diagram when the narration describes a real place or event.
- Vary shot grammar: wide establishing, medium action, over-shoulder, low-angle landmark, top-down only when spatial logic requires it, macro insert, tracking shot and pull-back reveal.
- Camera movement must expose new story information. A push-in on an unchanged drawing is not a new shot. Use depth planes and `cameraPath` with restrained parallax; keep the subject stable in frame.
- Animate the object that the narration names. A sign turns on when the company is introduced; the customer picks up a phone when the product is described; the tower emits signal waves from its antennas; a crowd grows when adoption increases.
- No generic motion loops on every object. Wind affects trees / flags / clouds, not buildings; a vehicle's wheels rotate when it drives; feet remain planted while a character stands.

## 4. Production workflow for every new topic

1. **Research the story.** Verify names, dates, locations, brands, numbers, products and period details. Record sources in `script.json` → `sources`. Never invent a logo, quote, sign, building or historical detail.
2. **Make a beat sheet.** One entry for every narration line or meaningful clause. Include the seven fields in section 1. Include the word / cue that triggers each reveal.
3. **Audit variation.** Adjacent shots must change at least two of: location, scale, angle, foreground subject, action, palette / lighting, or visual metaphor.
4. **Choose scene assets.** Reuse the world kit for environments / people / vehicles / devices. Build story-specific landmarks and props in `shots.js`. Never force an unsuitable generic component into a scene.
5. **Code the shots.** Place each shot at its timing boundary with `cut(i)` and key reveals on `Wd('word', line)`. Compose far → middle → near. Make the scene complete before adding captions.
6. **Render and inspect.** Capture a contact sheet at 0.5-second intervals and full-size key frames. Correct weak drawings, wrong scale, collisions, repeated compositions and narration mismatch before delivery.

### Shot brief template

```text
LINE / TIMECODE:
MEANING:
VISIBLE SUBJECT:
SETTING / ERA:
ACTION + WORD TRIGGER:
FOREGROUND:
MIDDLE-GROUND:
BACKGROUND:
SHOT SIZE / ANGLE:
CAMERA MOVE:
LIGHT / PALETTE:
TRANSITION TO NEXT BEAT:
FACTS / SOURCE CHECK:
```

Do not start coding until every line has a real visual concept. The plan must not be one generic establishing scene reused with new labels.

## 5. World kit (`example/src/core/world.js`)

Import: `import * as W from './core/world.js'`.

- `W.sky({ top, bottom, sun, clouds, time, seed })` — full sky, sun and deterministic drifting clouds.
- `W.hills({ horizon, back, front, time })`, `W.ground({ y, color, horizon })` — layered landscape and ground.
- `W.cityBlock({ horizon, seed, count, minH, maxH })` — varied urban block with side faces, rooflines and window rhythm.
- `W.road({ horizon, bottom, color, sidewalk, vanishingX })` — perspective road, kerb, sidewalk and lane marks.
- `W.tree(x, y, scale, seed)` — foliage and trunk with a ground contact.
- `W.person({ x, y, scale, seed, skin, hair, shirt, pants, facing, action, walk, bag, beard, hat })` — individually varied character. Actions include `stand`, `walk`, `point`, `phone`, `wave` and `shrug`.
- `W.crowd({ x, y, count, spacing, scale, seed, depth, actions })` — seeded crowd variation; still inspect spacing and silhouettes in the actual composition.
- `W.storefront({ x, y, w, h, depth, sign, wall, trim, glass, awning })` — 3/4-view shop with return wall, sign, glazed display, shelves, entrance and lighting.
- `W.telecomTower({ x, y, h, sway, badge, signal })` — triangulated lattice tower, panels and optional signal arcs.
- `W.van({ x, y, scale, color, brand })` — detailed delivery vehicle.
- `W.smartphone({ x, y, scale, rotation, mode, label, subLabel, amount })` — physical device with metal edge, glass reflections and a contextual screen (`call`, `data` or default).
- `W.signalWaves(x, y, progress, color)` — source-anchored signal arcs.
- `W.environment({ time, seed, urban, roadY })` — quick full environment; add story-specific buildings / characters / props after it.

These are building blocks, not automatic story decisions. The director must pick and compose the right assets for each line. Use the normal `K.depthLayer(depth, camera, drawFn)` to separate parallax planes. Depth 0 is far; 0.5 is the world; 1 is foreground.

## 6. Existing Paper Atlas kit

`import * as K from './core/kit.js'` remains supported for genuine history / map / archival elements:

- Relief and editorial: `K.cut`, `K.parchment`, `K.grain`, `K.contactShadow`, `K.glow`, `K.atmosphere`.
- Depth and camera: `K.depthLayer`, `K.floorPlane`, `cameraPath`.
- Maps: `K.map`, `K.landPts`, `K.dashedRoute`, `K.compass`, `K.label`.
- Historical props: `K.figure`, `K.hall`, `K.harbor`, `K.ship`, `K.ribbon`, `K.seal`, `K.timeline`, `K.slip`.

Do not use `K.parchment()` as a default background in every shot. Do not use `K.figure()` to populate every crowd; prefer individually composed `W.person()` characters and `W.crowd()` only where the crowd genuinely belongs.

## 7. Captions

- 2–4 words per beat. Keep the spoken phrase intact and highlight one meaningful keyword.
- Captions must not cover faces, signage, hands, products, vehicles, or the physical action.
- Use the existing timing system; captions land on the spoken word, not before the scene makes sense.
- Use a consistent, legible type treatment. Captions support the film; they are not the visual subject.

## 8. QA gate — every film

Render `node tools/capture.mjs sheet review/all.jpg 0.5 9`, inspect the entire sheet, then inspect full-size key frames from every shot.

For **each narration beat**, answer YES to all:

- Does the frame show the exact thing the narration is describing?
- Is the location / era / business / object recognisable without reading a label?
- Are there at least two clear depth planes, and three for wide environment shots?
- Does the architecture show volume and openings rather than a flat rectangle?
- Are people differentiated by silhouette, pose, clothing and scale?
- Does the main action occur on the correct spoken word?
- Does the camera reveal something new rather than merely enlarging the same drawing?
- Is the lighting consistent, with believable contact and cast shadows?
- Are materials distinguishable, and is the colour palette appropriate to the scene?
- Is the composition different enough from adjacent shots?
- Are the facts, signs and props grounded in the research?

If any answer is NO, redesign the scene. Do not approve it by adding extra shadows or more labels. **A film is not finished until the whole contact sheet has been visually inspected.**

## 9. Honest quality boundary

This engine produces authored 2D / 2.5D illustrations, not photorealistic humans or true 3D simulation. The goal is to reach the reference's richness, legibility, environmental detail and storytelling discipline using code-drawn illustrations. Human faces, hands, crowds and highly complex organic forms remain stylised; add detail selectively where the camera is close. Do not claim photorealism.


## Paper Atlas audited production rules (4.0)

- Use one of the named palettes (`daylight`, `coldNight`, `warmInterior`, `firstLight`) per shot. The palette is activated before a shot draws; colours in the environment and legacy kit resolve through semantic roles.
- Every person must have an individual look and a purposeful action. The Canvas-only toon renderer is adapted from the already-shipped Tall Tale character draw layer; the 3D class is not imported and no Three.js dependency is added.
- Draw opaque scenery in strict far → middle → near → foreground order. The runtime depth audit rejects a reversed layer.
- Every shot declares a distinct camera move grammar and a real camera path. Adjacent shots may not repeat the same camera move.
- A visual change is required at least every two seconds; the opening shot now has explicit visual reveals. The release gate checks declared reveal timing.
- Facts shown on screen must be sourced from `script.json` `figures`; the display number is validated against the value and the spoken phrase must occur in narration text.
- Landmarks must show identifying architecture. Maps must use a contrasting water/land field before coastline detail.
- Captions default off for YouTube output and can be enabled with `captions.enabled: true`.
- 16:9 and 9:16 are selectable output sizes. Use `src/core/frame.js` responsive helpers for new compositions. The shipped example remains portrait-composed.
- Rendering and frame-by-frame visual inspection are release requirements, not optional notes.

- Every shot must carry one warm subject against one cold counterpoint; the warm element is the subject the narration is about. Do not apply this as a fixed colour overlay—express it through the selected palette, light source and story object.

## 10. Motion layer (`example/src/core/motion.js`, `world.js`, `src/demo/`)

The engine already animated walking: `toon.js` draws legs from a `phase`, `world.js person()` takes `action` + a walk phase + a bob, `crowd()` and `kit.js figure()` exist. What was missing was that films called them with `action: 'stand'` and never advanced a phase. Use these before building anything new.

**Rule for using motion (the governing rule, from the user):** use what the shot needs, and do not leave out what it needs. Motion is motivated by the spoken line, never added as decoration: no rain unless the line is outside in weather, no figure animated unless the line is about that figure. The defect to avoid is a line that describes an action while the picture stands still. A line that states a fact is allowed a still frame.

### Primitives

| Primitive | Call | Kind of line that justifies it |
|---|---|---|
| Walk cycle | `W.person({ x, y, scale, action:'walk', walk: phase, facing })` | "people were still walking past the shop" |
| Crowd lanes | `W.walkers({ t, lanes:[{ y, scale, speed, count, dir, tint }], span, x })` | "the street was busy" / "the crowd kept coming" |
| Path travel | `W.personOnPath({ t, path, speed, scale, loop })` | "he crossed the road to the door" / "she walked up the steps" |
| Rain | `M.rain({ t, count, speed, len, slant, area })` | "it was raining when he got there" |
| Snow / fog | `M.snow({...})`, `M.fog({ t, y, height, alpha, bands })` | "the morning fog had not lifted" |
| Hand | `M.hand({ x, y, angle, size, grip, open, curlDir, sleeve, skin })` — two joints per finger, jointed thumb | "he put his hand out" |
| Held object | `M.propSIM(x, y, rot, size)` | the SIM card, a ticket, a card |
| Exchange | `M.exchange({ t, at, dur, size, meet, take, gap, item, itemSize, a, b })` | "he handed the SIM over the counter" |
| Door | `M.door({ x, y, w, h, open, hinge, glass, interior })` | "the door swung open" |
| Door timeline | `M.openClosed({ t, at, openDur, holdDur, closeDur })` | the same door across a shot |
| Steps | `M.stairs({ x, y, steps, rise, run, dir, tread })`, `M.stairPath(st)` | "he climbed the two steps" |
| Clock | `M.clock({ x, y, r, t, rate, hour0, minute0 })` | "by nine the shop was open" (rate 24 = a day in an hour; rate 1 = real time) |

Every primitive is a pure function of `t`: same `t` gives the same frame, so a re-render is identical and any frame can be pulled alone. All sizes derive from `W`/`H`, so 16:9 and 9:16 both work; nothing is hard-coded to 1080.

The walk phase is tied to **distance**, not time (`phase = dist / (stride × figureHeight) × TAU`), so feet do not slide: a figure that moves faster steps faster, and a figure standing still does not walk on the spot. `person()` counter-swings the arms against the legs on the same phase, adds a slight forward lean while walking, and `walkers()` wraps figures around the lane instead of popping them.

### Demo

`src/demo/` is a motion test film, not a style example: five shots, 19.4 s, no captions, no narration, camera completely still.

```
ASPECT_RATIO=16:9 PAGE=demo.html node tools/capture.mjs video renders/motion-demo-light.mp4
ASPECT_RATIO=16:9 PAGE=board.html node tools/capture.mjs frames review/motion "0.6"
```

D1 street (crowd, rain, wet road) → D2 hand-over (two hands, SIM, inside the shop) → D3 clock turning fast over the crowd → D4 steps, door, a customer going in → D5 deliberately still: the card alone on the counter, because its line is a fact.

**Street furniture:** `src/demo/scene.js roadDetail(t)` gives the road what a street has by day — a painted edge line, lane dashes, a drain, parked vehicles from `world.js van()`, and two figures crossing in the mid-ground. In daylight the road has no glow to fill it, so it needs something in it; a wide empty grey is a bug, not a style.

**Palette:** every shot runs on `daylight`. The street set reads the active palette (`isNight()` in `src/demo/scene.js`) and adapts itself: sun and no stars by day, no lit lamp pool, a road that does not fall to black, slate rain streaks, a pale sky sheen on the wet road. Switching a film between daylight and night is one word per shot in `buildDemoShots()`; nothing in the set needs rebuilding. The light palette is the default the user asked for: the palette comes from the video and the topic, and the dark theme is not wanted.

**Known conflict, not resolved in code:** the release gate in section 8 and the 4.0 rules require every shot to declare a distinct camera move and a real camera path. D5 has no camera move, on purpose. A fact line does not need one, so the gate as written rejects a legitimate still shot. Either the gate learns an explicit `camera: 'none'` exception for fact beats, or the still shot has to give up its stillness to camera creep. Not fixed here; recorded so it is a decision, not a surprise.
