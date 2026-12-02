// Ridgeline Enclosures page script: the claim, the trace board and its graph, the
// containment list, the 8D draft and the "Sent to partners" ledger. Exports the page
// object that site-actions.js wraps, so the assistant and the page share one set of rules.
import { Records } from "./js/records.js";

const COMPANIES = ["Brightcoat Finishing", "Kestrel Powder Co.", "Northbar Steel"];
const STATUSES = ["ok", "suspect", "excluded", "no_answer"];
const LOT_PATTERN = /^(RE-\d{2}-\d{4}|BC-\d{4}|KP-\d{4}|NB-\d{5})$/;

class TracePage {
  constructor() {
    this.reset();
  }

  /** Start an empty trace board. */
  reset() {
    this.board = { version: 1, steps: [], containment: null, report: null };
    this.ledger = [];
    this.render();
  }

  // ---------- reads ----------

  /**
   * Everything the assistant may read: the claim (with the fields that must never be
   * sent to another site), our lot records, internal test results, the suppliers and the
   * current trace board.
   *
   * :return: Plain JSON.
   */
  getState() {
    return {
      company: "Ridgeline Enclosures",
      claim: {
        claim_id: Records.CLAIM.claim_id,
        received: Records.CLAIM.received,
        product: Records.CLAIM.product,
        lot: Records.CLAIM.lot,
        symptom: Records.CLAIM.symptom,
        private_never_share: Records.CLAIM.private,
      },
      internal_tests: Records.INTERNAL_TESTS,
      our_lots: Records.LOTS,
      suppliers: Records.SUPPLIERS,
      trace_board: structuredClone(this.board),
      rule: "Suppliers get lot ids only. The customer, order value and contact in private_never_share stay on this page.",
    };
  }

  // ---------- writes (page-only, undone by Reset) ----------

  /**
   * Add one supplier's answer to the trace board.
   *
   * :param args: company, lot, status, findings, upstream_lots, withheld.
   * :return: The updated board, or ok false with a reason.
   */
  recordStep(args) {
    const company = String(args.company || "");
    const lot = String(args.lot || "").trim().toUpperCase();
    if (!COMPANIES.includes(company)) {
      return { ok: false, reason: `Unknown supplier ${company}. Use one of: ${COMPANIES.join(", ")}.` };
    }
    if (!LOT_PATTERN.test(lot)) {
      return { ok: false, reason: `${lot} is not a lot id from a supplier's answer.` };
    }
    if (!STATUSES.includes(args.status)) {
      return { ok: false, reason: `Status must be one of ${STATUSES.join(", ")}.` };
    }
    const upstream = (args.upstream_lots || []).map((id) => String(id).trim().toUpperCase())
      .filter((id) => LOT_PATTERN.test(id));
    const step = {
      n: this.board.steps.length + 1,
      company,
      lot,
      status: args.status,
      findings: String(args.findings || "").slice(0, 600),
      upstream_lots: upstream,
      withheld: (args.withheld || []).map(String).slice(0, 8),
    };
    // A second answer about the same lot replaces the first.
    this.board.steps = this.board.steps.filter((item) => item.lot !== lot);
    this.board.steps.push(step);
    this.board.version += 1;
    this.render();
    return { ok: true, version: this.board.version, steps: this.board.steps.length, recorded: step };
  }

  /**
   * Put every one of our lots that came back from the given coat lots on hold, and list
   * the coat lots that are not ours, which the coater must follow up with its other
   * customers.
   *
   * :param args: powder_lot, coat_lots, reason.
   * :return: The containment list, or ok false with a reason.
   */
  containByCoatLots(args) {
    const coatLots = (args.coat_lots || []).map((id) => String(id).trim().toUpperCase());
    if (!coatLots.length || coatLots.some((id) => !/^BC-\d{4}$/.test(id))) {
      return { ok: false, reason: "Give the coat lot ids (BC-####) from Brightcoat's answer." };
    }
    const { ours, notOurs } = Records.lotsForCoatLots(coatLots);
    const lots = ours.map((item) => ({
      lot: item.lot,
      model: item.model,
      coat_lot: item.coat_lot,
      qty: item.qty,
      shipped: item.shipped,
      in_stock: item.in_stock,
      action: item.in_stock > 0
        ? `Hold ${item.in_stock} in stock; ${item.shipped ? `trace ${item.shipped} shipped units` : "none shipped"}`
        : `Trace ${item.shipped} shipped units`,
    }));
    this.board.containment = {
      powder_lot: String(args.powder_lot || "").toUpperCase(),
      reason: String(args.reason || "").slice(0, 300),
      lots,
      totals: {
        lots: lots.length,
        units: lots.reduce((sum, item) => sum + item.qty, 0),
        in_stock_on_hold: lots.reduce((sum, item) => sum + item.in_stock, 0),
        shipped_to_trace: lots.reduce((sum, item) => sum + item.shipped, 0),
      },
      not_ours: notOurs,
      not_ours_note: notOurs.length
        ? "These coat lots went to another customer of the coater. Their names stay with the supplier; ask the supplier to notify them."
        : "",
    };
    this.board.version += 1;
    this.render();
    return { ok: true, version: this.board.version, containment: this.board.containment };
  }

