/**
 * Prefix internal links with Astro's configured BASE_URL so every route works
 * both locally (`base: '/'`) and on GitHub Pages (`base: '/<repo>'`).
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}` || '/';
}

/**
 * Check whether a nav item matches the current Astro pathname.
 */
export function isActivePath(currentPathname: string, targetPath: string): boolean {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const stripped = normalizedBase && currentPathname.startsWith(normalizedBase)
    ? currentPathname.slice(normalizedBase.length) || '/'
    : currentPathname || '/';

  const normalize = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);
  return normalize(stripped) === normalize(targetPath);
}
