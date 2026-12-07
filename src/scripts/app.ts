/**
 * UI controller. Owns the document state and wires DOM controls to the pure engine in src/lib.
 * No framework: the UI is static Astro markup, this module only reads and writes it.
 */
import { clampSize, createGrid, floodFill, flipGrid, invertGrid, clearGrid, linePoints, paintSymmetric, resizeGrid, shiftGrid, countOn, type CellPaint } from '../lib/grid.ts';
import { buildScene, UNIT, type Scene } from '../lib/geometry/scene.ts';
import { drawScene, sceneToPng } from '../lib/render/canvas.ts';
import { sceneToSvg } from '../lib/render/svg.ts';
import { contrastRatio, hexToRgb, luminance, normalizeHex, packRgb } from '../lib/color.ts';
import { findPalette } from '../lib/palettes.ts';
import { buildPreset, DEFAULT_PRESET_ID, type Doc } from '../lib/presets.ts';
import { History } from '../lib/history.ts';
import { SITE } from '../lib/site.ts';
import { decodeDoc, encodeDoc, loadLocal, saveLocal } from '../lib/persist.ts';
import { DEFAULT_TEXT, textToGrid, type TextOptions } from '../lib/sampling/text.ts';
import { DEFAULT_SAMPLE, sampleRaster, type SampleOptions } from '../lib/sampling/raster.ts';
import { ImageFit, imageFromDataTransfer, loadImage, rasterizeImage, type LoadedImage } from '../lib/sampling/image.ts';
import { ColorMode, FORMATS, Format, gridForFormat, INK_AUTO, InputMode, Shape, TextFont, Tool, type Dither, type ImageChannel, type PillAxis } from '../lib/types.ts';

type Source = { kind: 'draw' } | { kind: 'text' } | { kind: 'image'; img: LoadedImage };

const PNG_BASE_PX_PER_CELL = 16;
const MAX_PNG_SIDE = 8192;

// ---------------------------------------------------------------------------
// DOM helpers

const $ = <T extends HTMLElement = HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el;
};
const $$ = <T extends HTMLElement = HTMLElement>(sel: string): T[] => Array.from(document.querySelectorAll<T>(sel));
const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) && !(t instanceof HTMLInputElement && /^(range|checkbox|color|button)$/.test(t.type));

function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

const formatters: Record<string, (v: number) => string> = {
  pct: (v) => `${Math.round(v * 100)}%`,
  int: (v) => String(Math.round(v)),
  dec: (v) => v.toFixed(2),
  signed: (v) => (v > 0 ? `+${v}` : String(v)),
};

const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

// ---------------------------------------------------------------------------
// State

/** Per-page start state, rendered by Astro as data attributes on [data-app]. */
const pageCfg = { slug: '', preset: DEFAULT_PRESET_ID, mode: InputMode.Draw as InputMode };

let doc: Doc;
let source: Source = { kind: 'draw' };
let scene: Scene;
const history = new History();

const ui = {
  mode: InputMode.Draw as InputMode,
  tool: Tool.Brush as Tool,
  sym: { h: false, v: false },
  brushInk: 0,
  guides: true,
  pngScale: 2,
  /** 1 = fit the stage. Larger values zoom in and let the stage scroll. */
  zoom: 1,
  hover: null as [number, number] | null,
};

let text = 'PIP\nGRID';
const textOpts: TextOptions = { ...DEFAULT_TEXT };
const imgOpts: SampleOptions & { fit: ImageFit } = { ...DEFAULT_SAMPLE, fit: ImageFit.Contain };

// Coalesce rapid edits of one control (typing, slider drags) into one undo step.
let lastRecord = { key: '', t: 0 };
function recordCoalesced(key: string) {
  const now = performance.now();
  if (key !== lastRecord.key || now - lastRecord.t > 900) history.record(doc);
  lastRecord = { key, t: now };
}
function record() {
  history.record(doc);
  lastRecord = { key: '', t: 0 };
}

// ---------------------------------------------------------------------------
// Rendering

const canvas = () => $<HTMLCanvasElement>('#canvas');
let view = { ppu: 1, dpr: 1 };

