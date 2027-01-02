import { defineConfig } from 'astro/config';

const base = process.env.PUBLIC_BASE_PATH ?? '';
const site = process.env.PUBLIC_SITE_URL ?? 'https://eol.slothwright.com';
const parentSite = 'https://slothwright.com';
const usesParentHost = URL.canParse(site) && new URL(site).hostname.replace(/\.$/, '') === new URL(parentSite).hostname;

if (base === '' ? usesParentHost : base !== '/products/eol' || site !== parentSite) {
  throw new Error('The EOL prefix build requires PUBLIC_BASE_PATH=/products/eol and PUBLIC_SITE_URL=https://slothwright.com.');
}

export default defineConfig({
  site,
  ...(base ? { base } : {}),
  output: 'static',
  trailingSlash: 'always',
});
