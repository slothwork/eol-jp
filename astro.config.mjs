import { defineConfig } from 'astro/config';

const base = process.env.PUBLIC_BASE_PATH ?? '';
const site = process.env.PUBLIC_SITE_URL ?? 'https://eol.slothwright.com';

if (base !== '' && (base !== '/products/eol' || site !== 'https://slothwright.com')) {
  throw new Error('The EOL prefix build requires PUBLIC_BASE_PATH=/products/eol and PUBLIC_SITE_URL=https://slothwright.com.');
}

export default defineConfig({
  site,
  ...(base ? { base } : {}),
  output: 'static',
  trailingSlash: 'always',
});
