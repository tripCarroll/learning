const PAGES_ORIGIN = "https://tripcarroll.github.io";
const PAGES_BASE = "/learning/";

/** Site path, respecting Astro's base and trailing slashes. */
export function href(path = ""): string {
  const base = import.meta.env.BASE_URL;
  if (!path || path === "/") return base;
  const clean = path.replace(/^\/+|\/+$/g, "");
  return `${base}${clean}/`;
}

/** Canonical URL on the GitHub Pages project site. */
export function canonical(pathname: string): string {
  const base = import.meta.env.BASE_URL;
  let rel = pathname;
  if (base !== "/" && rel.startsWith(base)) rel = rel.slice(base.length);
  rel = rel.replace(/^\/+/, "");
  return new URL(rel, `${PAGES_ORIGIN}${PAGES_BASE}`).href;
}

export function lessonHref(courseId: string, lessonId: string): string {
  return href(`courses/${courseId}/${lessonId}`);
}

export function courseHref(courseId: string): string {
  return href(`courses/${courseId}`);
}
