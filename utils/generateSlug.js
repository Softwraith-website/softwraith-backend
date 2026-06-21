/**
 * Convert a string to a URL-safe slug.
 * e.g. "Intro to React JS" → "intro-to-react-js"
 */
export const generateSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
