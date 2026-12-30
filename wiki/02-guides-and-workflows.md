---
okf_version: "0.2"
type: WikiPage
title: "Guides and Workflows"
tier: practitioner
generated: { by: "agent/pi", at: 2026-11-01T00:00:00Z }
sources: [{ id: api-docs, resource: ../../../references/api-docs.md }]
status: stable
stale_after: 2027-11-01
---

# Guides and Workflows

## The Lookup Catalogue

Each lookup does two jobs: give it an identity and it returns one record; leave the identity out and it
searches. Paging parameters are `limit` (1–100) and `offset`, and `lang` (`en`, `es`, `es-MX`, `de`,
`fr`) works across all twenty-two game-data lookups wherever the game itself has translated names.

| Lookup | Identity | Narrows the list |
| --- | --- | --- |
| `fdb_meta` | — | — |
| `fdb_items` | `id` | `q`, `quality`, `class`, `slot`, `minLevel`, `maxLevel` |
| `fdb_spells` | `id` | `q` |
| `fdb_quests` | `id` | `q`, `zone`, `minLevel`, `maxLevel`, `side`, `rewardItem` |
| `fdb_creatures` | `id` | `q`, `zone`, `rare`, `boss` |
| `fdb_immunities` | — | `q`, `school`, `mechanic`, `blocked`, `type`, `source` |
| `fdb_vendors` | `id` | `q`, `zone`, `seen`, `ids` (1 to 10) |
| `fdb_dungeons` | `id` | `boss` (with `id`) |
| `fdb_zones` | — | — |
| `fdb_classes` | `name` | — |
| `fdb_itemsets` | `id` | `q` |
| `fdb_professions` | `slug` | `q`, `new`, `changed` |
| `fdb_gathering` | `slug` (required) | `zone` |
| `fdb_battlegrounds` | — | — (unpaginated) |
| `fdb_changes` | — | `kind`, `verified` |
| `fdb_builds` | `build` (`latest` or version) | `type`, `class`, `change`, `q` (detail) |
| `fdb_buffs_nerfs` | — | `class`, `build`, `direction` |
| `fdb_merchants_favor` | — | — |
| `fdb_bis` | `spec` | `mode`, `level`, `easy`, `side` (detail) |
| `fdb_endgame` | — | — |
| `fdb_content` | `slug` | `kind` (`news`, `guide`, … or `posts`) |
| `fdb_poisons` | — | — |
| `fdb_disenchant` | — | — |
| `fdb_credit` | — | — |

## Three Recipes Worth Knowing

**Find gear, then understand it.** Search items with `q` and a level range, take an `id` from the
result, then call the same lookup with that `id`. The single record adds disenchant results and live
client differences that the list does not carry.

**Follow a profession end to end.** Ask for a profession by slug to get ranks and trainers, then page
its recipes by skill. Each recipe names its reagents, its skill colours, and where it is learned — every
trainer and vendor with prices, plus the quests and drops that teach it.

**Read a quest chain backwards.** A quest record carries `chain` with the earlier and following quests,
so an assistant can answer "what do I need to finish first?" rather than only "what is this quest?".
Pass `rewardItem` to the quest lookup to find the quests that give a particular item instead.

**Look up a creature and what it resists.** List creatures with `q`, `zone`, `rare` and `boss` (plus
paging), then fetch one by `id`: the detail lists its drops — at most 60 of them — and its immunities.
The `rare` and `boss` filters are sent only when they are true. Use `fdb_immunities` to search
immunities on their own, narrowing by `school`, `mechanic`, `blocked`, `type` and `source`. Treat
immunities as evidence, not an official list: `forever` comes from players' combat logs and
`classic` is not confirmed in Forever, and `blockedSpells` are sightings rather than confirmed
immunities. An empty list means nothing was seen for that creature — not that it can be hit by
everything.

**Fetch several vendors at once.** Pass `ids` (1 to 10 vendor ids) to the vendor lookup to get those
vendors with their full stock in one call, together with any other list filters. If you pass `id`
as well, `id` wins.

**Get one boss's dungeon loot.** Call the dungeon lookup with a dungeon `id` and `boss`: a boss name
(exact, or a partial name matching exactly one boss, ignoring case) or `"trash"`. The result keeps
only that boss in `data.bosses` — or only `data.trashLoot` for `"trash"` — with `meta` unchanged, and
never returns the whole unfiltered loot table. `boss` without an `id` is rejected before any request
as `invalid_arguments`.

## Reading Errors

| What you see | What it means | What to do |
| --- | --- | --- |
| `missing_api_key` | no `--key` argument and no `FOREVERDB_API_KEY` | supply either one and restart the assistant |
| `bad_key` | the service rejected the key | check it was copied whole and not revoked |
| `subscription_required` | no active subscription for this key (HTTP 402) — including a new account without a paid plan | start or renew a paid ForeverDB subscription |
| `invalid_arguments` | `boss` passed to `fdb_dungeons` without a dungeon `id` | supply both `id` and `boss` |
| `boss_not_found` | the `boss` name matches no boss, or more than one boss, in that dungeon | use an exact boss name from the list in the error message; no loot data is returned |
| `upstream_error` | a full dungeon loot answer did not contain the expected boss list | retry later; the unfiltered loot table is never returned as a fallback |
| `rate_limit` | the minute or daily limit is used up (HTTP 429, with `Retry-After`) | wait for the stated interval; the program already adapted to your plan |
| `upstream_unavailable` | the service answered 5xx twice | retry later; this is not a request problem |
| `timeout` | no answer within the request window | retry; check connectivity |

The program never retries blindly. It retries a server-side `5xx` failure once, retries a `429` once
only when `Retry-After` is at most 10 seconds (failing fast on daily limits), and never retries `402`.

## Budget Maths

New ForeverDB accounts need an active paid subscription: without one, calls answer
`402 subscription_required`. The Standard plan ($5.99/month) allows 10,000 requests a day and
60 a minute, and Plus ($14.99/month) allows 50,000 a day and 120 a minute. Existing free keys keep
the visible-credit rule and their own limits, which the service reports in its response headers —
for example, the free key seen on 2026-12-30 reported 30 a minute and 5,000 a day; older free keys
may report 60 a minute instead. With an active paid subscription, crediting ForeverDB.net is
optional, and any other access needs a visible credit. The program starts conservatively at
30/min, adapts automatically from `X-RateLimit-Limit`
on the first response, and caches every answer for a minute, keyed by request.

## Language Behaviour

Ask for a language and translated names arrive next to the English ones, so nothing is lost when the
game lacks a translation. Creature and NPC names, quest titles and the service's own prose stay in
English by design.
