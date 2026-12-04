# Vishal Shasi – portfolio

Portfolio site for Vishal Shasi, Process Engineer, live at [vishalshasi.work](https://www.vishalshasi.work).
Each role in his career is paired with a 3D model from that industry, shown on a pinned "stage" while the role is read.

## Run it

Requires Node.js 22.12 or later.

```bash
npm ci            # install exactly what package-lock.json lists
npm run dev       # http://localhost:8080
npm run build     # type-check, then build to dist/
npm run preview   # serve dist/ with the same security headers as production
npm test          # content checks (every role has a model, every file exists, ...)
npm run lint
```

## How the page works

- **One scroll, no tabs.** Hero → results → experience → skills → about → education → contact.
- **Drawing set.** The page reads like a set of engineering drawings. The landing portrait sits in the hub of a spur gear (it and its pinion turn in mesh as you scroll, where the browser supports scroll-driven animations). Every other section has its own line drawing on a patch of drafting grid, always beside the heading and never behind body text: a control chart (results), a flow process chart (experience), a value stream map (skills), a bracket in third-angle projection (about), a stress–strain curve (education) and a bolted joint (contact). They live in [`src/components/SectionDrawing.tsx`](src/components/SectionDrawing.tsx); placement per layout is the `.sheet-*` rules in `src/styles.css`.
- **Experience stage.** While a role is on screen, its model sits on the stage. Moving to another role slides the next model in like parts on a conveyor. Scrolling through a role drives its animation (folder opens, printer lid lifts, CNC work light, furnace heat, turbine spools up, truck headlights). Drag sideways or use the arrow keys to turn a model; vertical swipes still scroll the page.
- **Phones (priority).** The stage is a band pinned under the top bar and the role text scrolls beneath it. Nothing blocks the first paint: no loading screen and no motion-permission prompt. Tilt control is an opt-in button on the stage.
- **Two-page layout.** Landscape screens 560 px and wider (laptops, tablets, landscape phones, iPhone Duo unfolded) show the stage as the left page and the text as the right page. The gutter sits on the centre line, which is where iPhone Duo folds, so no text lands on the crease.
- **iPhone Duo.** Folded (382 px wide) uses the phone layout. Unfolded in landscape (951 px) uses the two-page layout. If Safari's experimental Viewport Segments API is turned on (Settings › Apps › Safari › Advanced › Feature Flags), the pages snap to the real fold, and in the half-folded "laptop" pose the stage fills the top half.
- **Lazy 3D.** three.js and the models load after the text, one model at a time as the reader approaches it. With Data Saver on, models wait for a tap. Rendering pauses when the stage is off screen, and falls back to a message if WebGL is unavailable.

## Editing content

All text lives in [`src/data/portfolioData.ts`](src/data/portfolioData.ts): personal details, results board, roles, projects, skills, education and certifications.

- **Add a role:** add an entry to `roles` (newest first) and give it a `model` id from [`src/data/models.ts`](src/data/models.ts). Each model can be used by one role.
- **Write roles to be skimmed:** `headline` is the one line someone takes in at a glance; `impact` holds up to three results shown big (they count up as they come into view, and the first one also rides on the 3D stage); each of the `highlights` starts with a short `lead` that says what changed (it gets underlined in yellow as it scrolls in) and a `detail` that says how. The role facts follow the résumé in `public/resume.pdf`.
- **Featured project:** a project appears inside the role whose id matches its `roleId`.
- **Results board:** entries in `results` link to a role by `roleId`. Give `before` and `after` only when both numbers are known.
- **Certifications under the name:** mark up to four entries in `certifications` with `featured: true` (and a `short` label if the name is long). They show as tags under the name and link to the full list in Education and certifications.
- `npm test` checks that ids line up and every referenced file exists in `public/`.

## 3D models

| Folder | What's in it |
| --- | --- |
| `models-src/originals/` | Original Sketchfab downloads. Not deployed. |
| `models-src/transformed/` | gltfjsx `--transform` versions the previous site used. |
| `src/assets/models/` | Web versions the site loads (built from `transformed/`). |

`npm run models` rebuilds the web versions: it simplifies dense meshes, re-encodes textures as WebP (≤1024 px), and compresses geometry with Draco. The folder is the exception: its opening is baked as one morph target per frame, so the script keeps only the part the site plays (every third frame of the first 3.5 s) and uses Meshopt, leaving the morph normals at full precision (quantized, the cover's inside rendered black). The tools aren't site dependencies; the script prints the one-line install command if they're missing. The Draco decoder is self-hosted in `public/draco/`, so no third-party CDN is used.

It then runs `scripts/measure-models.mjs`, which measures each model once (size, centre, footprint, allowing for the poses it animates through) and writes [`src/data/modelFraming.ts`](src/data/modelFraming.ts), so the browser never has to scan a model's vertices. Re-run `npm run models` after replacing a model or changing its `view.pose`; `npm test` fails if the framing is out of date.

To change how a model is framed (resting angle, camera height, zoom), edit its `view` in `src/data/models.ts`. `reflections`, `clearcoat` and `glow` there tune how a model picks up the studio lights (the black truck uses all three).

The stage is a dark photo studio built in code ([`src/three/StudioLights.tsx`](src/three/StudioLights.tsx)): an overhead softbox, cool and warm side strips and a rim light, plus a contact shadow under each model. It renders only when something moves (scrolling, dragging, a model change, the turbine spinning), at a fixed resolution.

Keeping it smooth:
- **Models are warmed up before they come on stage** ([`src/three/registry.ts`](src/three/registry.ts)): the next and previous roles' models are downloaded, their shaders compiled in the background and their textures uploaded while you read the current role. Compiling a shader on first draw froze the page for about 160 ms per material on a Mac.
- **The set of lights never changes.** Adding or removing a light makes three.js recompile every material in the scene, so per-model lighting effects (the CNC's work light, the furnace's heat) drive one accent light that is always there ([`src/three/accent.ts`](src/three/accent.ts)).

## Deploying

Vercel builds with `npm ci && npm run build` and serves `dist/` ([`vercel.json`](vercel.json)). It also sets the security headers (CSP, no framing, no sniffing) and long-lived caching for hashed assets. Push a branch to get a preview URL to check on a phone before merging to `main`.

## Stack

React 19, Vite 8, TypeScript 6, Tailwind CSS 4, three.js r187, React Three Fiber 9, drei 10, zustand 5. The lockfile is committed so builds are reproducible; `npm audit` reports 0 vulnerabilities as of December 2026.

```
src/
├── components/          Page sections; career/ holds the stage and role chapters
├── data/                portfolioData.ts (content), models.ts (3D model registry)
├── hooks/               Scroll tracking, drag/keyboard input, tilt, media queries
├── three/               Lazy-loaded 3D code: canvas, lighting, camera framing, models
├── state/               Shared stage state (active role, per-frame motion values)
└── styles.css           Design tokens and layout (Tailwind 4)
public/                  Résumé, certificates, logos, fonts, Draco decoder, icons
models-src/              Model sources (not deployed)
scripts/                 optimize-models.mjs
```

## Credits

3D models, used under Creative Commons licences and compressed and simplified for the web:

- [CNC Machine](https://sketchfab.com/3d-models/cnc-machine-af387e70d78a4ba4886af58dd7aec96b) by [Khushbushah](https://sketchfab.com/Khushbushah), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Ford F150 Raptor](https://sketchfab.com/3d-models/ford-f150-raptor-5bde9684bf6d40e0902ee8e482ad1063) by [Outlaw Games™](https://sketchfab.com/Outlaw_Games), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- [Schaefer Gas Aluminum Furnace](https://sketchfab.com/3d-models/schaefer-gas-aluminum-furnace-1ff6be358af648e9aa94de221bad73aa) by [The Schaefer Group](https://sketchfab.com/schaefergroup), [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)
- [Document File Folder](https://sketchfab.com/3d-models/document-file-folder-11390179bba7462484d344e2fe22c703) by [Kami Rapacz](https://sketchfab.com/kuroderuta), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Resin 3D Printer](https://sketchfab.com/3d-models/resin-3d-printer-b77b9c1c4c1b4a35a867beebeac5de60) by [YouniqueĪdeaStudio](https://sketchfab.com/sinnervoncrawsz), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Turbine-01](https://sketchfab.com/3d-models/turbine-01-e03a3c7ce147460e948f56573d1fdf87) by [Karan.Dhindsa](https://sketchfab.com/Karan.Dhindsa), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Typeface: [Archivo](https://github.com/Omnibus-Type/Archivo), SIL Open Font License (`public/fonts/OFL-Archivo.txt`).

Site content © Vishal Shasi. All rights reserved. Website by Vinay Shasi.
