// Builds the four Lot Trace Chain sites for one mode.
//   node tools/configure.mjs local   -> build/local/<site>   (http://127.0.0.1:808x)
//   node tools/configure.mjs prod    -> build/prod/<site>    (https://*.pages.dev)
// Copies src/<site> and the shared files, fills {{PLACEHOLDERS}}, writes each
// agent-manifest.json, copies the browser runtime and runs the skill's build script.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITES, ORIGINS } from "./sites.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = path.join(ROOT, "ref", "skills", "agentify-website");
const mode = process.argv[2] || "local";
if (!ORIGINS[mode]) {
  throw new Error(`Unknown mode ${mode}. Use one of: ${Object.keys(ORIGINS).join(", ")}`);
}
const origins = ORIGINS[mode];
const values = {
  RIDGELINE: origins.ridgeline,
  BRIGHTCOAT: origins.brightcoat,
  KESTREL: origins.kestrel,
  NORTHBAR: origins.northbar,
};

function fill(text, extra = {}) {
  const all = { ...values, ...extra };
  return text.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
    if (!(key in all)) {
      throw new Error(`No value for ${match}`);
    }
    return all[key];
  });
}

function fillTree(dir, extra) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) {
      if (name !== "runtime") {
        fillTree(file, extra);
      }
      continue;
    }
    if (/\.(html|js|mjs|json|hocon|css)$/.test(name)) {
      const text = readFileSync(file, "utf8");
      if (text.includes("{{")) {
        writeFileSync(file, fill(text, extra));
      }
    }
  }
}

function manifest(site) {
  const peers = (site.partners || []).map((key) => origins[key]);
  return {
    brand: `${site.name} Assistant`,
    networks: [{
      name: site.network,
      front_man: site.front,
      hocon: `./${site.network}.network.json`,
      description: site.description,
      tags: ["agentified-website", "lot-trace-chain", "quality", "traceability"],
      sample_queries: site.sampleQueries,
    }],
    llm_router: {
      base_url: "https://api.otari.ai/api/v1",
      mock: false,
      byok_router: "https://api.otari.ai/api/v1",
    },
    allowed_peers: peers,
    peer_policy: {
      mode: "closed",
      deny_origins: [],
      note: peers.length
        ? "Calls only the supplier sites in allowed_peers, after the visitor agrees, plus page-local actions."
        : "Local agents and page-local actions only.",
    },
    agent_mcp: {
      protocol: "nsdeploy-agent-mcp/v1",
      network: site.network,
      front_man: site.front,
      available: false,
      reason: "This is a static bundle; a public MCP facade requires an application host.",
    },
    theme: { primary: site.color },
    linking: {
      protocol: "nsdeploy-link/v1",
      exports: [{
        network: site.network,
        front_man: site.front,
        aliases: [site.network, site.front],
        url: site.network,
      }],
      imports: [],
      link_updates: { mode: "browser-local" },
    },
    deployment: {
      mode: "static",
      self_contained_runtime: true,
      browser_mock: false,
      direct_byok: true,
      direct_mcp_requires_cors: true,
      public_mcp_facade: false,
    },
    actions: {
      version: 1,
      module: "./site-actions.js",
      bridge: "./bridge/action-bridge.html",
      agentTools: site.agentTools,
    },
  };
}

const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 13);
const outRoot = path.join(ROOT, "build", `${mode}-${stamp}`);
console.log(`Output: ${outRoot}`);
// Overwrite in place (deleting files in this folder is not allowed).
for (const site of SITES) {
  const out = path.join(outRoot, site.dir);
  mkdirSync(out, { recursive: true });
  cpSync(path.join(ROOT, "src", site.dir), out, { recursive: true });
  mkdirSync(path.join(out, "js"), { recursive: true });
  cpSync(path.join(ROOT, "src", "_common", "config.js"), path.join(out, "js", "config.js"));
  writeFileSync(path.join(out, "styles.css"),
    readFileSync(path.join(ROOT, "src", "_common", "styles.css"), "utf8") + "\n"
    + readFileSync(path.join(SKILL, "templates", "assistant.css"), "utf8")
    + (site.extraCss ? "\n" + readFileSync(path.join(out, site.extraCss), "utf8") : ""));
  const siteJs = readFileSync(path.join(ROOT, "src", "_common", "site.js"), "utf8");
  writeFileSync(path.join(out, "site.js"), siteJs.replace("{{GREETING}}", site.greeting.replace(/"/g, '\\"')));
  cpSync(path.join(SKILL, "runtime"), path.join(out, "runtime"), { recursive: true });
  cpSync(path.join(SKILL, "templates", "bridge", "action-bridge.html"), path.join(out, "bridge", "action-bridge.html"));
  writeFileSync(path.join(out, "agent-manifest.json"), JSON.stringify(manifest(site), null, 2) + "\n");
  fillTree(out, {});
  // Cloudflare Pages headers: let other agent sites fetch the public files.
  const publicFiles = ["/agent-manifest.json", `/${site.network}.network.json`, "/links.json",
    "/agent-mcp.json", "/.well-known/nsdeploy.json", "/.well-known/nsdeploy-agent.json"];
  writeFileSync(path.join(out, "_headers"), [
    ...publicFiles.flatMap((file) => [file, "  Access-Control-Allow-Origin: *"]),
    "/runtime/sandbox-worker.js",
    "  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'",
    "",
  ].join("\n"));
  console.log(`\n=== ${site.dir} (${origins[site.key]}) ===`);
  const output = execFileSync("node", [
    path.join(SKILL, "scripts", "build_network.mjs"),
    path.join(out, `${site.network}.hocon`),
    "--manifest", path.join(out, "agent-manifest.json"),
  ], { encoding: "utf8" });
  console.log(output.trim());
}
