import { cloneGrid, gridsEqual } from './grid.ts';
import type { Doc } from './presets.ts';

const cloneDoc = (d: Doc): Doc => ({ grid: cloneGrid(d.grid), style: { ...d.style, palette: [...d.style.palette] } });
const sameDoc = (a: Doc, b: Doc) => gridsEqual(a.grid, b.grid) && JSON.stringify(a.style) === JSON.stringify(b.style);

/** Snapshot-based undo stack. Snapshots are small (a 64x64 grid is ~28 KB). */
export class History {
  private past: Doc[] = [];
  private future: Doc[] = [];

  constructor(private limit = 120) {}

  /** Call with the state *before* a change is applied. */
  record(before: Doc): void {
    const last = this.past[this.past.length - 1];
    if (last && sameDoc(last, before)) return;
    this.past.push(cloneDoc(before));
    if (this.past.length > this.limit) this.past.shift();
    this.future = [];
  }

  undo(current: Doc): Doc | null {
    const prev = this.past.pop();
    if (!prev) return null;
    this.future.push(cloneDoc(current));
    return prev;
  }

  redo(current: Doc): Doc | null {
    const next = this.future.pop();
    if (!next) return null;
    this.past.push(cloneDoc(current));
    return next;
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }
}

export { cloneDoc };