function render() {
  scene = buildScene(doc.grid, doc.style);
  const stage = $('#stage');
  const pad = 30; // stage padding + canvas border, so "Fit" never shows scrollbars
  const availW = Math.max(64, stage.clientWidth - pad);
  const availH = Math.max(64, stage.clientHeight - pad);
  // Fill the stage. Snap to whole pixels per cell only for tiny cells, where blur would show.
  const fit = Math.min(availW / scene.width, availH / scene.height) * UNIT * ui.zoom;
  const cellPx = fit < 10 && fit >= 2 ? Math.floor(fit) : fit;
  const ppu = cellPx / UNIT;
  $('#zoom-label').textContent = ui.zoom === 1 ? 'Fit' : `${Math.round(ui.zoom * 100)}%`;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  view = { ppu, dpr };

  const c = canvas();
  const cssW = Math.round(scene.width * ppu);
  const cssH = Math.round(scene.height * ppu);
  c.style.width = `${cssW}px`;
  c.style.height = `${cssH}px`;
  const bw = Math.round(cssW * dpr);
  const bh = Math.round(cssH * dpr);
  if (c.width !== bw || c.height !== bh) {
    c.width = bw;
    c.height = bh;
  }
  c.classList.toggle('gm-checker', doc.style.transparentBg);

  const ctx = c.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.setTransform((bw / scene.width), 0, 0, (bh / scene.height), 0, 0);
  drawScene(ctx, scene);
  if (ui.guides) drawGuides(ctx);
  drawHover(ctx);
  scheduleStats();
}

function guideInk(alpha: number): string {
  const bg = doc.style.transparentBg ? '#ffffff' : doc.style.bg;
  const dark = luminance(...hexToRgb(bg)) < 0.3;
  return dark ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
}

function drawGuides(ctx: CanvasRenderingContext2D) {
  const g = doc.grid;
  const { ox, oy } = scene;
  const px = 1 / (view.ppu * view.dpr);
  const W = g.cols * UNIT;
  const H = g.rows * UNIT;
  if (view.ppu * UNIT >= 5) {
    ctx.beginPath();
    for (let x = 1; x < g.cols; x++) if (x % 8) ctx.rect(ox + x * UNIT - px / 2, oy, px, H);
    for (let y = 1; y < g.rows; y++) if (y % 8) ctx.rect(ox, oy + y * UNIT - px / 2, W, px);
    ctx.fillStyle = guideInk(0.09);
    ctx.fill();
  }
  ctx.beginPath();
  for (let x = 8; x < g.cols; x += 8) ctx.rect(ox + x * UNIT - px / 2, oy, px, H);
  for (let y = 8; y < g.rows; y += 8) ctx.rect(ox, oy + y * UNIT - px / 2, W, px);
  ctx.fillStyle = guideInk(0.2);
  ctx.fill();
  if (ox > 0 || oy > 0) {
    ctx.strokeStyle = guideInk(0.25);
    ctx.lineWidth = px;
    ctx.setLineDash([4 * px, 4 * px]);
    ctx.strokeRect(ox, oy, W, H);
    ctx.setLineDash([]);
  }
  ctx.fillStyle = 'rgba(255,79,0,0.85)';
  if (ui.sym.h) ctx.fillRect(ox + W / 2 - px, oy, px * 2, H);
  if (ui.sym.v) ctx.fillRect(ox, oy + H / 2 - px, W, px * 2);
}

function drawHover(ctx: CanvasRenderingContext2D) {
  if (!ui.hover) return;
  const g = doc.grid;
  const { ox, oy } = scene;
  const lw = 1.5 / view.ppu;
  ctx.strokeStyle = '#ff4f00';
  ctx.lineWidth = lw;
  const [hx, hy] = ui.hover;
  const pts: Array<[number, number]> = [[hx, hy]];
  if (ui.sym.h) pts.push([g.cols - 1 - hx, hy]);
  if (ui.sym.v) pts.push([hx, g.rows - 1 - hy]);
  if (ui.sym.h && ui.sym.v) pts.push([g.cols - 1 - hx, g.rows - 1 - hy]);
  for (const [x, y] of pts) ctx.strokeRect(ox + x * UNIT + lw / 2, oy + y * UNIT + lw / 2, UNIT - lw, UNIT - lw);
}

const scheduleStats = debounce(() => {
  const g = doc.grid;
  $('#stat-size').textContent = `${g.cols} x ${g.rows}`;
  $('#stat-active').textContent = `${countOn(g)} active`;
  $('#stat-shapes').textContent = `${scene.count} shapes`;
  $('#stat-bytes').textContent = `${fmtBytes(new Blob([sceneToSvg(scene)]).size)} SVG`;
  const k = pngPxPerUnit();
  $('#png-size').textContent = `${Math.round(scene.width * k)} x ${Math.round(scene.height * k)} px`;
}, 120);

