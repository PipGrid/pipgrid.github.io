// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

/**
 * GitHub Pages needs two values:
 *   SITE_URL  - the public origin, e.g. https://user.github.io
 *   BASE_PATH - the repository subpath, e.g. /my-repo (empty or "/" for user/org pages)
 * The deploy workflow fills both from actions/configure-pages, so the same config
 * works for `localhost`, a project page under /repo/, and a user page at the root.
 */
const siteEnv = process.env.SITE_URL?.trim();
const baseEnv = process.env.BASE_PATH?.trim() ?? '';

const site = siteEnv ? new URL(siteEnv).origin : undefined;
const base = `/${baseEnv.replace(/^\/+|\/+$/g, '')}`;

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  build: { assets: 'assets' },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
