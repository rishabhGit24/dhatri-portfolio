# deeeee. portfolio

Static portfolio site for Dhatri N Prasad, built from the Figma file with React 19, TypeScript, Vite and React Router. No backend; deploys to Vercel as a static site.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run lint
npm run format
```

Handy URL parameters: `?theme=grape|jam|moss` (sets and remembers the colourway), `?menu=open` (opens the menu).

## Deploying to Vercel

Import the repo in Vercel and set **Root Directory** to `web`. Vercel auto-detects Vite (build `npm run build`, output `dist`). `vercel.json` rewrites every path to `index.html` so deep links like `/branding/oasis` work.

## How the layout works

- **Design pixels.** The Figma frames are 1440 px wide. Every size in CSS is written in design px times `--u`, the rendered size of one design pixel: `width: calc(282 * var(--u))`. `useDesignScale()` keeps `--u` in sync with the viewport, so pages scale exactly with the design on every screen: below 1008 px wide the frame fills the width; from 1008 to 1512 px it is drawn at 0.7 (a 1008 px column); wider screens get a centred column two thirds of the viewport wide. Tune `BASE_SCALE` / `WIDE_FRACTION` in `src/hooks/useDesignScale.ts` (and the `--u` fallback in `tokens.css`). In TSX use `u(282)` and `boxStyle({ x, y, w, h })` from `src/lib/units.ts`.
- **The home page** fits the whole 1440×1350 frame inside the viewport (it never scrolls).
- **Themes.** `src/styles/tokens.css` defines Grape, Jam and Moss (Moss is the default). Components only use the tokens (`--c-bg`, `--c-logo`, `--c-bubble`, …). Theme and custom-cursor choices persist in `localStorage`.
- **Shared motion.** `src/styles/motion.css`: `.lift-on-hover` (the pop-up on clickable project images), `.wiggle-on-hover` / `.wiggle-target` (arrows, flowers, play buttons) and the fade used by every hover label. Tune them with the `--lift-*` and `--wiggle-*` variables.

## Project structure

```
src/
  app/            App shell, routes, providers (settings, UI state, lightbox)
  components/
    layout/       SiteHeader, SiteFooter (theme picker + cursor toggle), MenuOverlay, PageShell
    ui/           HoverLabel, ProjectTile, SkeletonTile, Card, BackLink, Lightbox, StarCursor, PillButton
    artboard/     Artboard (design slices) + Sprite / ImageButton overlays
  content/        site.ts (contact details), catalog.ts (categories + projects)
  features/       home, overview (level 2), projects/<slug> (level 3), music, not-found
  hooks/, lib/    design scale, pointer, media queries, units, wobble shapes
  styles/         fonts, tokens, motion, global
  assets/         chrome SVGs, fonts, thumbs, home art, projects/<slug>/ (generated)
tools/figma-export/   Python pipeline that turns Figma exports into assets + manifests
```

Levels: **1** home → **2** category overviews (`/branding`, `/illustrations`, `/advertising`, `/experimental`) → **3** project pages (`/branding/oasis`, …). Level 2 keeps the header and footer sticky; level 3 keeps the header sticky and puts the footer at the end.

## Adding a project

1. Export the Figma frame as **PDF** (best: vectors, original images and crisp text) into `design/raw/`.
2. Add a page script in `tools/figma-export/pages/<slug>.py` (copy `memento_mori.py`): card rect, sprites that should move, images that open in the lightbox.
3. Run it (see below). It writes `src/assets/projects/<slug>/` with WebP slices and a typed `manifest.ts`.
4. Create `src/features/projects/<slug>/<Name>Page.tsx` using `ProjectLayout`, `ProjectCard`, `Artboard`, `Sprites` and `ImageButtons`.
5. Register it in `src/content/catalog.ts`, `src/app/routes.tsx` and the overview grid in `src/features/overview/CategoryPages.tsx`. Add a thumbnail in `tools/figma-export/extract_thumbs.py`.

## Regenerating assets from Figma exports

```bash
python3 -m venv .venv && .venv/bin/pip install -r tools/figma-export/requirements.txt
PYTHON=.venv/bin/python tools/figma-export/run.sh chrome          # header/footer SVGs
PYTHON=.venv/bin/python tools/figma-export/run.sh memento_mori    # one page
PYTHON=.venv/bin/python tools/figma-export/run.sh all             # every page
```

The menu's hand lettering has no Figma export, so it is traced from the canvas screenshot `design/menu-frames.png`: `python tools/figma-export/extract_menu_lettering.py` writes `src/components/layout/MenuOverlay/lettering.ts`.

The home page art stops at the girl's ankles, so the soles of her boots are added below it: `python tools/figma-export/extract_home_boots.py` fits `design/girl-black.png` (grape, jam) and `design/girl-brown.png` (moss) to her legs and writes `src/assets/home/boots-<theme>.webp` and `src/features/home/bootsBox.ts`. The original art is also kept in `design/home-art/`.

`FIGMA_SRC` defaults to `../design/raw`. Some pages have a follow-up script that must run after the main one (it writes into the same asset folder): `dettol_hover` after `dettol` (`all` runs them in that order). Key helpers in `figlib.py`: `vec_svg` (rebuild vectors as SVG, mapping a colour to `currentColor` for theming), `matte` (exact transparent render of any region via white/black difference matting), `key_out` (line art from flat-background PNGs).

## Fonts and third-party content

- **Satoshi** (Indian Type Foundry, ITF Free Font License): body copy, matches the Figma text.
- **Gaegu** (SIL OFL): used where the design has no hand-drawn lettering (hover labels, headings, footer credit). The menu uses the design's own lettering, traced to SVG. The design's hand lettering itself is used as extracted artwork wherever it exists.
- **Now playing** fetches 30 s previews and artwork from Apple's public iTunes Lookup API at runtime (stored URLs are fallbacks) and plays 15 s per click.