const scheduleSave = debounce(() => void saveLocal(doc, pageCfg.slug), 500);

/** Call after any document change. */
function changed() {
  render();
  syncControls();
  scheduleSave();
}

// ---------------------------------------------------------------------------
// Generators

function regenerate() {
  const { cols, rows } = doc.grid;
  if (source.kind === 'text') {
    doc.grid = textToGrid(text, cols, rows, textOpts);
  } else if (source.kind === 'image') {
    doc.grid = sampleRaster(rasterizeImage(source.img, cols, rows, imgOpts.fit), cols, rows, imgOpts);
  }
}

function setSize(cols: number, rows: number) {
  const c = clampSize(cols);
  const r = clampSize(rows);
  if (c === doc.grid.cols && r === doc.grid.rows) return syncControls();
  record();
  if (source.kind === 'draw') doc.grid = resizeGrid(doc.grid, c, r);
  else {
    doc.grid = createGrid(c, r);
    regenerate();
  }
  changed();
}

function setFormat(f: Format) {
  if (f === doc.style.format) return;
  record();
  doc.style.format = f;
  const [c, r] = gridForFormat(f, doc.grid.cols, doc.grid.rows);
  if (c !== doc.grid.cols || r !== doc.grid.rows) {
    if (source.kind === 'draw') doc.grid = resizeGrid(doc.grid, c, r);
    else {
      doc.grid = createGrid(c, r);
      regenerate();
    }
  }
  ui.zoom = 1;
  changed();
}

const ZOOM_STEPS = [1, 1.25, 1.5, 2, 3, 4, 6, 8];
function setZoom(z: number) {
  ui.zoom = Math.max(1, Math.min(8, z));
  render();
}
const zoomStep = (dir: 1 | -1) => {
  const i = ZOOM_STEPS.findIndex((v) => v >= ui.zoom - 0.001);
  setZoom(ZOOM_STEPS[Math.max(0, Math.min(ZOOM_STEPS.length - 1, (i < 0 ? ZOOM_STEPS.length - 1 : i) + dir))]);
};

async function loadBlob(blob: Blob, name: string) {
  try {
    const img = await loadImage(blob, name);
    record();
    source = { kind: 'image', img };
    setMode(InputMode.Image);
    regenerate();
    $('#image-name').textContent = `${name}  ${Math.round(img.width)} x ${Math.round(img.height)}`;
    changed();
    toast('Image sampled onto grid');
  } catch {
    toast('Could not read that image');
  }
}

// ---------------------------------------------------------------------------
// Drawing

let stroke: { paint: CellPaint; last: [number, number] } | null = null;
let lastPoint: [number, number] | null = null;

function cellAt(e: PointerEvent): [number, number] | null {
  const r = canvas().getBoundingClientRect();
  const ux = ((e.clientX - r.left) / r.width) * scene.width - scene.ox;
  const uy = ((e.clientY - r.top) / r.height) * scene.height - scene.oy;
  const x = Math.floor(ux / UNIT);
  const y = Math.floor(uy / UNIT);
  return x >= 0 && y >= 0 && x < doc.grid.cols && y < doc.grid.rows ? [x, y] : null;
}

function brushPaint(on: boolean): CellPaint {
  const [r, g, b] = hexToRgb(doc.style.colorMode === ColorMode.Palette ? doc.style.palette[ui.brushInk] ?? doc.style.fg : doc.style.fg);
  return { on, ink: doc.style.colorMode === ColorMode.Palette ? ui.brushInk : INK_AUTO, rgb: packRgb(r, g, b) };
}

function paintLine(from: [number, number], to: [number, number], paint: CellPaint) {
  let any = false;
  for (const [x, y] of linePoints(from[0], from[1], to[0], to[1])) any = paintSymmetric(doc.grid, x, y, paint, ui.sym) || any;
  return any;
}

