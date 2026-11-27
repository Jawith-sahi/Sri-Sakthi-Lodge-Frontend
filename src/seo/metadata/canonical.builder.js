import { CANONICAL_ORIGIN, DEFAULT_LOCALE, SUPPORTED_LOCALES } from "../config/site.config";

/**
 * Normalizes a relative path: ensures leading slash, trims trailing slash (except root), removes duplicate slashes.
 * @param {string} rawPath
 * @returns {string}
 */
export function cleanPath(rawPath = "/") {
  if (!rawPath || rawPath === "/" || rawPath === "") return "";
  const withoutQuery = rawPath.split("?")[0].split("#")[0];
  const normalized = withoutQuery.replace(/\/+/g, "/").replace(/\/+$/, "");
  return normalized.startsWith("/") ? normalized : `/${normalized}`;
}

/**
 * Builds a strict canonical absolute URL with zero double slashes.
 * E.g. buildAbsoluteUrl("en", "/rooms") => "https://srisakthilodge.com/en/rooms"
 * E.g. buildAbsoluteUrl("en", "/") => "https://srisakthilodge.com/en"
 * @param {string} locale
 * @param {string} path
 * @returns {string}
 */
export function buildAbsoluteUrl(locale, path = "/") {
  const cleaned = cleanPath(path);
  if (!locale) {
    return `${CANONICAL_ORIGIN}${cleaned || "/"}`;
  }
  return `${CANONICAL_ORIGIN}/${locale}${cleaned}`;
}

/**
 * Generates an enterprise hreflang alternates dictionary for Google.
 * Includes x-default pointing to the default English locale.
 * @param {string} path
 * @returns {Record<string, string>}
 */
export function buildLanguageAlternates(path = "/") {
  const languages = {};
  SUPPORTED_LOCALES.forEach((loc) => {
    languages[loc] = buildAbsoluteUrl(loc, path);
  });
  languages["x-default"] = buildAbsoluteUrl(DEFAULT_LOCALE, path);
  return languages;
}
