// Astro uses BASE_URL in both prerendered HTML and bundled browser scripts.
export const eolBasePath = (import.meta.env?.BASE_URL ?? '/').replace(/\/+$/, '');

export function eolLogicalPath(path: string): string {
  if (!eolBasePath) return path;
  if (path === eolBasePath) return '/';
  return path.startsWith(eolBasePath + '/') ? path.slice(eolBasePath.length) : path;
}

/** Project an EOL path without changing its query, fragment or an external URL. */
export function eolPath(path: string): string {
  if (!eolBasePath || !path.startsWith('/') || path.startsWith('//')) return path;

  const pathname = path.split(/[?#]/, 1)[0] ?? path;
  if (/(?:\\|%2f|%5c)|(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(pathname)) {
    throw new Error('Invalid EOL pathname.');
  }
  if (pathname === eolBasePath || pathname.startsWith(eolBasePath + '/')) return path;
  if (pathname.startsWith(eolBasePath)) throw new Error('Invalid EOL path prefix.');

  return eolBasePath + path;
}