function bindCanvas() {
  const c = canvas();
  c.addEventListener('contextmenu', (e) => e.preventDefault());
  c.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.button !== 2) return;
    const cell = cellAt(e);
    if (!cell) return;
    e.preventDefault();
    const tool = e.button === 2 ? Tool.Eraser : ui.tool;
    record();
    source = { kind: 'draw' };
    if (tool === Tool.Fill) {
      floodFill(doc.grid, cell[0], cell[1], brushPaint(true));
      lastPoint = cell;
      changed();
      return;
    }
    c.setPointerCapture(e.pointerId);
    const paint = brushPaint(tool === Tool.Brush);
    if (e.shiftKey && lastPoint) paintLine(lastPoint, cell, paint);
    else paintSymmetric(doc.grid, cell[0], cell[1], paint, ui.sym);
    stroke = { paint, last: cell };
    lastPoint = cell;
    render();
  });
  c.addEventListener('pointermove', (e) => {
    const cell = cellAt(e);
    const hoverChanged = cell?.[0] !== ui.hover?.[0] || cell?.[1] !== ui.hover?.[1];
    ui.hover = cell;
    $('#stat-cell').textContent = cell ? `x ${cell[0]}  y ${cell[1]}` : '';
    if (stroke && cell) {
      if (paintLine(stroke.last, cell, stroke.paint) || hoverChanged) render();
      stroke.last = cell;
      lastPoint = cell;
    } else if (hoverChanged) render();
  });
  const end = () => {
    if (!stroke) return;
    stroke = null;
    changed();
  };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);
  c.addEventListener('pointerleave', () => {
    if (stroke) return;
    ui.hover = null;
    $('#stat-cell').textContent = '';
    render();
  });
}

// ---------------------------------------------------------------------------
// Controls -> state

function setMode(mode: InputMode) {
  ui.mode = mode;
  for (const b of $$('[data-mode]')) b.setAttribute('aria-selected', String(b.dataset.mode === mode));
  for (const p of $$('[data-panel]')) p.hidden = p.dataset.panel !== mode;
}

function onSeg(name: string, value: string) {
  const s = doc.style;
  switch (name) {
    case 'tool':
      ui.tool = value as Tool;
      return syncControls();
    case 'png-scale':
      ui.pngScale = Number(value);
      scheduleStats();
      return syncControls();
    case 'size': {
      const [c, r] = value.split('x').map(Number);
      return setSize(c, r);
    }
    case 'format':
      return setFormat(value as Format);
    case 'text-font':
    case 'text-weight':
      if (name === 'text-font') textOpts.font = value as TextFont;
      else textOpts.weight = Number(value);
      return applyText();
    case 'image-fit':
    case 'image-channel':
    case 'image-dither':
      if (name === 'image-fit') imgOpts.fit = value as ImageFit;
      if (name === 'image-channel') imgOpts.channel = value as ImageChannel;
      if (name === 'image-dither') imgOpts.dither = value as Dither;
      return applyImage();
  }
  record();
  if (name === 'shape') s.shape = value as Shape;
  else if (name === 'pill-axis') s.pillAxis = value as PillAxis;
  else if (name === 'color-mode') s.colorMode = value as ColorMode;
  changed();
}

function applyText() {
  recordCoalesced('text');
  source = { kind: 'text' };
  regenerate();
  changed();
}

function applyImage() {
  if (source.kind !== 'image') return syncControls();
  recordCoalesced('image');
  regenerate();
  changed();
}

function setStyle<K extends keyof Doc['style']>(key: K, value: Doc['style'][K], coalesce = true) {
  if (doc.style[key] === value) return;
  if (coalesce) recordCoalesced(`style:${key}`);
  else record();
  doc.style[key] = value;
  changed();
}

