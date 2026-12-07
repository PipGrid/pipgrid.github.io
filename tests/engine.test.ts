import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGrid, setCell, floodFill, invertGrid, resizeGrid, countOn, mirrorPoints, linePoints } from '../src/lib/grid.ts';
import { findRuns } from '../src/lib/geometry/pills.ts';
import { buildScene, UNIT } from '../src/lib/geometry/scene.ts';
import { sceneToSvg } from '../src/lib/render/svg.ts';
import { sampleRaster, DEFAULT_SAMPLE } from '../src/lib/sampling/raster.ts';
import { matrixText } from '../src/lib/sampling/text.ts';
import { encodeBytes, decodeBytes, sanitizeStyle } from '../src/lib/persist.ts';
import { DEFAULT_STYLE, Shape, PillAxis, ColorMode, Dither } from '../src/lib/types.ts';
import { PRESETS } from '../src/lib/presets.ts';

const style = (patch = {}) => ({ ...DEFAULT_STYLE, sizeByTone: false, margin: 0, ...patch });

test('grid basics: clamp, paint, symmetry, invert, resize', () => {
  const g = createGrid(2, 500);
  assert.equal(g.cols, 4);
  assert.equal(g.rows, 128);
  const h = createGrid(8, 8);
  assert.deepEqual(mirrorPoints(h, 1, 2, { h: true, v: true }).length, 4);
  assert.deepEqual(mirrorPoints(h, 3, 3, { h: false, v: false }), [[3, 3]]);
  setCell(h, 0, 0, { on: true });
  assert.equal(countOn(h), 1);
  invertGrid(h);
  assert.equal(countOn(h), 63);
  const r = resizeGrid(h, 10, 10);
  assert.equal(countOn(r), 63);
  assert.equal(linePoints(0, 0, 3, 3).length, 4);
});

test('flood fill stops at boundaries', () => {
  const g = createGrid(6, 6);
  for (let y = 0; y < 6; y++) setCell(g, 3, y, { on: true });
  floodFill(g, 0, 0, { on: true });
  assert.equal(countOn(g), 6 + 18);
});

test('pill runs: horizontal, vertical, auto', () => {
  const g = createGrid(5, 5);
  // L shape: row 0 x0..x3, column 0 y1..y3
  for (let x = 0; x < 4; x++) setCell(g, x, 0, { on: true });
  for (let y = 1; y < 4; y++) setCell(g, 0, y, { on: true });
  const c = () => '#000';
  assert.equal(findRuns(g, c, PillAxis.Horizontal).length, 4);
  assert.equal(findRuns(g, c, PillAxis.Vertical).length, 4);
  const auto = findRuns(g, c, PillAxis.Auto);
  assert.equal(auto.length, 2);
  assert.deepEqual(auto.map((r) => [r.dir, r.len]), [['h', 4], ['v', 3]]);
});

test('auto pills prefer the longer direction (2-wide stem)', () => {
  const g = createGrid(8, 8);
  for (let y = 0; y < 6; y++) {
    setCell(g, 3, y, { on: true });
    setCell(g, 4, y, { on: true });
  }
  const runs = findRuns(g, () => '#000', PillAxis.Auto);
  assert.equal(runs.length, 2);
  assert.ok(runs.every((r) => r.dir === 'v' && r.len === 6));
});

test('pill runs never merge different colors', () => {
  const g = createGrid(4, 4);
  for (let x = 0; x < 4; x++) setCell(g, x, 0, { on: true, ink: x < 2 ? 0 : 1 });
  const s = style({ shape: Shape.Pill, colorMode: ColorMode.Palette, palette: ['#111111', '#eeeeee'] });
  const scene = buildScene(g, s);
  assert.equal(scene.groups.length, 2);
  assert.equal(scene.count, 2);
});

test('flush squares merge into row rects', () => {
  const g = createGrid(8, 4);
  for (let x = 0; x < 8; x++) setCell(g, x, 1, { on: true });
  const scene = buildScene(g, style({ shape: Shape.Square, gap: 0 }));
  assert.equal(scene.count, 1);
  const p = scene.groups[0].prims[0];
  assert.ok(p.t === 'rect' && p.w === 8 * UNIT);
});

