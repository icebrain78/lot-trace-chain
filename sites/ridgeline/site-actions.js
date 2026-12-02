// Registers Ridgeline Enclosures' page operations with the agent runtime.
// The writes only change this page's trace board, which the Reset button clears, so they
// are "write", not "irreversible". Nothing here sends anything to another site.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readAction());
    actions.register(SiteActions.recordAction());
    actions.register(SiteActions.containAction());
    actions.register(SiteActions.eightDAction());
  }

  static readAction() {
    return {
      name: "get_trace_state",
      description: "Read the claim, our internal test results, our production lots (each with its steel coil and coat lot), the suppliers and the current trace board. The claim's private_never_share fields must never go to another site. Call it first in every turn that traces, contains or drafts.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static recordAction() {
    return {
      name: "record_trace_step",
      description: "Add one supplier's answer to the visible trace board and graph, right after that supplier answers. Use only facts from its answer. Returns the board version, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["company", "lot", "status", "findings"],
        properties: {
          company: { type: "string", enum: App.COMPANIES, description: "The supplier that answered." },
          lot: { type: "string", description: "The supplier's lot id that the answer is about, such as BC-1207, KP-4471 or NB-88213." },
          status: { type: "string", enum: App.STATUSES, description: "suspect: out of spec or a likely cause; ok: within spec but still in the chain; excluded: within spec and ruled out; no_answer: declined, skipped or failed." },
          findings: { type: "string", maxLength: 600, description: "One or two sentences: the key values with their limits and the verdict, from the supplier's answer." },
          upstream_lots: { type: "array", items: { type: "string" }, maxItems: 6, description: "Lot ids this lot was made from, per the answer, such as the powder lot a coat lot used." },
          withheld: { type: "array", items: { type: "string" }, maxItems: 8, description: "Field names the supplier said it keeps private." },
        },
      },
      execute: (args) => App.page.recordStep(args),
    };
  }

  static containAction() {
    return {
      name: "contain_lots",
      description: "Forward trace: given the suspect powder lot and every coat lot that used it (from Brightcoat), put our matching lots on hold and list the coat lots that went to other customers. Returns the containment list with quantities shipped and in stock.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["powder_lot", "coat_lots", "reason"],
        properties: {
          powder_lot: { type: "string", description: "The suspect powder lot, such as KP-4471." },
          coat_lots: { type: "array", minItems: 1, maxItems: 20, items: { type: "string" }, description: "Every coat lot id that used it, from Brightcoat's answer." },
          reason: { type: "string", maxLength: 300, description: "Why, in one sentence, with the out-of-spec values." },
        },
      },
      execute: (args) => App.page.containByCoatLots(args),
    };
  }

  static eightDAction() {
    return {
      name: "write_8d_draft",
      description: "Show an 8D report draft on the page from the trace board, the containment list and our internal tests. Plain sentences; mark the root cause as a candidate until verified. Returns ok.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["d2_problem", "d3_containment", "d4_root_cause", "d5_corrective"],
        properties: {
          d2_problem: { type: "string", maxLength: 1200 },
          d3_containment: { type: "string", maxLength: 1200 },
          d4_root_cause: { type: "string", maxLength: 1200 },
          d5_corrective: { type: "string", maxLength: 1200 },
          d7_prevent: { type: "string", maxLength: 1200 },
          open_questions: { type: "string", maxLength: 1200 },
        },
      },
      execute: (args) => App.page.writeEightD(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
