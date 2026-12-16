import { SITE } from '../config/site.js';

/** YYYY-MM-DD from a Date (YAML turns an unquoted 2026-11-20 into a Date) or a string; falls back to SITE.contentUpdated. */
export function isoDate(v, fallback = SITE.contentUpdated) {
  if (v == null || v === '') return fallback;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? fallback : v.toISOString().slice(0, 10);
  const m = /^\d{4}-\d{2}-\d{2}/.exec(String(v));
  return m ? m[0] : fallback;
}

/** "29 November 2026" from a YYYY-MM-DD string (UTC, so the day never shifts with the reader's time zone). */
export const dateLabel = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
