// Dungeon loot selection: keep one boss (or the trash loot) from a full loot
// answer, dropping the rest. This is the one exception to verbatim
// passthrough: the upstream table can be far larger than a caller can use,
// so `fdb_dungeons` with `boss` fetches `?loot=full` (cached raw, after
// which every boss of one dungeon shares that one request) and this module
// selects from the cached body. Retained fields keep their names and
// values; the parsed body is re-serialized.

import type { UpstreamFailure } from "./errors.ts";

export type LootSelection = { ok: true; body: string } | { ok: false; failure: UpstreamFailure };

const SHAPE_MESSAGE =
  "The ForeverDB API returned an unexpected dungeon loot shape: expected a bosses list in the full loot answer.";

function shapeFailure(): LootSelection {
  return { ok: false, failure: { kind: "upstream_error", message: SHAPE_MESSAGE } };
}

function bossNotFound(boss: string, bosses: string[]): LootSelection {
  return { ok: false, failure: { kind: "boss_not_found", boss, bosses } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function bossName(entry: unknown): string | undefined {
  if (!isRecord(entry)) return undefined;
  const name = entry.name;
  return typeof name === "string" ? name : undefined;
}

function namesOf(bosses: unknown[]): string[] {
  const names: string[] = [];
  for (const entry of bosses) {
    const name = bossName(entry);
    if (name !== undefined) names.push(name);
  }
  return names;
}

/**
 * Selects one boss's loot, or the trash loot for `boss` = "trash" (any
 * case), from a full loot body. A named boss matches case-insensitively:
 * an exact name first, otherwise a part of a name matching exactly one
 * boss. The unused key (`trashLoot` or `bosses`) is omitted entirely.
 * Selecting from an already-selected body returns the same result. A
 * bosses entry without a string name (the non-full answer's shape), or a
 * selected boss without a loot list, is an unexpected shape, never a
 * guess; an empty bosses list simply matches no boss.
 */
export function selectDungeonLoot(body: string, boss: string): LootSelection {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return shapeFailure();
  }
  if (!isRecord(parsed) || !isRecord(parsed.data)) return shapeFailure();
  const root = parsed;
  const data = parsed.data;
  const wanted = boss.trim();
  const needle = wanted.toLowerCase();

  if (needle === "trash") {
    if (!Array.isArray(data.trashLoot)) return shapeFailure();
    if ("bosses" in data) {
      if (!Array.isArray(data.bosses)) return shapeFailure();
      if (data.bosses.some((entry) => bossName(entry) === undefined)) return shapeFailure();
    }
    const nextData = { ...data };
    delete nextData.bosses;
    return { ok: true, body: JSON.stringify({ ...root, data: nextData }) };
  }

  if (!Array.isArray(data.bosses)) return shapeFailure();
  const bosses: unknown[] = data.bosses;
  if (bosses.length > 0 && bosses.some((entry) => bossName(entry) === undefined)) {
    return shapeFailure();
  }
  const names = namesOf(bosses);

  let selected: unknown;
  if (needle.length > 0) {
    const exact = bosses.filter((entry) => bossName(entry)?.toLowerCase() === needle);
    if (exact.length === 1) {
      selected = exact[0];
    } else if (exact.length === 0) {
      const partial = bosses.filter((entry) => bossName(entry)?.toLowerCase().includes(needle));
      if (partial.length === 1) selected = partial[0];
    }
  }
  if (selected === undefined) return bossNotFound(wanted, names);
  if (!isRecord(selected) || !Array.isArray(selected.loot)) return shapeFailure();

  const nextData = { ...data };
  delete nextData.trashLoot;
  nextData.bosses = [selected];
  return { ok: true, body: JSON.stringify({ ...root, data: nextData }) };
}