function bindControls() {
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-seg] > button');
    if (btn) onSeg(btn.parentElement!.dataset.seg!, btn.dataset.value!);
  });

  for (const b of $$<HTMLButtonElement>('[data-mode]')) b.addEventListener('click', () => setMode(b.dataset.mode as InputMode));

  // Zoom
  $('#zoom-in').addEventListener('click', () => zoomStep(1));
  $('#zoom-out').addEventListener('click', () => zoomStep(-1));
  $('#zoom-label').addEventListener('click', () => setZoom(1));
  $('#stage').addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom(ui.zoom * Math.exp(-e.deltaY * 0.002));
    },
    { passive: false },
  );

  // Draw panel
  $('#sym-h').addEventListener('click', () => ((ui.sym.h = !ui.sym.h), syncControls(), render()));
  $('#sym-v').addEventListener('click', () => ((ui.sym.v = !ui.sym.v), syncControls(), render()));
  const gridAction = (fn: () => void) => () => {
    record();
    source = { kind: 'draw' };
    fn();
    changed();
  };
  $('#act-invert').addEventListener('click', gridAction(() => invertGrid(doc.grid)));
  $('#act-clear').addEventListener('click', gridAction(() => clearGrid(doc.grid)));
  $('#act-flip-h').addEventListener('click', gridAction(() => flipGrid(doc.grid, 'h')));
  $('#act-flip-v').addEventListener('click', gridAction(() => flipGrid(doc.grid, 'v')));
  for (const b of $$('[data-nudge]')) {
    const [dx, dy] = b.dataset.nudge!.split(',').map(Number);
    b.addEventListener('click', () => nudge(dx, dy));
  }
  $('#brush-swatches').addEventListener('click', (e) => {
    const sw = (e.target as HTMLElement).closest<HTMLElement>('[data-ink]');
    if (!sw) return;
    ui.brushInk = Number(sw.dataset.ink);
    ui.tool = Tool.Brush;
    syncControls();
  });

  // Text panel
  const ta = $<HTMLTextAreaElement>('#text-input');
  ta.addEventListener('input', () => {
    text = ta.value;
    applyText();
  });
  const textRange = (id: string, key: 'tracking' | 'leading' | 'threshold' | 'scale') =>
    $<HTMLInputElement>(id).addEventListener('input', (e) => {
      textOpts[key] = Number((e.target as HTMLInputElement).value);
      applyText();
    });
  textRange('#text-tracking', 'tracking');
  textRange('#text-leading', 'leading');
  textRange('#text-threshold', 'threshold');
  textRange('#text-scale', 'scale');
  $<HTMLInputElement>('#text-italic').addEventListener('change', (e) => {
    textOpts.italic = (e.target as HTMLInputElement).checked;
    applyText();
  });

  // Image panel
  const file = $<HTMLInputElement>('#image-file');
  file.addEventListener('change', () => {
    const f = file.files?.[0];
    if (f) void loadBlob(f, f.name);
    file.value = '';
  });
  const imgRange = (id: string, key: 'threshold' | 'contrast' | 'brightness') =>
    $<HTMLInputElement>(id).addEventListener('input', (e) => {
      imgOpts[key] = Number((e.target as HTMLInputElement).value);
      applyImage();
    });
  imgRange('#image-threshold', 'threshold');
  imgRange('#image-contrast', 'contrast');
  imgRange('#image-brightness', 'brightness');
  $<HTMLInputElement>('#image-invert').addEventListener('change', (e) => {
    imgOpts.invert = (e.target as HTMLInputElement).checked;
    applyImage();
  });

  // Grid
  const colsIn = $<HTMLInputElement>('#grid-cols');
  const rowsIn = $<HTMLInputElement>('#grid-rows');
  const applySize = () => setSize(Number(colsIn.value), Number(rowsIn.value));
  colsIn.addEventListener('change', applySize);
  rowsIn.addEventListener('change', applySize);
  $<HTMLInputElement>('#grid-margin').addEventListener('input', (e) => setStyle('margin', Number((e.target as HTMLInputElement).value)));
  const setGuides = (on: boolean) => {
    ui.guides = on;
    syncControls();
    render();
  };
  $<HTMLInputElement>('#grid-guides').addEventListener('change', (e) => setGuides((e.target as HTMLInputElement).checked));
  $('#toggle-guides').addEventListener('click', () => setGuides(!ui.guides));

  // Shape
  $<HTMLInputElement>('#shape-radius').addEventListener('input', (e) => setStyle('radius', Number((e.target as HTMLInputElement).value)));
  $<HTMLInputElement>('#shape-gap').addEventListener('input', (e) => setStyle('gap', Number((e.target as HTMLInputElement).value)));
  $<HTMLInputElement>('#shape-tone').addEventListener('change', (e) => setStyle('sizeByTone', (e.target as HTMLInputElement).checked, false));

  // Color
  for (const b of $$('[data-palette]')) {
    b.addEventListener('click', () => {
      const p = findPalette(b.dataset.palette!);
      if (!p) return;
      record();
      Object.assign(doc.style, { bg: p.bg, fg: p.fg, palette: [...p.palette] });
      ui.brushInk = Math.min(ui.brushInk, p.palette.length - 1);
      changed();
    });
  }
  const bindColor = (key: 'fg' | 'bg') => {
    const picker = $<HTMLInputElement>(`#color-${key}`);
    const hex = $<HTMLInputElement>(`#color-${key}-hex`);
    picker.addEventListener('input', () => setStyle(key, picker.value));
    hex.addEventListener('change', () => setStyle(key, normalizeHex(hex.value, doc.style[key]), false));
  };
  bindColor('fg');
  bindColor('bg');
  $<HTMLInputElement>('#color-transparent').addEventListener('change', (e) =>
    setStyle('transparentBg', (e.target as HTMLInputElement).checked, false),
  );
  $('#palette-colors').addEventListener('input', (e) => {
    const inp = e.target as HTMLInputElement;
    const i = Number(inp.dataset.index);
    recordCoalesced(`palette:${i}`);
    doc.style.palette[i] = inp.value;
    render();
    scheduleSave();
    renderBrushSwatches();
  });
  $('#palette-add').addEventListener('click', () => {
    if (doc.style.palette.length >= 6) return;
    record();
    doc.style.palette.push(doc.style.palette[doc.style.palette.length - 1]);
    changed();
  });
  $('#palette-remove').addEventListener('click', () => {
    if (doc.style.palette.length <= 2) return;
    record();
    doc.style.palette.pop();
    ui.brushInk = Math.min(ui.brushInk, doc.style.palette.length - 1);
    changed();
  });

  // Export
  const dl = () => downloadSvg();
  $('#export-svg').addEventListener('click', dl);
  $('#export-svg-top').addEventListener('click', dl);
  $('#copy-svg').addEventListener('click', () => void copySvg());
  $('#export-png').addEventListener('click', () => void exportPng());
  $('#share-link').addEventListener('click', () => void copyShareLink());

  // History and presets
  $('#undo').addEventListener('click', undo);
  $('#redo').addEventListener('click', redo);
  const presetSel = $<HTMLSelectElement>('#preset');
  presetSel.addEventListener('change', () => {
    if (!presetSel.value) return;
    record();
    doc = buildPreset(presetSel.value);
    source = { kind: 'draw' };
    presetSel.value = '';
    changed();
  });
}

