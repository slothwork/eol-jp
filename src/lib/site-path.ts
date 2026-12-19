// Astro uses BASE_URL in both prerendered HTML and bundled browser scripts.
export const eolBasePath = (import.meta.env?.BASE_URL ?? '/').replace(/\/+$/, '');

export function eolLogicalPath(path: string): string {
  if (!eolBasePath) return path;
  if (path === eolBasePath) return '/';
  if (!path.startsWith(eolBasePath + '/')) return path;

  const logicalPath = path.slice(eolBasePath.length);
  if (logicalPath.startsWith(eolBasePath)) throw new Error('Invalid EOL path prefix.');
  return logicalPath;
}

/** Project an EOL path without changing its query, fragment or an external URL. */
export function eolPath(path: string): string {
  if (!eolBasePath || !path.startsWith('/') || path.startsWith('//')) return path;

  const pathname = path.split(/[?#]/, 1)[0] ?? path;
  if (/(?:\\|%2f|%5c)|(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(pathname)) {
    throw new Error('Invalid EOL pathname.');
  }
  if (pathname === eolBasePath || pathname.startsWith(eolBasePath + '/')) {
    eolLogicalPath(pathname); // Reject an already repeated or near-matching prefix.
    return path;
  }
  if (pathname.startsWith(eolBasePath)) throw new Error('Invalid EOL path prefix.');

  return eolBasePath + path;
}
