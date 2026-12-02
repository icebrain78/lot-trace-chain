// Written by tools/configure.mjs. The origins of the four Lot Trace Chain sites.
export class SiteConfig {
  static RIDGELINE = "https://ridgeline-enclosures.pages.dev";
  static BRIGHTCOAT = "https://brightcoat-finishing.pages.dev";
  static KESTREL = "https://kestrel-powder.pages.dev";
  static NORTHBAR = "https://northbar-steel.pages.dev";
  /**
   * The pages allowed to read the suppliers' shared lot records: the manufacturer that
   * runs the trace. Every supplier's bridge checks the page the visitor is on.
   */
  static TRACE_CALLERS = ["https://ridgeline-enclosures.pages.dev"];
}
