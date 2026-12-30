// Dungeon loot selection: synthetic full-loot bodies only (never a captured
// API response). Selection keeps names and values, drops the unused key,
// and is idempotent.

import { describe, expect, test } from "bun:test";

import { codeOf, messageOf, type UpstreamFailure } from "../src/errors.ts";
import { selectDungeonLoot } from "../src/loot.ts";

const META = { build: "synthetic-1", attributionRequired: true, total: 4 };
const ALPHA_ONE = { name: "Alpha One", loot: [{ itemId: 1001, chance: 10 }] };
const ALPHA_TWO = { name: "Alpha Two", loot: [{ itemId: 1002 }] };
const BETA = { name: "Beta", loot: [{ itemId: 1003 }] };
const TRASH = [{ itemId: 1009 }, { itemId: 1010 }];

function fullBody(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    data: {
      id: 36,
      name: "Synthetic Dungeon",
      bosses: [ALPHA_ONE, ALPHA_TWO, BETA],
      trashLoot: TRASH,
      ...overrides,
    },
    meta: META,
  });
}

function parsed(body: string): { data: Record<string, unknown>; meta: unknown } {
  return JSON.parse(body) as { data: Record<string, unknown>; meta: unknown };
}

function failureOf(body: string, boss: string): UpstreamFailure {
  const result = selectDungeonLoot(body, boss);
  if (result.ok) throw new Error(`expected failure for boss "${boss}"`);
  return result.failure;
}

function bodyOf(body: string, boss: string): string {
  const result = selectDungeonLoot(body, boss);
  if (!result.ok) throw new Error(`expected success for boss "${boss}"`);
  return result.body;
}

describe("selectDungeonLoot", () => {
  test("exact name matches ignoring case and keeps only that boss", () => {
    const out = parsed(bodyOf(fullBody(), "beta"));
    expect(out.data.bosses).toEqual([BETA]);
    expect("trashLoot" in out.data).toBe(false);
    expect(out.data.id).toBe(36);
    expect(out.data.name).toBe("Synthetic Dungeon");
    expect(out.meta).toEqual(META);
  });

  test("exact name wins over a partial match on another boss", () => {
    const body = fullBody({
      bosses: [{ name: "Alpha", loot: [{ itemId: 2001 }] }, ALPHA_ONE],
    });
    const out = parsed(bodyOf(body, "ALPHA"));
    expect(out.data.bosses).toEqual([{ name: "Alpha", loot: [{ itemId: 2001 }] }]);
  });

  test("a unique partial name selects its boss", () => {
    const out = parsed(bodyOf(fullBody(), "alpha one"));
    expect(out.data.bosses).toEqual([ALPHA_ONE]);
    const partial = parsed(bodyOf(fullBody(), "pha tw"));
    expect(partial.data.bosses).toEqual([ALPHA_TWO]);
  });

  test("trash in any case keeps trashLoot and omits bosses", () => {
    for (const boss of ["trash", "Trash", "TRASH"]) {
      const out = parsed(bodyOf(fullBody(), boss));
      expect(out.data.trashLoot).toEqual(TRASH);
      expect("bosses" in out.data).toBe(false);
      expect(out.meta).toEqual(META);
    }
  });

  test("an unknown boss is boss_not_found listing the boss names, with no loot", () => {
    const failure = failureOf(fullBody(), "Hogger");
    expect(codeOf(failure)).toBe("boss_not_found");
    const message = messageOf(failure);
    expect(message).toContain("Alpha One");
    expect(message).toContain("Alpha Two");
    expect(message).toContain("Beta");
    expect(message).not.toContain("1001");
  });

  test("an ambiguous partial name is boss_not_found with no loot", () => {
    const failure = failureOf(fullBody(), "alpha");
    expect(codeOf(failure)).toBe("boss_not_found");
    expect(messageOf(failure)).toContain("Alpha One");
    expect(messageOf(failure)).toContain("Alpha Two");
  });

  test("an empty boss list is boss_not_found, not a shape error", () => {
    const failure = failureOf(fullBody({ bosses: [] }), "Beta");
    expect(codeOf(failure)).toBe("boss_not_found");
  });

  test("a missing or malformed boss list is upstream_error", () => {
    const missing = JSON.stringify({ data: { id: 36, trashLoot: TRASH }, meta: META });
    expect(codeOf(failureOf(missing, "Beta"))).toBe("upstream_error");
    expect(codeOf(failureOf(fullBody({ bosses: "nope" }), "Beta"))).toBe("upstream_error");
    expect(codeOf(failureOf("not json", "Beta"))).toBe("upstream_error");
    expect(codeOf(failureOf(JSON.stringify({ meta: META }), "Beta"))).toBe("upstream_error");
    expect(codeOf(failureOf(fullBody({ trashLoot: undefined }), "trash"))).toBe("upstream_error");
  });

  test("trash needs a trashLoot list, otherwise upstream_error", () => {
    expect(codeOf(failureOf(fullBody({ trashLoot: { itemId: 1009 } }), "trash"))).toBe(
      "upstream_error",
    );
    expect(codeOf(failureOf(fullBody({ trashLoot: "nope" }), "trash"))).toBe("upstream_error");
  });

  test("bosses without string names are the non-full shape: upstream_error", () => {
    const strings = fullBody({ bosses: ["Alpha One", "Beta"] });
    expect(codeOf(failureOf(strings, "Beta"))).toBe("upstream_error");
    const mixed = fullBody({ bosses: [ALPHA_ONE, { loot: [{ itemId: 1003 }] }] });
    expect(codeOf(failureOf(mixed, "Beta"))).toBe("upstream_error");
    expect(codeOf(failureOf(strings, "trash"))).toBe("upstream_error");
  });

  test("a selected boss without a loot list is upstream_error, not a loot-less boss", () => {
    expect(codeOf(failureOf(fullBody({ bosses: [{ name: "Beta" }] }), "beta"))).toBe(
      "upstream_error",
    );
    expect(codeOf(failureOf(fullBody({ bosses: [{ name: "Beta", loot: "nope" }] }), "beta"))).toBe(
      "upstream_error",
    );
    const emptyLoot = parsed(bodyOf(fullBody({ bosses: [{ name: "Beta", loot: [] }] }), "beta"));
    expect(emptyLoot.data.bosses).toEqual([{ name: "Beta", loot: [] }]);
  });

  test("selecting twice gives the same result", () => {
    const once = bodyOf(fullBody(), "Beta");
    expect(bodyOf(once, "Beta")).toBe(once);
    const trashOnce = bodyOf(fullBody(), "trash");
    expect(bodyOf(trashOnce, "trash")).toBe(trashOnce);
  });

  test("kept entries and meta equal the input", () => {
    const input = parsed(fullBody());
    const out = parsed(bodyOf(fullBody(), "Alpha One"));
    expect(out.meta).toEqual(input.meta);
    expect((out.data.bosses as unknown[])[0]).toEqual(ALPHA_ONE);
    expect(out.data.id).toBe(input.data.id);
    expect(out.data.name).toBe(input.data.name);
  });
});
