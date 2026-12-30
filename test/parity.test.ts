// Guards the v1 contract: the snapshot in `parity.fixtures.ts` seals the
// 24-tool surface, wire URLs, and error classification table.

import { describe, expect, test } from "bun:test";

import {
  ENCODING_CASES,
  ERROR_CASES,
  FIXTURE_DIGEST,
  fixtureDigest,
  SERVER_NAME,
  TOOL_DESCRIPTIONS,
  TOOL_PARAMETERS,
  URL_CASES,
} from "./parity.fixtures";

describe("contract snapshot", () => {
  test("snapshot is unchanged since it was taken", () => {
    expect(fixtureDigest()).toBe(FIXTURE_DIGEST);
  });

  test("describes exactly the twenty-four read-only tools", () => {
    expect(Object.keys(TOOL_DESCRIPTIONS).sort()).toEqual([
      "fdb_battlegrounds",
      "fdb_bis",
      "fdb_buffs_nerfs",
      "fdb_builds",
      "fdb_changes",
      "fdb_classes",
      "fdb_content",
      "fdb_creatures",
      "fdb_credit",
      "fdb_disenchant",
      "fdb_dungeons",
      "fdb_endgame",
      "fdb_gathering",
      "fdb_immunities",
      "fdb_items",
      "fdb_itemsets",
      "fdb_merchants_favor",
      "fdb_meta",
      "fdb_poisons",
      "fdb_professions",
      "fdb_quests",
      "fdb_spells",
      "fdb_vendors",
      "fdb_zones",
    ]);
    expect(Object.keys(TOOL_PARAMETERS).sort()).toEqual(Object.keys(TOOL_DESCRIPTIONS).sort());
  });

  test("descriptions name the newer upstream fields", () => {
    const items = TOOL_DESCRIPTIONS.fdb_items ?? "";
    expect(items).toContain("random bonuses");
    expect(items).toContain("hasRandomBonus");
    expect(items).toContain("randomBonuses");
    expect(items).toContain("differences from Classic");
    expect(items).toContain("changedFromClassic");
    expect(items).toContain("newInForever");
    expect(items).toContain("classicEra");
    expect(items).toContain("since the last BETA build");
    expect(items).toContain("use requirements");
    const quests = TOOL_DESCRIPTIONS.fdb_quests ?? "";
    expect(quests).toContain("rewards");
    expect(quests).toContain("objectives");
    expect(quests).toContain("requirements");
    expect(TOOL_DESCRIPTIONS.fdb_meta ?? "").toContain("per-area data revisions");
    expect(TOOL_DESCRIPTIONS.fdb_meta ?? "").toContain("dataUpdates");
    expect(TOOL_DESCRIPTIONS.fdb_vendors ?? "").toContain("stockHash");
    const creatures = TOOL_DESCRIPTIONS.fdb_creatures ?? "";
    expect(creatures).toContain("chancePercent");
    expect(creatures).toContain("chanceSource");
    expect(creatures).toContain("worldDrop");
    expect(creatures).toContain("at most 60 drops");
    const immunities = TOOL_DESCRIPTIONS.fdb_immunities ?? "";
    expect(immunities).toContain("sometimesSchools");
    expect(immunities).toContain("blockedSpells");
    expect(immunities).toContain("CMaNGOS");
    expect(immunities).not.toContain("resist");
  });

  test("every description is present and non-empty", () => {
    for (const [tool, description] of Object.entries(TOOL_DESCRIPTIONS)) {
      expect(description.trim().length, tool).toBeGreaterThan(0);
    }
    expect(SERVER_NAME).toBe("foreverdb");
  });

  test("every API-backed tool has at least one wire case", () => {
    const covered = new Set(URL_CASES.map((entry) => entry.tool));
    for (const tool of Object.keys(TOOL_DESCRIPTIONS)) {
      if (tool === "fdb_credit") continue;
      expect(covered, `${tool} has no URL case`).toContain(tool);
    }
    expect(ENCODING_CASES.length).toBeGreaterThan(0);
  });

  test("the code table covers every documented code", () => {
    const codes = new Set(ERROR_CASES.map((entry) => entry.code));
    for (const code of [
      "missing_api_key",
      "timeout",
      "network_error",
      "upstream_unavailable",
      "upstream_error",
      "boss_not_found",
      "invalid_arguments",
      "rate_limit",
      "subscription_required",
    ]) {
      expect(codes, `missing code ${code}`).toContain(code);
    }
  });
});
