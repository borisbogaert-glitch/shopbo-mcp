#!/usr/bin/env node
// shopbo-mcp: zero-dependency stdio to Streamable HTTP proxy for the Shopbo MCP server.
import { createInterface } from "node:readline";
import { readFileSync } from "node:fs";

const VERSION = (() => { try { return JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version; } catch { return "0.0.0"; } })();
const DEFAULT_URL = "https://api.shopbo.eu/mcp";
const FALLBACK_URL = "https://staging.shopbo.eu/mcp";
const args = process.argv.slice(2);
if (args.includes("--version") || args.includes("-v")) { process.stdout.write(VERSION + "\n"); process.exit(0); }
if (args.includes("--help") || args.includes("-h")) {
  process.stdout.write("shopbo-mcp " + VERSION + "\n\nUsage: npx -y shopbo-mcp [--url <mcp_url>]\n\nBridges MCP stdio to the Shopbo Streamable HTTP endpoint.\n\nEnvironment:\n  SHOPBO_MCP_URL   MCP endpoint (default " + DEFAULT_URL + ", falls back to " + FALLBACK_URL + ")\n  SHOPBO_API_KEY   Optional API key for paid checkout routes and savings\n");
  process.exit(0);
}
const ui = args.indexOf("--url");
const explicit = ui >= 0 ? args[ui + 1] : process.env.SHOPBO_MCP_URL;
let urls = explicit ? [explicit] : [DEFAULT_URL, FALLBACK_URL];
const key = process.env.SHOPBO_API_KEY;
let sessionId = null;
const log = (m) => process.stderr.write("[shopbo-mcp] " + m + "\n");
const out = (o) => process.stdout.write(JSON.stringify(o) + "\n");

async function post(body) {
  const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "User-Agent": "shopbo-mcp/" + VERSION };
  if (key) { headers["X-Api-Key"] = key; headers.Authorization = "Bearer " + key; }
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  let lastErr;
  for (let i = 0; i < urls.length; i++) {
    try {
      const res = await fetch(urls[i], { method: "POST", headers, body });
      if (i > 0) urls = [urls[i]]; // stick to the working URL
      return res;
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

function emitPayload(text) {
  const t = text.trim(); if (!t) return;
  try { const o = JSON.parse(t); (Array.isArray(o) ? o : [o]).forEach(out); } catch { log("Unparseable payload: " + t.slice(0, 200)); }
}

async function handle(line) {
  let msg; try { msg = JSON.parse(line); } catch { return out({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); }
  const ids = (Array.isArray(msg) ? msg : [msg]).filter((m) => m && m.id !== undefined && m.method).map((m) => m.id);
  const fail = (code, message) => ids.forEach((id) => out({ jsonrpc: "2.0", id, error: { code, message } }));
  let res;
  try { res = await post(line); } catch (e) { return fail(-32000, "Network error: " + e.message); }
  const sid = res.headers.get("mcp-session-id"); if (sid) sessionId = sid;
  if (res.status === 202 || res.status === 204) return;
  const ct = res.headers.get("content-type") || "";
  const text = await res.text();
  if (ct.includes("text/event-stream")) {
    let data = [];
    for (const l of text.split(/\r?\n/)) {
      if (l.startsWith("data:")) data.push(l.slice(5).replace(/^ /, ""));
      else if (l === "") { if (data.length) emitPayload(data.join("\n")); data = []; }
    }
    if (data.length) emitPayload(data.join("\n"));
  } else if (text.trim()) {
    try { emitPayload(text); } catch { fail(-32000, "HTTP " + res.status); }
    if (!res.ok && !text.trim().startsWith("{")) fail(-32000, "HTTP " + res.status + ": " + text.slice(0, 200));
  } else if (!res.ok) fail(-32000, "HTTP " + res.status);
}

// Process sequentially to keep ordering and session state consistent.
let chain = Promise.resolve();
const rl = createInterface({ input: process.stdin });
rl.on("line", (line) => { if (line.trim()) chain = chain.then(() => handle(line)).catch((e) => log(e.message)); });
rl.on("close", () => { chain.then(() => process.exit(0)); });
