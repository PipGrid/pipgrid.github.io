<p align="center">
  <img src="public/icon-192.png" width="72" height="72" alt="Pipgrid logo" />
</p>

<h1 align="center">Pipgrid</h1>

<p align="center">
  <b>Turn text, photos and doodles into dot matrix, pixel and halftone graphics.</b><br />
  Free. In your browser. Clean SVG out.
</p>

<p align="center">
  <a href="https://pipgrid.github.io/"><b>Open Pipgrid</b></a>
  &nbsp;·&nbsp;
  <a href="https://pipgrid.github.io/dot-matrix-text-generator/">LED text</a>
  &nbsp;·&nbsp;
  <a href="https://pipgrid.github.io/halftone-generator/">Halftone</a>
  &nbsp;·&nbsp;
  <a href="https://pipgrid.github.io/pixel-art-generator/">Pixel art</a>
</p>

<p align="center">
  <img src="public/og-image.png" alt="The word PIPGRID drawn in orange LED dots" width="100%" />
</p>

---

## Why Pipgrid

Dot matrix lettering, halftone portraits and pixel icons look simple, but making them by hand in Figma or Illustrator means placing hundreds of circles one by one. Pipgrid does the grid for you. Type, draw or drop an image, pick a cell shape, and copy a ready vector into your design.

- **Made for designers.** Copy SVG and paste into Figma: every dot is a real, editable vector, grouped by color.
- **Private by design.** Nothing is uploaded. Your images never leave the browser.
- **Zero friction.** No account, no watermark, no export limits. Your work autosaves on your device.

## What you can make

| | |
|---|---|
| <img src="docs/screenshots/02-led-text.png" alt="HELLO WORLD in amber LED dots on a 16:9 canvas" /> | <img src="docs/screenshots/03-photo-to-halftone.png" alt="A landscape photo converted into white halftone dots on blue" /> |
| **LED and dot matrix text.** A built-in 5x7 font that stays sharp on any grid, plus sans, mono and serif for big sizes. | **Photo to halftone.** Dot size follows the image tone. Add Floyd-Steinberg or ordered dithering for a print feel. |
| <img src="docs/screenshots/04-connected-pills.png" alt="A geometric mark built from orange rounded capsules" /> | <img src="docs/screenshots/05-export-svg-png.png" alt="A black pixel heart on yellow with the export panel open" /> |
| **Connected pills.** Neighboring cells melt into smooth capsules: by rows, by columns, or automatically. | **Pixel icons and posters.** Mirror drawing, fill, palettes, and exact-size formats for social and slides. |

## Features

- **Three ways in:** draw on the grid, type text, or drop, paste or upload any PNG, JPG, WebP or SVG
- **Six cell shapes:** square, rounded, dot, diamond, cross and connected pill, with adjustable gap
- **Halftone controls:** size by tone, threshold, contrast, ink boost, diffuse and ordered dithering
- **Color:** solid, 2 to 6 color palettes, or the original image colors, plus 10 curated presets from Swiss Red to Amber Matrix
- **Formats:** Wide 1920x1080, Story 1080x1920, Post 1080x1350, Square 1080x1080, or free size
- **Export:** SVG file, one-click Copy SVG for Figma and HTML, PNG at 1x, 2x or 4x
- **Comfort:** undo and redo, mirror X and Y, zoom, keyboard shortcuts, and share links that carry the whole design

## Use it for

Brand marks and logo explorations · LED signage and scoreboard mockups · Album covers and posters · Social posts and stories · Halftone portraits · App and game icons · Website hero patterns · Merch and print textures

## Keyboard shortcuts

| Keys | Action |
|---|---|
| `B` `E` `G` | Brush, eraser, fill |
| `Ctrl/Cmd` + `Z`, `Shift` + `Z` | Undo, redo |
| `Ctrl/Cmd` + `S` | Download SVG |
| `Ctrl/Cmd` + `Shift` + `C` | Copy SVG |
| `Ctrl/Cmd` + `V` | Paste an image |
| `+` `-` `0` | Zoom in, out, fit |
| Arrow keys | Nudge the artwork |

## Feedback

Found a bug or have an idea? [Open an issue](../../issues). Made something with Pipgrid? Share it, we would love to see it.

---

<details>
<summary><b>For developers</b></summary>

Static site built with Astro, TypeScript and Tailwind CSS v4. The grid engine in `src/lib` is framework-free and covered by `node:test`.

```sh
npm install
npm run dev       # http://localhost:4321
npm test          # engine tests, Node 22+
npm run build     # type check and build to dist/
```

**Deploy:** push to `main`, then set Settings, Pages, Source to GitHub Actions. The workflow in `.github/workflows/deploy.yml` reads `site` and `base` from `actions/configure-pages`, so it works for `<org>.github.io`, a project subpath, or a custom domain (add `public/CNAME`).

**Where things live:** `src/lib` (grid model, samplers, pill merging, SVG and canvas renderers), `src/scripts/app.ts` (UI controller), `src/components` (inspector panels), `src/lib/site.ts` (brand copy and landing pages).

</details>