test('svg serializer: viewBox, background, transparent, groups', () => {
  const g = createGrid(4, 4);
  setCell(g, 1, 1, { on: true });
  const svg = sceneToSvg(buildScene(g, style({ shape: Shape.Circle, margin: 1 })));
  assert.match(svg, /viewBox="0 0 60 60"/);
  assert.match(svg, /<rect width="60" height="60" fill="#141414"\/>/);
  assert.match(svg, /<g fill="#ff6a13">/);
  assert.match(svg, /<circle cx="25" cy="25" r="4.4"\/>/);
  const clear = sceneToSvg(buildScene(g, style({ transparentBg: true })));
  assert.doesNotMatch(clear, /<rect width=/);
});

test('raster sampling: dark ink, alpha ignored, dithering produces mix', () => {
  const W = 4;
  const H = 4;
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const left = i % W < 2;
    data.set(left ? [0, 0, 0, 255] : [0, 0, 0, 0], i * 4);
  }
  const g = sampleRaster({ width: W, height: H, data }, 4, 4, { ...DEFAULT_SAMPLE, contrast: 1 });
  assert.deepEqual([...g.on.slice(0, 4)], [1, 1, 0, 0]);
  const grey = new Uint8ClampedArray(16 * 16 * 4).fill(128);
  for (let i = 3; i < grey.length; i += 4) grey[i] = 255;
  const d = sampleRaster({ width: 16, height: 16, data: grey }, 16, 16, { ...DEFAULT_SAMPLE, contrast: 1, dither: Dither.FloydSteinberg });
  const n = countOn(d);
  assert.ok(n > 80 && n < 176, `expected about half on, got ${n}`);
});

test('matrix text is centered and scaled by whole cells', () => {
  const g = matrixText('A', 16, 16, { tracking: 1, leading: 1, scale: 0 });
  // 5x7 at scale 2 -> 10x14
  let minX = 99, maxX = -1;
  for (let i = 0; i < g.on.length; i++) if (g.on[i]) { const x = i % 16; minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  assert.equal(maxX - minX + 1, 10);
  assert.equal(minX, 3);
});

test('persist round trip and style sanitizing', () => {
  for (const p of PRESETS) {
    const doc = p.build();
    const back = decodeBytes(encodeBytes(doc));
    assert.ok(back);
    assert.deepEqual([...back!.grid.on], [...doc.grid.on]);
    assert.deepEqual(back!.style, doc.style);
  }
  const s = sanitizeStyle({ shape: 'hexagon' as never, gap: 9, fg: 'zzz', palette: ['#fff'] });
  assert.equal(s.shape, DEFAULT_STYLE.shape);
  assert.equal(s.gap, 0.6);
  assert.equal(s.fg, DEFAULT_STYLE.fg);
  assert.deepEqual(s.palette, DEFAULT_STYLE.palette);
});

test('every preset renders to valid-looking svg', () => {
  for (const p of PRESETS) {
    const { grid, style: st } = p.build();
    assert.ok(countOn(grid) > 0, p.id);
    const svg = sceneToSvg(buildScene(grid, st));
    assert.ok(svg.startsWith('<svg') && svg.trimEnd().endsWith('</svg>'));
    assert.doesNotMatch(svg, /NaN|undefined/);
  }
});

test('formats: grid reshapes to aspect, frame pads to exact ratio', async () => {
  const { gridForFormat, FORMATS, Format } = await import('../src/lib/types.ts');
  assert.deepEqual(gridForFormat(Format.Wide, 32, 32), [57, 32]);
  assert.deepEqual(gridForFormat(Format.Story, 32, 32), [32, 57]);
  assert.deepEqual(gridForFormat(Format.Post, 32, 32), [32, 40]);
  assert.deepEqual(gridForFormat(Format.Square, 64, 32), [32, 32]);
  const [c, r] = gridForFormat(Format.Wide, 128, 128);
  assert.ok(c <= 128 && r <= 128);
  for (const f of ['wide', 'story', 'post', 'square'] as const) {
    const g = createGrid(...gridForFormat(f, 24, 24));
    setCell(g, 0, 0, { on: true });
    const sc = buildScene(g, style({ format: f, margin: 1 }));
    const want = FORMATS[f].w / FORMATS[f].h;
    assert.ok(Math.abs(sc.width / sc.height - want) < 1e-9, f);
    assert.ok(sc.ox >= UNIT && sc.oy >= UNIT, `${f} keeps margin`);
  }
});
