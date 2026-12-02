// Kestrel's read, described once for the page and the action bridge.
import { PowderLots } from "./powder-lots.js";

export class PowderActions {
  static powderLot() {
    return {
      name: "get_powder_lot",
      description: "Read one powder lot's public certificate of analysis: product and cure schedule, each value with its spec and result, release status, a verdict with any risk note, an anonymous shipment summary, and the names of fields Kestrel keeps private. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["powder_lot"],
        properties: {
          powder_lot: { type: "string", enum: PowderLots.ids(), description: "Powder lot id, such as KP-4471." },
        },
      },
      execute: (args) => PowderLots.publicRecord(args.powder_lot),
    };
  }
}
