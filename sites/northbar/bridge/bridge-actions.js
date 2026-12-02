// The read Northbar Steel shares with other agent sites, through its action bridge.
// It runs in a hidden frame on this site's origin, with this site's own code, and
// returns only the public certificate. Customer names and prices never leave.
import { Coils } from "../js/coils.js";
import { SiteConfig } from "../js/config.js";

class BridgeActions {
  /**
   * Only the sites that trace lots with Northbar may read its certificates.
   * A bridge checks the page the visitor is on, so this is Ridgeline's origin.
   */
  static CALLERS = SiteConfig.TRACE_CALLERS;

  static registerActions(actions) {
    actions.register({
      name: "get_coil",
      description: "Read one coil's public mill certificate: grade, production date, passivation, each test with its spec limits and result, an overall verdict, and the names of fields Northbar keeps private. Changes nothing. Call it before answering about any coil.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["coil_id"],
        properties: {
          coil_id: { type: "string", enum: Coils.ids(), description: "Coil id, such as NB-88213." },
        },
      },
      execute: (args) => Coils.publicRecord(args.coil_id),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