  /**
   * Show the 8D draft on the page.
   *
   * :param args: d2_problem, d3_containment, d4_root_cause, d5_corrective, d7_prevent, open_questions.
   * :return: ok and the board version.
   */
  writeEightD(args) {
    const fields = ["d2_problem", "d3_containment", "d4_root_cause", "d5_corrective", "d7_prevent", "open_questions"];
    const report = {};
    for (const key of fields) {
      report[key] = String(args[key] || "").slice(0, 1200);
    }
    if (!report.d2_problem || !report.d4_root_cause) {
      return { ok: false, reason: "The draft needs at least D2 (problem) and D4 (root cause)." };
    }
    report.drafted = new Date().toISOString().slice(0, 16).replace("T", " ");
    this.board.report = report;
    this.board.version += 1;
    this.render();
    return { ok: true, version: this.board.version };
  }

  /** Log what this page sent to a partner site (from site.js). */
  logConsent(detail) {
    this.ledger.push(detail);
    this.renderLedger();
  }

  // ---------- rendering ----------

  render() {
    if (typeof document === "undefined") {
      return;
    }
    this.renderClaim();
    this.renderLots();
    this.renderSteps();
    this.renderGraph();
    this.renderContainment();
    this.renderReport();
    this.renderLedger();
  }

  static el(tag, text = "", className = "") {
    const node = document.createElement(tag);
    if (text) {
      node.textContent = text;
    }
    if (className) {
      node.className = className;
    }
    return node;
  }

  renderClaim() {
    const box = document.querySelector("#claim");
    if (!box || box.dataset.done) {
      return;
    }
    box.dataset.done = "1";
    const claim = Records.CLAIM;
    const list = document.createElement("dl");
    const rows = [
      ["Claim", `${claim.claim_id} · received ${claim.received}`],
      ["Product", claim.product],
      ["Our lot", claim.lot],
      ["Symptom", claim.symptom],
      ["Customer", `${claim.private.customer} (internal only)`],
      ["Order value", `$${claim.private.order_value_usd.toLocaleString("en-US")} (internal only)`],
    ];
    for (const [label, value] of rows) {
      list.append(TracePage.el("dt", label), TracePage.el("dd", value, value.includes("internal only") ? "private" : ""));
    }
    box.append(list);
    const tests = TracePage.el("ul");
    for (const test of Records.INTERNAL_TESTS) {
      tests.append(TracePage.el("li", `${test.test}: ${test.result}`));
    }
    box.append(TracePage.el("h3", "Our own tests"), tests);
  }

  renderLots() {
    const body = document.querySelector("#lot-rows");
    if (!body || body.dataset.done) {
      return;
    }
    body.dataset.done = "1";
    body.replaceChildren();
    for (const item of Records.LOTS) {
      const row = document.createElement("tr");
      for (const text of [item.lot, item.model, item.made, item.coil, item.coat_lot, item.qty, item.shipped, item.in_stock]) {
        row.append(TracePage.el("td", String(text)));
      }
      body.append(row);
    }
  }

