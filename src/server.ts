// MCP server wiring: registration over stdio, one upstream client, and the
// run path shared by every tool. The tool registry lives in `./tools.ts`;
// API-backed tools return verbatim upstream JSON, and `fdb_credit` reports
// the credit policy and the active key's free-tier status.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { TOOL_DESCRIPTIONS } from "./descriptions.ts";
import { codeOf, messageOf, statusOf, type UpstreamFailure } from "./errors.ts";
import { cacheKeyOf, type Target, targetPath } from "./target.ts";
import { TOOLS, type ToolDef } from "./tools.ts";
import { isFreeTier, missingKey, type Upstream } from "./upstream.ts";
import { VERSION } from "./version.ts";

export { TOOLS, type ToolDef };

export const SERVER_NAME = "foreverdb";
export const SERVER_INSTRUCTIONS =
  "ForeverDB: WoW Forever game data (items, spells, quests, creatures, immunities, vendors, professions, gathering, dungeons, zones, classes, item sets, battlegrounds, poisons, disenchanting, changes seen in game, builds, buffs/nerfs, Merchant's Favor, best in slot, endgame, articles/posts). Pass an id, name, slug, build or spec to a domain tool for one record; omit it to search or list. Every answer is verbatim JSON carrying meta with the game build, attribution and attributionRequired; call fdb_credit to check free-tier credit status.";

export const CREDIT_NOTICE =
  "On the free tier, you must credit ForeverDB.net as the source, with a visible link to https://foreverdb.net, wherever you show the data.";

export const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
} as const;

/** One line per tool call, on stderr: stdout belongs to the protocol. */
export type WideEvent = {
  tool: string;
  route: string;
  status: string;
  duration_ms: number;
  cached: boolean;
  upstream_status: string;
};

export type Logger = (event: WideEvent) => void;

const stderrLogger: Logger = (event) => {
  console.error(JSON.stringify(event));
};

/** Builds the MCP server: registration only, no transport. */
export function createServer(upstream: Upstream, log: Logger = stderrLogger): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: VERSION },
    { instructions: SERVER_INSTRUCTIONS },
  );
  for (const tool of TOOLS) {
    const description = TOOL_DESCRIPTIONS[tool.name];
    const handler = (args: Record<string, unknown>) => run(tool, args, upstream, log);
    if (tool.schema === undefined) {
      server.registerTool(tool.name, { description, annotations: READ_ONLY_ANNOTATIONS }, handler);
    } else {
      server.registerTool(
        tool.name,
        { description, inputSchema: tool.schema, annotations: READ_ONLY_ANNOTATIONS },
        handler,
      );
    }
  }
  return server;
}

export type ToolResult = { content: Array<{ type: "text"; text: string }>; isError?: boolean };

/** One tool call: fetch (or inspect credit tier), emit the wide event, wrap the result. */
export async function run(
  tool: ToolDef,
  args: Record<string, unknown>,
  upstream: Upstream,
  log: Logger = stderrLogger,
): Promise<ToolResult> {
  if (tool.build === undefined) {
    return runCredit(upstream, log);
  }
  const started = performance.now();
  let target: Target;
  try {
    target = tool.build(args);
  } catch (error) {
    // A builder can refuse before any request is made (e.g. a dungeon
    // `boss` without an `id`); no target exists yet, so the tool name
    // stands in for the route.
    if (!isFailure(error)) throw error;
    log({
      tool: tool.name,
      route: tool.name,
      status: codeOf(error),
      duration_ms: Math.round(performance.now() - started),
      cached: false,
      upstream_status: "none",
    });
    return errorResult(error);
  }
  const route = cacheKeyOf(target);
  let fetched: Awaited<ReturnType<Upstream["get"]>> | undefined;
  let failure: UpstreamFailure | undefined;
  try {
    fetched = await upstream.get(target);
  } catch (error) {
    failure = isFailure(error) ? error : { kind: "network", detail: String(error) };
  }

  // Selection runs after the cache (which keeps the raw body) and before
  // the wide event, so a selection failure keeps the upstream status.
  let body = fetched?.body ?? "";
  let selectionFailure: UpstreamFailure | undefined;
  if (failure === undefined && tool.select !== undefined) {
    const selected = tool.select(args, body);
    if (selected.ok) body = selected.body;
    else selectionFailure = selected.failure;
  }
  const reported = failure ?? selectionFailure;

  const status = reported === undefined ? "ok" : codeOf(reported);
  const upstreamStatus = failure === undefined ? fetched?.upstreamStatus : statusOf(failure);
  log({
    tool: tool.name,
    route,
    status,
    duration_ms: Math.round(performance.now() - started),
    cached: fetched?.cached ?? false,
    upstream_status: upstreamStatus === undefined ? "none" : String(upstreamStatus),
  });

  if (reported !== undefined) return errorResult(reported);
  return dataResult(body);
}

async function runCredit(upstream: Upstream, log: Logger): Promise<ToolResult> {
  const started = performance.now();
  let fetched: Awaited<ReturnType<Upstream["get"]>> | undefined;
  let failure: UpstreamFailure | undefined;

  if (!upstream.hasKey()) {
    failure = missingKey();
  } else if (
    upstream.tier()?.attributionRequired === undefined &&
    upstream.tier()?.plan === undefined
  ) {
    try {
      fetched = await upstream.get(targetPath("meta"));
    } catch (error) {
      failure = isFailure(error) ? error : { kind: "network", detail: String(error) };
    }
  }

  const status = failure === undefined ? "ok" : codeOf(failure);
  const upstreamStatus = failure === undefined ? fetched?.upstreamStatus : statusOf(failure);
  log({
    tool: "fdb_credit",
    route: "credit",
    status,
    duration_ms: Math.round(performance.now() - started),
    cached: fetched === undefined ? failure === undefined : fetched.cached,
    upstream_status: upstreamStatus === undefined ? "none" : String(upstreamStatus),
  });

  if (failure !== undefined) return errorResult(failure);
  const tierSentence = isFreeTier(upstream.tier())
    ? "You're on free tier."
    : "You're not on free tier.";
  return dataResult(`${CREDIT_NOTICE} ${tierSentence}`);
}

export function dataResult(body: string): { content: Array<{ type: "text"; text: string }> } {
  return { content: [{ type: "text", text: body }] };
}

export function errorResult(failure: UpstreamFailure): {
  content: Array<{ type: "text"; text: string }>;
  isError: true;
} {
  const payload = { error: { code: codeOf(failure), message: messageOf(failure) } };
  return { content: [{ type: "text", text: JSON.stringify(payload) }], isError: true };
}

function isFailure(value: unknown): value is UpstreamFailure {
  if (typeof value !== "object" || value === null) return false;
  const kind = (value as { kind?: unknown }).kind;
  return (
    kind === "missing_key" ||
    kind === "timeout" ||
    kind === "network" ||
    kind === "response" ||
    kind === "api" ||
    kind === "boss_not_found" ||
    kind === "invalid_arguments" ||
    kind === "upstream_error"
  );
}
