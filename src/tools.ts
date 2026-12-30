// Tool registry: the twenty-four read-only tools, each with its input schema
// and the target builder that maps validated arguments to an upstream URL.

import { z } from "zod";

import type { TOOL_DESCRIPTIONS } from "./descriptions.ts";
import { type LootSelection, selectDungeonLoot } from "./loot.ts";
import {
  battlegroundsSchema,
  battlegroundsTarget,
  bisSchema,
  bisTarget,
  buffsNerfsSchema,
  buffsNerfsTarget,
  buildsSchema,
  buildsTarget,
  changesSchema,
  changesTarget,
  classesSchema,
  classesTarget,
  contentSchema,
  contentTarget,
  creaturesSchema,
  creaturesTarget,
  disenchantSchema,
  disenchantTarget,
  dungeonsSchema,
  dungeonsTarget,
  endgameSchema,
  endgameTarget,
  gatheringSchema,
  gatheringTarget,
  immunitiesSchema,
  immunitiesTarget,
  itemSetsSchema,
  itemSetsTarget,
  itemsSchema,
  itemsTarget,
  merchantsFavorSchema,
  merchantsFavorTarget,
  poisonsSchema,
  poisonsTarget,
  professionsSchema,
  professionsTarget,
  questsSchema,
  questsTarget,
  spellsSchema,
  spellsTarget,
  vendorsSchema,
  vendorsTarget,
  zonesSchema,
  zonesTarget,
} from "./params.ts";
import { type Target, targetPath } from "./target.ts";

export interface ToolDef {
  name: keyof typeof TOOL_DESCRIPTIONS;
  /** No schema means the tool takes no arguments. */
  schema?: z.ZodRawShape;
  build?: (args: Record<string, unknown>) => Target;
  /**
   * Optional post-fetch selection, applied in `run` after the cache and
   * before the wide event is logged, so a selection failure is reported
   * with the upstream status. The cache keeps the raw body.
   */
  select?: (args: Record<string, unknown>, body: string) => LootSelection;
}

const parser = <T extends z.ZodRawShape>(schema: T) => z.object(schema);
const items = parser(itemsSchema);
const spells = parser(spellsSchema);
const quests = parser(questsSchema);
const creatures = parser(creaturesSchema);
const immunities = parser(immunitiesSchema);
const vendors = parser(vendorsSchema);
const poisons = parser(poisonsSchema);
const disenchant = parser(disenchantSchema);
const dungeons = parser(dungeonsSchema);
const zones = parser(zonesSchema);
const classes = parser(classesSchema);
const itemSets = parser(itemSetsSchema);
const professions = parser(professionsSchema);
const gathering = parser(gatheringSchema);
const battlegrounds = parser(battlegroundsSchema);
const changes = parser(changesSchema);
const builds = parser(buildsSchema);
const buffsNerfs = parser(buffsNerfsSchema);
const merchantsFavor = parser(merchantsFavorSchema);
const bis = parser(bisSchema);
const endgame = parser(endgameSchema);
const content = parser(contentSchema);

export const TOOLS: ToolDef[] = [
  { name: "fdb_meta", build: () => targetPath("meta") },
  { name: "fdb_items", schema: itemsSchema, build: (a) => itemsTarget(items.parse(a)) },
  { name: "fdb_spells", schema: spellsSchema, build: (a) => spellsTarget(spells.parse(a)) },
  { name: "fdb_quests", schema: questsSchema, build: (a) => questsTarget(quests.parse(a)) },
  {
    name: "fdb_creatures",
    schema: creaturesSchema,
    build: (a) => creaturesTarget(creatures.parse(a)),
  },
  {
    name: "fdb_immunities",
    schema: immunitiesSchema,
    build: (a) => immunitiesTarget(immunities.parse(a)),
  },
  { name: "fdb_vendors", schema: vendorsSchema, build: (a) => vendorsTarget(vendors.parse(a)) },
  { name: "fdb_poisons", schema: poisonsSchema, build: (a) => poisonsTarget(poisons.parse(a)) },
  {
    name: "fdb_disenchant",
    schema: disenchantSchema,
    build: (a) => disenchantTarget(disenchant.parse(a)),
  },
  {
    name: "fdb_dungeons",
    schema: dungeonsSchema,
    build: (a) => dungeonsTarget(dungeons.parse(a)),
    select: (a, body) => {
      const boss = dungeons.parse(a).boss;
      return boss === undefined ? { ok: true, body } : selectDungeonLoot(body, boss);
    },
  },
  { name: "fdb_zones", schema: zonesSchema, build: (a) => zonesTarget(zones.parse(a)) },
  { name: "fdb_classes", schema: classesSchema, build: (a) => classesTarget(classes.parse(a)) },
  { name: "fdb_itemsets", schema: itemSetsSchema, build: (a) => itemSetsTarget(itemSets.parse(a)) },
  {
    name: "fdb_professions",
    schema: professionsSchema,
    build: (a) => professionsTarget(professions.parse(a)),
  },
  {
    name: "fdb_gathering",
    schema: gatheringSchema,
    build: (a) => gatheringTarget(gathering.parse(a)),
  },
  {
    name: "fdb_battlegrounds",
    schema: battlegroundsSchema,
    build: (a) => battlegroundsTarget(battlegrounds.parse(a)),
  },
  { name: "fdb_changes", schema: changesSchema, build: (a) => changesTarget(changes.parse(a)) },
  { name: "fdb_builds", schema: buildsSchema, build: (a) => buildsTarget(builds.parse(a)) },
  {
    name: "fdb_buffs_nerfs",
    schema: buffsNerfsSchema,
    build: (a) => buffsNerfsTarget(buffsNerfs.parse(a)),
  },
  {
    name: "fdb_merchants_favor",
    schema: merchantsFavorSchema,
    build: (a) => merchantsFavorTarget(merchantsFavor.parse(a)),
  },
  { name: "fdb_bis", schema: bisSchema, build: (a) => bisTarget(bis.parse(a)) },
  { name: "fdb_endgame", schema: endgameSchema, build: (a) => endgameTarget(endgame.parse(a)) },
  { name: "fdb_content", schema: contentSchema, build: (a) => contentTarget(content.parse(a)) },
  { name: "fdb_credit" },
];
