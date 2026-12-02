# Lot Trace Chain

**Trace a field quality claim across companies, lot by lot — on the open agentic web.**

A coating blisters in the field. Today a quality engineer spends days emailing the coater, the powder maker and the steel mill, and each supplier hesitates to share records that also name its other customers and prices.

Lot Trace Chain gives each company its own **open agentic website**. The manufacturer's trace agent asks each supplier's agent about **one lot**, after the user approves a consent card. Each supplier's agent answers from its own records and keeps its customers and prices to itself. **Only lot ids leave the browser.**

| Site (fictional company) | Role | Network | Shares (read only) |
|---|---|---|---|
| [Ridgeline Enclosures](https://ridgeline-enclosures.pages.dev) | Enclosure maker, runs the trace | `ridgeline_trace` (trace lead + 8D writer) | nothing |
| [Brightcoat Finishing](https://brightcoat-finishing.pages.dev) | Powder coater | `brightcoat_lots` | `get_coat_lot`, `find_coat_lots_by_powder` |
| [Kestrel Powder Co.](https://kestrel-powder.pages.dev) | Powder maker | `kestrel_powder` | `get_powder_lot` |
| [Northbar Steel](https://northbar-steel.pages.dev) | Coil mill | `northbar_coils` | `get_coil` |

## Try it
1. Open https://ridgeline-enclosures.pages.dev and add your own AI key in **AI model settings** (Google AI Studio, OpenRouter, Otari…). Your key stays in your browser.
2. Ask: *Trace claim CL-2412-07 back through our suppliers and record each answer on the trace board.* Allow the three cards.
3. Ask: *Contain every lot that used the suspect powder lot and draft the 8D.*

You will see the trace graph fill in, each supplier's answer with the fields it withheld, a **Sent to partners** ledger with the exact request each supplier received, the containment list, and an 8D draft.

## How it follows the Open Agentic Web spec
- Each site publishes `agent-manifest.json`, a `.network.json` agent network and the browser runtime. Static hosting only (Cloudflare Pages), no server code.
- Ridgeline calls three peer networks on three other origins, each after a consent card; peers run in the visitor's browser on the visitor's router and key, which never reach the peers.
- Suppliers share reads through their action bridge only with the Ridgeline origin (`callerOrigins`); private fields are removed by the supplier's own code before anything is returned.
- Built with the `agentify-website` skill from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web).

## Repository
- `src/` — source of the four sites; `tools/configure.mjs` builds them for `local` (127.0.0.1:8080–8083) or `prod`.
- `sites/` — the built sites as deployed.
- `tests/smoke.cjs` — Playwright smoke test.

Building needs a clone of the official repo at `ref/` (for the runtime and build scripts).

All companies and data are fictional.