function nudge(dx: number, dy: number) {
  record();
  source = { kind: 'draw' };
  shiftGrid(doc.grid, dx, dy);
  changed();
}

function undo() {
  const prev = history.undo(doc);
  if (!prev) return;
  doc = prev;
  source = { kind: 'draw' };
  changed();
}

function redo() {
  const next = history.redo(doc);
  if (!next) return;
  doc = next;
  source = { kind: 'draw' };
  changed();
}

// ---------------------------------------------------------------------------
// State -> controls

function setPressed(seg: string, value: string) {
  for (const b of $$(`[data-seg="${seg}"] > button`)) b.setAttribute('aria-pressed', String(b.dataset.value === value));
}

function setRange(id: string, v: number) {
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (el && document.activeElement !== el) el.value = String(v);
}

function syncControls() {
  const s = doc.style;
  const g = doc.grid;
  setPressed('tool', ui.tool);
  setPressed('shape', s.shape);
  setPressed('pill-axis', s.pillAxis);
  setPressed('color-mode', s.colorMode);
  setPressed('size', `${g.cols}x${g.rows}`);
  setPressed('format', s.format);
  setPressed('png-scale', String(ui.pngScale));
  setPressed('text-font', textOpts.font);
  setPressed('text-weight', String(textOpts.weight));
  setPressed('image-fit', imgOpts.fit);
  setPressed('image-channel', imgOpts.channel);
  setPressed('image-dither', imgOpts.dither);

  $('#sym-h').setAttribute('aria-pressed', String(ui.sym.h));
  $('#sym-v').setAttribute('aria-pressed', String(ui.sym.v));
  $('#toggle-guides').setAttribute('aria-pressed', String(ui.guides));
  $<HTMLInputElement>('#grid-guides').checked = ui.guides;

  const colsIn = $<HTMLInputElement>('#grid-cols');
  const rowsIn = $<HTMLInputElement>('#grid-rows');
  if (document.activeElement !== colsIn) colsIn.value = String(g.cols);
  if (document.activeElement !== rowsIn) rowsIn.value = String(g.rows);

  setRange('grid-margin', s.margin);
  setRange('shape-radius', s.radius);
  setRange('shape-gap', s.gap);
  setRange('text-tracking', textOpts.tracking);
  setRange('text-leading', textOpts.leading);
  setRange('text-threshold', textOpts.threshold);
  setRange('text-scale', textOpts.scale);
  setRange('image-threshold', imgOpts.threshold);
  setRange('image-contrast', imgOpts.contrast);
  setRange('image-brightness', imgOpts.brightness);
  $<HTMLInputElement>('#shape-tone').checked = s.sizeByTone;
  $<HTMLInputElement>('#text-italic').checked = textOpts.italic;
  $<HTMLInputElement>('#image-invert').checked = imgOpts.invert;
  $<HTMLInputElement>('#color-transparent').checked = s.transparentBg;

  for (const out of $$<HTMLOutputElement>('[data-out]')) {
    const inp = document.getElementById(out.dataset.out!) as HTMLInputElement | null;
    if (inp) out.textContent = (formatters[out.dataset.format ?? 'int'] ?? formatters.int)(Number(inp.value));
  }

  for (const el of $$('[data-shape-only]')) el.hidden = el.dataset.shapeOnly !== s.shape;
  for (const el of $$('[data-colormode-only]')) el.hidden = el.dataset.colormodeOnly !== s.colorMode;
  for (const el of $$('[data-vector-only]')) el.hidden = textOpts.font === TextFont.Matrix;
  for (const el of $$('[data-matrix-only]')) el.hidden = textOpts.font !== TextFont.Matrix;

  for (const key of ['fg', 'bg'] as const) {
    const picker = $<HTMLInputElement>(`#color-${key}`);
    const hex = $<HTMLInputElement>(`#color-${key}-hex`);
    if (document.activeElement !== picker) picker.value = s[key];
    if (document.activeElement !== hex) hex.value = s[key].toUpperCase();
  }

  for (const b of $$('[data-palette]')) {
    const p = findPalette(b.dataset.palette!);
    const match = !!p && p.bg === s.bg && p.palette.join() === s.palette.join();
    b.setAttribute('aria-pressed', String(match));
  }

  renderPaletteEditor();
  renderBrushSwatches();

  const heavy = s.colorMode === ColorMode.Palette ? s.palette[s.palette.length - 1] : s.fg;
  const ratio = contrastRatio(heavy, s.bg);
  $('#contrast-note').textContent =
    s.transparentBg || s.colorMode === ColorMode.Original ? '' : `Contrast ${ratio.toFixed(1)}:1${ratio < 3 ? '  Low, cells may disappear' : ''}`;

  ($('#undo') as HTMLButtonElement).disabled = !history.canUndo;
  ($('#redo') as HTMLButtonElement).disabled = !history.canRedo;
}

