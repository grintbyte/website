import { withBase } from "./paths";

/**
 * Two-language site: English at the root, Indonesian under /id/.
 * Pages are mirrored one to one; localeHref() builds internal links for the
 * current language and togglePath() finds the same page in the other one.
 */
export type Lang = "en" | "id";

/** Locale-aware internal link (wraps withBase). */
export function localeHref(lang: Lang, path: string): string {
  if (!path.startsWith("/")) path = `/${path}`;
  return withBase(lang === "id" ? (path === "/" ? "/id/" : `/id${path}`) : path);
}

/** Pathname without the deploy base prefix. */
export function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  return (pathname.startsWith(base) ? pathname.slice(base.length) : pathname) || "/";
}

/** The same page's path in the other language (plain /id prefix toggle). */
export function togglePath(lang: Lang, path: string): string {
  return lang === "id"
    ? path.replace(/^\/id(?=\/|$)/, "") || "/"
    : path === "/"
      ? "/id/"
      : `/id${path}`;
}