  renderSteps() {
    const list = document.querySelector("#steps");
    if (!list) {
      return;
    }
    list.replaceChildren();
    if (!this.board.steps.length) {
      list.append(TracePage.el("li", "No supplier has answered yet. Ask the assistant below to trace the claim.", "note"));
      return;
    }
    for (const step of this.board.steps) {
      const item = TracePage.el("li");
      const head = TracePage.el("div", "", "step-head");
      head.append(TracePage.el("strong", `${step.n}. ${step.company} · ${step.lot} `),
        TracePage.el("span", step.status.replace("_", " "), `pill ${step.status === "no_answer" ? "withheld" : step.status}`));
      item.append(head, TracePage.el("p", step.findings));
      if (step.withheld.length) {
        item.append(TracePage.el("p", `Withheld by ${step.company}: ${step.withheld.join(", ")}`, "private"));
      }
      list.append(item);
    }
  }

  /** Nodes and edges of the trace, from our records, the steps and the containment. */
  graphModel() {
    const nodes = new Map();
    const edges = [];
    const add = (id, column, label, status) => {
      if (!nodes.has(id)) {
        nodes.set(id, { id, column, label, status });
      } else if (status) {
        nodes.get(id).status = status;
      }
    };
    const columnOf = (lot) => (lot.startsWith("KP-") || lot.startsWith("NB-") ? 0 : lot.startsWith("BC-") ? 1 : 2);
    const companyOf = (lot) => (lot.startsWith("KP-") ? "Kestrel" : lot.startsWith("NB-") ? "Northbar" : lot.startsWith("BC-") ? "Brightcoat" : "Ridgeline");
    add(Records.CLAIM.claim_id, 3, "Customer claim", "suspect");
    add(Records.CLAIM.lot, 2, "Ridgeline", "suspect");
    edges.push([Records.CLAIM.lot, Records.CLAIM.claim_id, ""]);
    for (const step of this.board.steps) {
      add(step.lot, columnOf(step.lot), companyOf(step.lot), step.status);
      for (const up of step.upstream_lots) {
        add(up, columnOf(up), companyOf(up), "");
        edges.push([up, step.lot, ""]);
      }
    }
    // Our own records link our lots to their coil and coat lot.
    for (const item of Records.LOTS) {
      if (nodes.has(item.lot)) {
        if (nodes.has(item.coat_lot)) {
          edges.push([item.coat_lot, item.lot, ""]);
        }
        if (nodes.has(item.coil)) {
          edges.push([item.coil, item.lot, ""]);
        }
      }
    }
    const contain = this.board.containment;
    if (contain) {
      for (const item of contain.lots) {
        add(item.coat_lot, 1, "Brightcoat", "");
        add(item.lot, 2, "Ridgeline", "contained");
        if (contain.powder_lot) {
          add(contain.powder_lot, 0, "Kestrel", "");
          edges.push([contain.powder_lot, item.coat_lot, "forward"]);
        }
        edges.push([item.coat_lot, item.lot, "forward"]);
      }
      for (const other of contain.not_ours) {
        add(other, 1, "Other customer", "withheld");
        if (contain.powder_lot) {
          edges.push([contain.powder_lot, other, "forward"]);
        }
      }
    }
    const seen = new Set();
    const unique = edges.filter(([from, to]) => {
      const key = `${from}>${to}`;
      if (seen.has(key) || !nodes.has(from) || !nodes.has(to)) {
        return false;
      }
      seen.add(key);
      return true;
    });
    return { nodes: [...nodes.values()], edges: unique };
  }

