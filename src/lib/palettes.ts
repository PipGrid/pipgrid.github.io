/**
 * Curated presets. `palette` is ordered from the lightest ink to the heaviest ink:
 * low-tone cells take the first color, full-tone cells the last one.
 */
export interface PalettePreset {
  id: string;
  name: string;
  bg: string;
  fg: string;
  palette: string[];
}

export const PALETTES: readonly PalettePreset[] = [
  { id: 'ink', name: 'Monochrome Ink', bg: '#f4f1ea', fg: '#111111', palette: ['#c9c4b8', '#7d786d', '#3b3833', '#111111'] },
  { id: 'paper', name: 'Inverse Paper', bg: '#0f0f0f', fg: '#f4f1ea', palette: ['#3a3a3a', '#8a8a8a', '#cfcfcf', '#f4f1ea'] },
  { id: 'te', name: 'Orange / Grey', bg: '#d9d9d6', fg: '#ff4f00', palette: ['#a7a7a3', '#5c5c5a', '#1d1d1d', '#ff4f00'] },
  { id: 'amber', name: 'Amber Matrix', bg: '#141414', fg: '#ff6a13', palette: ['#ffd29e', '#ff9a3c', '#ff6a13', '#c2410c'] },
  { id: 'acid', name: 'Acid Green', bg: '#0b0d0a', fg: '#b6ff3b', palette: ['#2f4a12', '#5f8f1f', '#8fd42c', '#b6ff3b'] },
  { id: 'blueprint', name: 'Blueprint', bg: '#123a8c', fg: '#e8f0ff', palette: ['#3a63b8', '#7d9bd9', '#b9cbf0', '#e8f0ff'] },
  { id: 'swiss', name: 'Swiss Red', bg: '#f2f0eb', fg: '#e30613', palette: ['#111111', '#e30613'] },
  { id: 'brutal', name: 'Neo-Brutalist', bg: '#fff36b', fg: '#111111', palette: ['#ff6bd6', '#3d7bff', '#111111'] },
  { id: 'lcd', name: 'Pocket LCD', bg: '#c5cba3', fg: '#2b3320', palette: ['#a3ab80', '#7a8460', '#525c3d', '#2b3320'] },
  { id: 'cmyk', name: 'Process CMYK', bg: '#ffffff', fg: '#111111', palette: ['#ffe600', '#ff2e93', '#00a3e8', '#111111'] },
] as const;

export const findPalette = (id: string): PalettePreset | undefined => PALETTES.find((p) => p.id === id);
