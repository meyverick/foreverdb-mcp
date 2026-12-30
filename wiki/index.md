---
okf_version: "0.2"
type: WikiPage
title: "Module Wiki — Curriculum Map"
tier: beginner
generated: { by: "agent/pi", at: 2026-11-01T00:00:00Z }
sources: [{ id: api-docs, resource: ../../../references/api-docs.md }]
status: stable
stale_after: 2027-11-01
---

# Module Wiki — Curriculum Map

The software is one program with twenty-four ways to ask for data. Work down the tiers and stop when
your question is answered.

| Tier | Page | What you get |
| --- | --- | --- |
| Beginner | [01-getting-started](01-getting-started.md) | A key, an install, a working assistant in five minutes |
| Practitioner | [02-guides-and-workflows](02-guides-and-workflows.md) | The full lookup catalogue, paging, languages, error handling |
| Advanced | [03-architecture-and-internals](03-architecture-and-internals.md) | Request path, cache, pacing, error classification, telemetry |
| Master | [04-mastery-and-extension](04-mastery-and-extension.md) | Development commands, release pipeline, versioning, adding a lookup, failure matrix |

## Decisions on Record

- [0001 — Read-only JSON proxy over a typed model](adr/0001-read-only-json-proxy.md)
- [0002 — Source distribution on Bun instead of a compiled binary](adr/0002-bun-source-distribution.md)

## The One Thing to Remember

New accounts need an active paid subscription to use the data service. If your key is an existing
free key, you must credit ForeverDB.net with a visible link to https://foreverdb.net wherever you
show the data; with an active paid subscription, crediting ForeverDB.net is optional. Every API
response carries `meta.attribution` and `meta.attributionRequired`, and the `fdb_credit` tool reports
the policy and your key's tier.

## What This Program Is Not

It is not a cache you can query offline, not a second copy of the game database, and not a server.
There is no port to open, no daemon to supervise, and no state that outlives the process. It borrows
data, states its source, and forgets it after a minute, by design.
