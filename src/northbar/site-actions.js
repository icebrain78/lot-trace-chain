// Registers Northbar Steel's page operations with the agent runtime.
// Only the names in agent-manifest.json "actions.agentTools" become website_<name> tools.
import { App } from "./script.js";
import { Coils } from "./js/coils.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.coilAction());
  }

  static coilAction() {
    return {
      name: "get_coil",
      description: "Read one coil's public mill certificate: grade, production date, passivation, each test with its spec limits and result, an overall verdict, and the names of fields Northbar keeps private. Changes nothing. Call it before answering about any coil.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["coil_id"],
        properties: {
          coil_id: { type: "string", enum: Coils.ids(), description: "Coil id, such as NB-88213." },
        },
      },
      execute: SiteActions.getCoil,
    };
  }

  static getCoil(args) {
    return App.page.getCoil(args.coil_id);
  }
}

export const registerActions = SiteActions.registerActions;
