/**
 * Theme data in the compact shape the canvas pages (src/canvas/ThemesHome.js, ThemesGallery.js)
 * read — built from the real generated theme summaries, so the pages never drift from themes/.
 */
import { THEMES, FAMILY_ORDER } from "./themes";

export const CANVAS_THEMES = THEMES.map((t) => ({
  id: t.id,
  n: t.short,
  t: t.light ? "l" : "d",
  bg: t.bg,
  fg: t.fg,
  sb: t.panel,
  ac: t.accent,
  kw: t.keyword,
  fn: t.func,
  st: t.string,
  nu: t.number,
  cm: t.comment,
  ty: t.typ,
  pr: t.variable,
  f: t.family,
}));

export const CANVAS_FAMILIES = [...FAMILY_ORDER];
