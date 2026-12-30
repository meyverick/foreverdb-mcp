// Tool surface contract snapshot for the 24-tool v1 API surface.
// Descriptions are independent literals, not imports from `src/descriptions.ts`:
// `tools.test.ts` and `parity.test.ts` fail if any description drifts.

export const SERVER_NAME = "foreverdb";

export const SERVER_INSTRUCTIONS =
  "ForeverDB: WoW Forever game data (items, spells, quests, creatures, immunities, vendors, professions, gathering, dungeons, zones, classes, item sets, battlegrounds, poisons, disenchanting, changes seen in game, builds, buffs/nerfs, Merchant's Favor, best in slot, endgame, articles/posts). Pass an id, name, slug, build or spec to a domain tool for one record; omit it to search or list. Every answer is verbatim JSON carrying meta with the game build, attribution and attributionRequired; call fdb_credit to check free-tier credit status.";

export const TOOL_DESCRIPTIONS: Record<string, string> = {
  fdb_meta:
    "ForeverDB: the client build, level cap, per-area data revisions (dataUpdates) and how many of each thing there are.",
  fdb_items:
    "Items from the WoW Forever client, by id ascending (includes betaEvent and speculation/speculationReasons availability warnings). Filters: q (name contains), quality (0 Poor .. 5 Legendary), class (item class id), slot (inventory type id), minLevel, maxLevel, limit (1-100), offset, lang (en, es, es-MX, de, fr). Pass id for one item: stats, damage, speed, binding, sell price, effects, use requirements, random bonuses (hasRandomBonus, randomBonuses), disenchant results, differences from Classic (changedFromClassic, newInForever, classicEra for Classic Era values), liveClient changes since the last BETA build and dataFromBuild.",
  fdb_spells:
    "Spells and abilities from the client, by id ascending. Filters: q (name contains), limit (1-100), offset, lang. Pass id for one spell: rank, description, icon, school, cast time, range, cooldown, required level, base costs and liveClient diffs.",
  fdb_quests:
    "Quests with ForeverDB's guide and where they start and end. Filters: q (name contains), zone, minLevel, maxLevel, side (alliance or horde), rewardItem (item id: only quests that reward it), limit (1-100), offset, lang. Pass id for one quest: rewards, objectives and requirements, chain (previous/next, where Offered after is observed offer order), questLine, starts and ends with NPC, object or item, map location and source.",
  fdb_creatures:
    "Creatures that drop items, including rares and bosses: levels, spawn locations and immunities. Filters: q (name contains), zone (map id, or part of a zone's name), rare (true: only rare creatures), boss (true: only boss creatures), limit (1-100), offset, lang. Pass id for one creature: its drops (at most 60 drops are listed, each with chancePercent, chanceSource and worldDrop) and immunities.",
  fdb_immunities:
    "Creature immunities: schools, sometimesSchools, mechanics and blockedSpells (blockedSpells are raw sightings in players' logs, not confirmed immunities). Filters: q (name contains), school (immune to this school: physical, holy, fire, nature, frost, shadow or arcane), mechanic (immune to this mechanic, e.g. bleeding or stunned), blocked (a blocked spell of this kind seen in players' logs, e.g. curse), type (the creature's Classic type, e.g. elemental, totem or mechanical), source (forever: players' combat logs; classic: CMaNGOS, not confirmed in Forever), limit (1-100), offset, lang. An empty list means nothing was seen for that creature.",
  fdb_vendors:
    "Vendors with where they stand and their reputation faction. Filters: q (name or title contains), zone, seen (true: only seen in Forever), ids (1-10 vendor ids: those vendors with their full stock in one call; ask only for the vendors you need, as large vendors make large answers; id wins over ids), limit (1-100), offset, lang. Pass id for one vendor: everything they sell with copper prices, non-gold costs, stockLists, stockHash and notEveryoneSees.",
  fdb_poisons:
    "Rogue poisons: how Rogues learn Poisons, every poison with reagents, skill colours and trainerCost, the trainers players saw teach it, and the trainers and poison suppliers with what they sell and unusedReagents. Optional lang.",
  fdb_disenchant:
    "Disenchanting: what uncommon, rare and epic weapons and armour disenchant into by item level, for Forever (as seen by players) and Classic. Optional lang.",
  fdb_dungeons:
    'Dungeons and raids by lowest level first. Filters: limit (1-100), offset, lang. Pass id for one dungeon: bosses and notable loot. Pass id with boss ("trash", or a boss name matched case-insensitively: exact, or a unique part of it) for only that boss\'s full loot table, or the trash loot alone; boss requires id.',
  fdb_zones:
    "World map zones and continents with their UiMap id (used by quests, vendors and gathering). Filters: limit (1-100), offset, lang.",
  fdb_classes:
    "The nine classes. Pass name for one class: every ability with its ranks and learned levels, plus all talent trees (1-based tier/column, required level, rank spell ids, descriptions, prerequisites). Optional lang.",
  fdb_itemsets:
    "Item sets with their pieces, betaEvent and speculation/speculationReasons warnings. Filters: q (name contains), limit (1-100), offset, lang. Pass id for one set: pieces and set bonuses.",
  fdb_professions:
    "All twelve professions with recipe counts. Pass slug (alchemy, blacksmithing, enchanting, engineering, leatherworking, tailoring, herbalism, mining, skinning, cooking, first-aid, fishing) for one profession: ranks, skill caps, trainers, and recipes with reagents, skill colours (orangeSource/orangeClassic), crafted count/min/max, learnedFrom sources, vendor prices and costs. Recipe filters: q, new (only new in Forever), changed (changed from Classic), limit (1-100), offset, lang.",
  fdb_gathering:
    "Where to gather for herbalism, mining, skinning or fishing: required skill per node, nodes and beasts per zone, fishing pools, and the best zones per skill range. slug is required; zone narrows to one zone (map id or part of its name; skinning then lists the zone's beasts). Optional lang.",
  fdb_battlegrounds:
    "Every battleground and arena in the client: levels, team size, how you win, objectives with map coordinates, and where the rules come from (blizzard, classic or client). Optional lang.",
  fdb_changes:
    "Changes players' ForeverDB addons saw in game that differ from the game files: prices, quest rewards and XP, item stats, creature levels. Newest first, counts only. Filters: kind (item, npc, vendor, trainer, quest), verified (true: only Verified, false: only Not confirmed), limit (1-100), offset, lang.",
  fdb_builds:
    "WoW Forever client builds compared, newest first: date, previous build, counts, totals, article and changelog link. Filters: limit (1-100), offset, lang. Pass build (e.g. latest or 1.60.1.70790) for one build's diff, filtered by type (ability, talent, spell, item, set), class, change (added, removed, changed) and q.",
  fdb_buffs_nerfs:
    "Every class change across builds, newest first, with direction (buff, nerf, changed, new, removed), dataOnly flag and readable changes. Filters: class (id or name), build, direction, limit (1-100), offset, lang.",
  fdb_merchants_favor:
    "Merchant's Favor currency: Waylaid Crates, sealed crates, the Legacy perk, and Azeroth Commerce Authority / Durotar Supply and Logistics vendor rewards as seen by players. Optional lang.",
  fdb_bis:
    "Best in slot specs list. Pass spec (e.g. hunter-beast-mastery) for one spec's BiS picks and top alternatives per slot, plus ranked enchants, armor kits and arcanums. Detail filters: mode (pve or pvp), level (1-60), easy (true: hide hard-to-get), side (a or h), lang.",
  fdb_endgame:
    "Endgame confirmation progress (level 40-60 quests, level 45+ dungeons and raids, confirmed drops, logged boss fights and raid release status). Optional lang.",
  fdb_content:
    "ForeverDB's articles and Blizzard's blue posts, newest first. kind: an article type (news, guide ...) or the literal \"posts\" for Blizzard posts; filters limit (1-100), offset, lang. Pass slug for one article's blocks and sources.",
  fdb_credit:
    "Check ForeverDB attribution requirements and whether the active API key is on the free tier.",
};

