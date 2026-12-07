/** Brand and SEO copy in one place, so a rename touches a single file. */
export const SITE = {
  name: 'Pipgrid',
  slug: 'pipgrid',
  title: 'Pipgrid: Dot Matrix, Pixel Art & Halftone Generator',
  tagline: 'Dot matrix, pixel art and halftone generator',
  description:
    'Free online dot matrix, pixel art and halftone generator. Draw, type or drop an image, style cells as dots, squares or pills, export SVG and PNG. No sign-up.',
  features: [
    'Draw on a modular grid with mirror symmetry and flood fill',
    'Dot matrix text with a built-in 5x7 LED font',
    'Image to halftone and dithered dot patterns',
    'Square, rounded, dot, diamond, cross and connected pill cells',
    'Wide, Story, Post and Square formats',
    'SVG export ready for Figma, PNG export up to 4x',
  ],
} as const;

export interface PageSpec {
  /** URL path segment without slashes. Empty string is the home page. */
  slug: string;
  /** Short name for navigation links. */
  nav: string;
  title: string;
  description: string;
  h1: string;
  /** First paragraph of the copy under the editor. */
  lead: string;
  preset: string;
  mode: 'draw' | 'text' | 'image';
}

/** One page per search intent. Each opens the same editor with a fitting start state. */
export const PAGES: readonly PageSpec[] = [
  {
    slug: '',
    nav: 'Grid designer',
    title: SITE.title,
    description: SITE.description,
    h1: SITE.tagline,
    lead: 'Build modular graphics from a grid of cells: LED and dot matrix lettering, pixel icons, halftone portraits, dithered textures and geometric patterns. Everything runs in the browser and exports as clean vector SVG or high resolution PNG.',
    preset: 'sphere',
    mode: 'draw',
  },
  {
    slug: 'dot-matrix-text-generator',
    nav: 'Dot matrix text',
    title: 'Dot Matrix Text Generator: LED Font to SVG & PNG | Pipgrid',
    description: 'Free dot matrix and LED text generator. Type any text, render it with a crisp 5x7 LED font as dots, squares or pills, and export SVG or PNG. No sign-up.',
    h1: 'Dot matrix text generator',
    lead: 'Type a word and get it as LED lettering on a dot grid. The built-in 5x7 font stays legible at any size, and you can switch to vector fonts for larger grids. Restyle the dots, change the glow color, and export SVG for Figma or PNG for social posts.',
    preset: 'text',
    mode: 'text',
  },
  {
    slug: 'halftone-generator',
    nav: 'Halftone generator',
    title: 'Halftone Generator: Photo to Dot Pattern SVG | Pipgrid',
    description: 'Free online halftone generator. Turn any photo or logo into scalable dot patterns with size by tone, threshold and dithering, then export vector SVG or PNG.',
    h1: 'Halftone generator',
    lead: 'Drop a photo, logo or SVG and turn it into a halftone made of real vector dots. Dot size follows the image tone, and Floyd-Steinberg or ordered dithering give a print-style texture. Nothing is uploaded: the image is sampled in your browser.',
    preset: 'sphere',
    mode: 'image',
  },
  {
    slug: 'pixel-art-generator',
    nav: 'Pixel art maker',
    title: 'Pixel Art Generator & Icon Maker: Export SVG | Pipgrid',
    description: 'Free pixel art maker for icons and sprites. Draw on a 16x16 to 128x128 grid with mirror symmetry and fill, style pixels as squares or dots, export SVG or PNG.',
    h1: 'Pixel art generator',
    lead: 'Draw pixel icons and sprites on a grid from 16x16 up to 128x128. Mirror symmetry, flood fill and a palette brush make clean shapes fast, and every pixel exports as an editable vector, so the art stays sharp at any size.',
    preset: 'heart',
    mode: 'draw',
  },
];

export const pagePath = (slug: string): string => (slug ? `${slug}/` : '');