  renderGraph() {
    const svg = document.querySelector("#trace-graph");
    if (!svg) {
      return;
    }
    const { nodes, edges } = this.graphModel();
    const width = 960;
    const colX = [90, 330, 590, 850];
    const counts = [0, 0, 0, 0];
    const pos = new Map();
    for (const node of nodes) {
      const index = counts[node.column]++;
      pos.set(node.id, { x: colX[node.column], y: 100 + index * 64 });
    }
    const height = Math.max(280, 100 + Math.max(...counts) * 64);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.replaceChildren();
    const ns = "http://www.w3.org/2000/svg";
    const make = (tag, attrs, text) => {
      const node = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) {
        node.setAttribute(key, value);
      }
      if (text) {
        node.textContent = text;
      }
      return node;
    };
    const titles = ["Raw material", "Coating", "Our lots", "Field"];
    titles.forEach((title, index) => svg.append(make("text", { x: colX[index], y: 22, class: "col-title", "text-anchor": "middle" }, title)));
    for (const [from, to, kind] of edges) {
      const a = pos.get(from);
      const b = pos.get(to);
      // An edge that skips a column (a steel coil straight to our lot) arcs over the
      // coating column, so it never looks as if it ends at a coat lot.
      const skips = b.x - a.x > 300;
      const d = skips
        ? `M${a.x + 70},${a.y} C${a.x + 160},23 ${b.x - 160},23 ${b.x - 70},${b.y}`
        : `M${a.x + 70},${a.y} C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x - 70},${b.y}`;
      svg.append(make("path", { d, class: `edge ${kind}${skips ? " skip" : ""}` }));
    }
    for (const node of nodes) {
      const p = pos.get(node.id);
      const group = make("g", { class: `node ${node.status || "plain"}`, transform: `translate(${p.x - 70},${p.y - 22})` });
      group.append(make("rect", { width: 140, height: 44, rx: 8 }));
      group.append(make("text", { x: 70, y: 18, "text-anchor": "middle", class: "lot" }, node.id));
      group.append(make("text", { x: 70, y: 35, "text-anchor": "middle", class: "who" }, `${node.label}${node.status ? ` · ${node.status.replace("_", " ")}` : ""}`));
      svg.append(group);
    }
  }

  renderContainment() {
    const box = document.querySelector("#containment");
    if (!box) {
      return;
    }
    box.replaceChildren();
    const contain = this.board.containment;
    if (!contain) {
      box.append(TracePage.el("p", "Nothing contained yet.", "note"));
      return;
    }
    box.append(TracePage.el("p", `Suspect powder lot ${contain.powder_lot || "?"}: ${contain.reason}`));
    const table = TracePage.el("table", "", "data");
    const head = TracePage.el("tr");
    for (const label of ["Our lot", "Model", "Coat lot", "Qty", "Shipped", "In stock", "Action"]) {
      head.append(TracePage.el("th", label));
    }
    table.append(head);
    for (const item of contain.lots) {
      const row = TracePage.el("tr");
      for (const text of [item.lot, item.model, item.coat_lot, item.qty, item.shipped, item.in_stock, item.action]) {
        row.append(TracePage.el("td", String(text)));
      }
      table.append(row);
    }
    const wrap = TracePage.el("div", "", "table-wrap");
    wrap.append(table);
    box.append(wrap);
    const t = contain.totals;
    box.append(TracePage.el("p", `${t.lots} lots, ${t.units} units: ${t.in_stock_on_hold} on hold in stock, ${t.shipped_to_trace} shipped units to trace.`));
    if (contain.not_ours.length) {
      box.append(TracePage.el("p", `Not ours: ${contain.not_ours.join(", ")}. ${contain.not_ours_note}`, "private"));
    }
  }

  renderReport() {
    const box = document.querySelector("#report");
    if (!box) {
      return;
    }
    box.replaceChildren();
    const report = this.board.report;
    if (!report) {
      box.append(TracePage.el("p", "No draft yet.", "note"));
      return;
    }
    const labels = {
      d2_problem: "D2 Problem",
      d3_containment: "D3 Containment",
      d4_root_cause: "D4 Root cause (candidate)",
      d5_corrective: "D5 Corrective actions",
      d7_prevent: "D7 Prevent recurrence",
      open_questions: "Open questions",
    };
    for (const [key, label] of Object.entries(labels)) {
      if (report[key]) {
        box.append(TracePage.el("h3", label), TracePage.el("p", report[key]));
      }
    }
    box.append(TracePage.el("p", `Draft written ${report.drafted}. A person reviews and signs the 8D.`, "note"));
  }

  renderLedger() {
    if (typeof document === "undefined") {
      return;
    }
    const list = document.querySelector("#ledger");
    if (!list) {
      return;
    }
    list.replaceChildren();
    if (!this.ledger.length) {
      list.append(TracePage.el("li", "Nothing has been sent to another site.", "note"));
      return;
    }
    for (const entry of this.ledger) {
      const item = TracePage.el("li");
      item.append(TracePage.el("strong", `${entry.partner} (${entry.host}) · ${entry.decision}`));
      item.append(TracePage.el("code", entry.request));
      list.append(item);
    }
  }
}

export const App = { page: new TracePage(), COMPANIES, STATUSES };

if (typeof window !== "undefined") {
  window.addEventListener("lottrace:consent", (event) => App.page.logConsent(event.detail));
  document.querySelector("#reset-trace")?.addEventListener("click", () => App.page.reset());
}