function renderPaletteEditor() {
  const wrap = $('#palette-colors');
  const pal = doc.style.palette;
  const inputs = wrap.querySelectorAll<HTMLInputElement>('input');
  if (inputs.length !== pal.length) {
    wrap.replaceChildren(
      ...pal.map((c, i) => {
        const inp = document.createElement('input');
        inp.type = 'color';
        inp.value = c;
        inp.dataset.index = String(i);
        inp.setAttribute('aria-label', `Palette color ${i + 1}`);
        return inp;
      }),
    );
  } else {
    inputs.forEach((inp, i) => {
      if (document.activeElement !== inp) inp.value = pal[i];
    });
  }
}

function renderBrushSwatches() {
  const isPalette = doc.style.colorMode === ColorMode.Palette;
  $('#brush-ink-row').hidden = !isPalette;
  if (!isPalette) return;
  const wrap = $('#brush-swatches');
  wrap.replaceChildren(
    ...doc.style.palette.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.ink = String(i);
      b.title = `Brush color ${i + 1}`;
      b.setAttribute('aria-pressed', String(i === ui.brushInk));
      b.className = 'h-7 w-7 border border-line aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-accent';
      b.style.background = c;
      return b;
    }),
  );
}

// ---------------------------------------------------------------------------
// Export

const fileBase = () => `${SITE.slug}-${doc.grid.cols}x${doc.grid.rows}`;
const currentSvg = () => sceneToSvg(buildScene(doc.grid, doc.style), { title: SITE.name });

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function downloadSvg() {
  download(new Blob([currentSvg()], { type: 'image/svg+xml' }), `${fileBase()}.svg`);
}

