// Northbar Steel's coil mill certificates. Fictional demo data.
// Pure data and rules, with no page code, so the page, its actions and the action
// bridge share one copy. Fields under "private" never leave this site.

/**
 * Coil records and the read rules that decide what other sites may see.
 */
export class Coils {
  static SPEC = {
    thickness_mm: { min: 1.52, max: 1.68, label: "Thickness (mm)" },
    zinc_coating_g_m2: { min: 275, max: null, label: "Zinc coating, both sides (g/m²)" },
    surface_oil_mg_m2: { min: 300, max: 1200, label: "Surface oil (mg/m²)" },
    yield_strength_mpa: { min: 280, max: 380, label: "Yield strength (MPa)" },
  };

  static RECORDS = [
    {
      coil_id: "NB-88190", grade: "DX52D+Z275", produced: "2026-10-28", passivation: "Chromate-free",
      tests: { thickness_mm: 1.60, zinc_coating_g_m2: 288, surface_oil_mg_m2: 640, yield_strength_mpa: 318 },
      private: { customer: "Ridgeline Enclosures", unit_price_usd_t: 912 },
    },
    {
      coil_id: "NB-88213", grade: "DX52D+Z275", produced: "2026-11-04", passivation: "Chromate-free",
      tests: { thickness_mm: 1.61, zinc_coating_g_m2: 291, surface_oil_mg_m2: 610, yield_strength_mpa: 322 },
      private: { customer: "Ridgeline Enclosures", unit_price_usd_t: 905 },
    },
    {
      coil_id: "NB-88221", grade: "DX52D+Z275", produced: "2026-11-09", passivation: "Chromate-free",
      tests: { thickness_mm: 1.59, zinc_coating_g_m2: 284, surface_oil_mg_m2: 700, yield_strength_mpa: 316 },
      private: { customer: "Ridgeline Enclosures", unit_price_usd_t: 905 },
    },
    {
      coil_id: "NB-88240", grade: "DX52D+Z275", produced: "2026-11-15", passivation: "Chromate-free",
      tests: { thickness_mm: 1.62, zinc_coating_g_m2: 279, surface_oil_mg_m2: 580, yield_strength_mpa: 330 },
      private: { customer: "Harbor Cabinet Works", unit_price_usd_t: 921 },
    },
  ];

  /**
   * The coil ids, for the actions' enums.
   *
   * :return: Every coil id.
   */
  static ids() {
    return Coils.RECORDS.map((record) => record.coil_id);
  }

  /**
   * Check one test value against the spec.
   *
   * :param key: The test name.
   * :param value: The measured value.
   * :return: "ok" or "out of spec".
   */
  static judge(key, value) {
    const spec = Coils.SPEC[key];
    if (!spec) {
      return "ok";
    }
    if (spec.min !== null && value < spec.min) {
      return "out of spec";
    }
    if (spec.max !== null && value > spec.max) {
      return "out of spec";
    }
    return "ok";
  }

  /**
   * The public view of one coil: its certificate, each test judged against the spec,
   * and the names of the fields this site keeps to itself.
   *
   * :param coilId: The coil id.
   * :return: The public record, or ok false with a reason.
   */
  static publicRecord(coilId) {
    const record = Coils.RECORDS.find((item) => item.coil_id === String(coilId || "").trim().toUpperCase());
    if (!record) {
      return { ok: false, reason: `Northbar Steel has no coil ${coilId}. Coil ids look like NB-88213.` };
    }
    const tests = [];
    for (const [key, value] of Object.entries(record.tests)) {
      const spec = Coils.SPEC[key];
      tests.push({ test: spec.label, value, min: spec.min, max: spec.max, result: Coils.judge(key, value) });
    }
    const outOfSpec = tests.filter((test) => test.result !== "ok").map((test) => test.test);
    return {
      ok: true,
      company: "Northbar Steel",
      coil_id: record.coil_id,
      grade: record.grade,
      produced: record.produced,
      passivation: record.passivation,
      tests,
      verdict: outOfSpec.length ? `Out of spec: ${outOfSpec.join(", ")}` : "All mill certificate tests within spec",
      withheld: Object.keys(record.private),
      withheld_note: "Customer names and prices stay with Northbar Steel.",
    };
  }
}
