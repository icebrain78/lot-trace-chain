// Written by tools/configure.mjs. The origins of the four Lot Trace Chain sites.
export class SiteConfig {
  static RIDGELINE = "{{RIDGELINE}}";
  static BRIGHTCOAT = "{{BRIGHTCOAT}}";
  static KESTREL = "{{KESTREL}}";
  static NORTHBAR = "{{NORTHBAR}}";
  /**
   * The pages allowed to read the suppliers' shared lot records: the manufacturer that
   * runs the trace. Every supplier's bridge checks the page the visitor is on.
   */
  static TRACE_CALLERS = ["{{RIDGELINE}}"];
}