async function copyText(s: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = s;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

async function copySvg() {
  toast((await copyText(currentSvg())) ? 'SVG copied. Paste into Figma or HTML.' : 'Copy failed');
}

function pngPxPerUnit() {
  const f = doc.style.format;
  if (f !== Format.Free) return (FORMATS[f].w * ui.pngScale) / scene.width;
  const k = (PNG_BASE_PX_PER_CELL / UNIT) * ui.pngScale;
  const side = Math.max(scene.width, scene.height) * k;
  return side > MAX_PNG_SIDE ? MAX_PNG_SIDE / Math.max(scene.width, scene.height) : k;
}

async function exportPng() {
  const s = buildScene(doc.grid, doc.style);
  const blob = await sceneToPng(s, pngPxPerUnit());
  const tag = doc.style.format === Format.Free ? '' : `-${doc.style.format}`;
  download(blob, `${fileBase()}${tag}@${ui.pngScale}x.png`);
}

async function copyShareLink() {
  const code = await encodeDoc(doc);
  const url = `${location.origin}${location.pathname}#d=${code}`;
  const ok = await copyText(url);
  toast(ok ? (url.length > 8000 ? 'Link copied. It is long, some apps may cut it.' : 'Share link copied') : 'Copy failed');
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
function toast(msg: string) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('opacity-0'), 1800);
}

// ---------------------------------------------------------------------------
// Global input: keyboard, paste, drag and drop

function bindGlobal() {
  window.addEventListener('keydown', (e) => {
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (mod && k === 's') {
      e.preventDefault();
      return downloadSvg();
    }
    if (isTyping(e.target)) return;
    if (mod && k === 'z') {
      e.preventDefault();
      return e.shiftKey ? redo() : undo();
    }
    if (mod && k === 'y') {
      e.preventDefault();
      return redo();
    }
    if (mod && e.shiftKey && k === 'c') {
      e.preventDefault();
      return void copySvg();
    }
    if (mod && e.key === "'") {
      e.preventDefault();
      ui.guides = !ui.guides;
      syncControls();
      return render();
    }
    if (mod || e.altKey) return;
    if (k === '+' || k === '=') return zoomStep(1);
    if (k === '-') return zoomStep(-1);
    if (k === '0') return setZoom(1);
    const tools: Record<string, Tool> = { b: Tool.Brush, e: Tool.Eraser, g: Tool.Fill };
    if (tools[k]) {
      ui.tool = tools[k];
      setMode(InputMode.Draw);
      return syncControls();
    }
    const arrows: Record<string, [number, number]> = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
    if (arrows[k] && (e.target === document.body || e.target === canvas())) {
      e.preventDefault();
      nudge(...arrows[k]);
    }
  });

  window.addEventListener('paste', async (e) => {
    const blob = await imageFromDataTransfer(e.clipboardData);
    if (!blob) return;
    e.preventDefault();
    void loadBlob(blob, blob instanceof File && blob.name ? blob.name : 'Pasted image');
  });

  const overlay = $('#drop-overlay');
  let depth = 0;
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
  window.addEventListener('dragenter', (e) => {
    if (!hasFiles(e)) return;
    depth++;
    overlay.hidden = false;
  });
  window.addEventListener('dragleave', () => {
    depth = Math.max(0, depth - 1);
    if (!depth) overlay.hidden = true;
  });
  window.addEventListener('dragover', (e) => {
    if (hasFiles(e)) e.preventDefault();
  });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    depth = 0;
    overlay.hidden = true;
    const blob = await imageFromDataTransfer(e.dataTransfer);
    if (blob) void loadBlob(blob, blob instanceof File ? blob.name : 'Dropped image');
    else toast('That file is not a supported image');
  });

  new ResizeObserver(() => render()).observe($('#stage'));
}

// ---------------------------------------------------------------------------
// Boot

async function initialDoc(): Promise<Doc> {
  const m = location.hash.match(/#d=([\w-]+)/);
  if (m) {
    const shared = await decodeDoc(m[1]);
    window.history.replaceState(null, '', location.pathname + location.search);
    if (shared) return shared;
  }
  return (await loadLocal(pageCfg.slug)) ?? buildPreset(pageCfg.preset);
}

export async function mountApp() {
  const root = document.querySelector<HTMLElement>('[data-app]');
  if (root) {
    pageCfg.slug = root.dataset.page ?? '';
    pageCfg.preset = root.dataset.preset || DEFAULT_PRESET_ID;
    if (Object.values(InputMode).includes(root.dataset.startMode as InputMode)) pageCfg.mode = root.dataset.startMode as InputMode;
  }
  doc = buildPreset(pageCfg.preset);
  bindControls();
  bindCanvas();
  bindGlobal();
  setMode(pageCfg.mode);
  changed();
  doc = await initialDoc();
  changed();
}