/** Property names each tool exposes, in schema order. */
export const TOOL_PARAMETERS: Record<string, string[]> = {
  fdb_meta: [],
  fdb_items: [
    "id",
    "q",
    "quality",
    "class",
    "slot",
    "minLevel",
    "maxLevel",
    "limit",
    "offset",
    "lang",
  ],
  fdb_spells: ["id", "q", "limit", "offset", "lang"],
  fdb_quests: [
    "id",
    "q",
    "zone",
    "minLevel",
    "maxLevel",
    "side",
    "rewardItem",
    "limit",
    "offset",
    "lang",
  ],
  fdb_creatures: ["id", "q", "zone", "rare", "boss", "limit", "offset", "lang"],
  fdb_immunities: [
    "q",
    "school",
    "mechanic",
    "blocked",
    "type",
    "source",
    "limit",
    "offset",
    "lang",
  ],
  fdb_vendors: ["id", "ids", "q", "zone", "seen", "limit", "offset", "lang"],
  fdb_poisons: ["lang"],
  fdb_disenchant: ["lang"],
  fdb_dungeons: ["id", "boss", "limit", "offset", "lang"],
  fdb_zones: ["limit", "offset", "lang"],
  fdb_classes: ["name", "lang"],
  fdb_itemsets: ["id", "q", "limit", "offset", "lang"],
  fdb_professions: ["slug", "q", "new", "changed", "limit", "offset", "lang"],
  fdb_gathering: ["slug", "zone", "lang"],
  fdb_battlegrounds: ["lang"],
  fdb_changes: ["kind", "verified", "limit", "offset", "lang"],
  fdb_builds: ["build", "type", "class", "change", "q", "limit", "offset", "lang"],
  fdb_buffs_nerfs: ["class", "build", "direction", "limit", "offset", "lang"],
  fdb_merchants_favor: ["lang"],
  fdb_bis: ["spec", "mode", "level", "easy", "side", "lang"],
  fdb_endgame: ["lang"],
  fdb_content: ["slug", "kind", "limit", "offset", "lang"],
  fdb_credit: [],
};
