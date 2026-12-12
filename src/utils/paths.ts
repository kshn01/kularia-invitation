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
