import type { Grid } from '../grid.ts';
import { PillAxis } from '../types.ts';

export interface Run {
  x: number;
  y: number;
  len: number;
  dir: 'h' | 'v';
  fill: string;
}

/**
 * Splits active cells into straight runs of identical color.
 * - h / v: every maximal run along that axis (single cells become runs of length 1)
 * - auto:  longest runs win regardless of direction, so a 2-cell-wide stem becomes two tall
 *          capsules instead of a stack of short ones. Leftover single cells become dots.
 */
export function findRuns(g: Grid, colorOf: (i: number) => string, axis: PillAxis): Run[] {
  const taken = new Uint8Array(g.on.length);
  const runs: Run[] = [];

  const scan = (dir: 'h' | 'v', minLen: number) => {
    const outer = dir === 'h' ? g.rows : g.cols;
    const inner = dir === 'h' ? g.cols : g.rows;
    const at = (o: number, k: number) => (dir === 'h' ? o * g.cols + k : k * g.cols + o);
    for (let o = 0; o < outer; o++) {
      let k = 0;
      while (k < inner) {
        const i = at(o, k);
        if (!g.on[i] || taken[i]) {
          k++;
          continue;
        }
        const fill = colorOf(i);
        let end = k + 1;
        while (end < inner) {
          const j = at(o, end);
          if (!g.on[j] || taken[j] || colorOf(j) !== fill) break;
          end++;
        }
        const len = end - k;
        if (len >= minLen) {
          for (let m = k; m < end; m++) taken[at(o, m)] = 1;
          runs.push(dir === 'h' ? { x: k, y: o, len, dir, fill } : { x: o, y: k, len, dir, fill });
        }
        k = end;
      }
    }
  };

  if (axis === PillAxis.Horizontal) scan('h', 1);
  else if (axis === PillAxis.Vertical) scan('v', 1);
  else return autoRuns(g, colorOf);
  return runs;
}

/** Greedy longest-first assignment over all maximal horizontal and vertical runs. */
function autoRuns(g: Grid, colorOf: (i: number) => string): Run[] {
  const all = [...findRuns(g, colorOf, PillAxis.Horizontal), ...findRuns(g, colorOf, PillAxis.Vertical)]
    .filter((r) => r.len >= 2)
    .sort((a, b) => b.len - a.len || (a.dir === b.dir ? 0 : a.dir === 'h' ? -1 : 1));
  const taken = new Uint8Array(g.on.length);
  const cellOf = (r: Run, k: number) => (r.dir === 'h' ? r.y * g.cols + r.x + k : (r.y + k) * g.cols + r.x);
  const out: Run[] = [];
  for (const r of all) {
    let k = 0;
    while (k < r.len) {
      if (taken[cellOf(r, k)]) {
        k++;
        continue;
      }
      let end = k;
      while (end < r.len && !taken[cellOf(r, end)]) end++;
      if (end - k >= 2) {
        for (let m = k; m < end; m++) taken[cellOf(r, m)] = 1;
        out.push(r.dir === 'h' ? { ...r, x: r.x + k, len: end - k } : { ...r, y: r.y + k, len: end - k });
      }
      k = end;
    }
  }
  for (let i = 0; i < g.on.length; i++) {
    if (g.on[i] && !taken[i]) out.push({ x: i % g.cols, y: Math.floor(i / g.cols), len: 1, dir: 'h', fill: colorOf(i) });
  }
  return out;
}
