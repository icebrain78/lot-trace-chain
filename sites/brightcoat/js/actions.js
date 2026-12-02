// Brightcoat's two reads, described once. The page (site-actions.js) and the action
// bridge (bridge/bridge-actions.js) register the same definitions, so the network's
// instructions fit both.
import { CoatLots } from "./coat-lots.js";

export class CoatActions {
  static coatLot() {
    return {
      name: "get_coat_lot",
      description: "Read one coat lot's public process record: date, line, the powder lot used and its supplier, pretreatment, cure and film results against the process window, a verdict, and the names of fields Brightcoat keeps private. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["coat_lot"],
        properties: {
          coat_lot: { type: "string", enum: CoatLots.ids(), description: "Coat lot id, such as BC-1207." },
        },
      },
      execute: (args) => CoatLots.publicRecord(args.coat_lot),
    };
  }

  static byPowder() {
    return {
      name: "find_coat_lots_by_powder",
      description: "List every coat lot that used one powder lot, by id, date and line, for a forward trace. Customers stay private. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["powder_lot"],
        properties: {
          powder_lot: { type: "string", enum: CoatLots.powderLots(), description: "Powder lot id, such as KP-4471." },
        },
      },
      execute: (args) => CoatLots.lotsByPowder(args.powder_lot),
    };
  }
}
