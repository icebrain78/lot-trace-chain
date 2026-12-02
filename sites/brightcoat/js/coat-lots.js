// Brightcoat Finishing's powder-coating lot records. Fictional demo data.
// Pure data and rules, shared by the page, its actions and the action bridge.
// Fields under "private" never leave this site.

export class CoatLots {
  static SPEC = {
    pretreat_conductivity_us_cm: { min: null, max: 50, label: "Final rinse conductivity (µS/cm)" },
    cure_temp_c: { min: 185, max: 200, label: "Part metal temperature (°C)" },
    cure_time_min: { min: 10, max: 15, label: "Time at temperature (min)" },
    film_avg_um: { min: 60, max: 100, label: "Film thickness, average (µm)" },
    adhesion_class: { min: null, max: 1, label: "Cross-hatch adhesion, ISO 2409 class" },
  };

  static RECORDS = [
    {
      coat_lot: "BC-1199", coated: "2026-11-06", powder_lot: "KP-4466", line: "Line 2",
      tests: { pretreat_conductivity_us_cm: 22, cure_temp_c: 191, cure_time_min: 11, film_avg_um: 76, adhesion_class: 0 },
      private: { customer: "Ridgeline Enclosures", parts: 140, unit_price_usd: 6.1 },
    },
    {
      coat_lot: "BC-1203", coated: "2026-11-10", powder_lot: "KP-4471", line: "Line 1",
      tests: { pretreat_conductivity_us_cm: 25, cure_temp_c: 192, cure_time_min: 10, film_avg_um: 81, adhesion_class: 0 },
      private: { customer: "Harbor Cabinet Works", parts: 90, unit_price_usd: 5.8 },
    },
    {
      coat_lot: "BC-1207", coated: "2026-11-12", powder_lot: "KP-4471", line: "Line 2",
      tests: { pretreat_conductivity_us_cm: 24, cure_temp_c: 190, cure_time_min: 10, film_avg_um: 78, adhesion_class: 0 },
      private: { customer: "Ridgeline Enclosures", parts: 160, unit_price_usd: 6.1 },
    },
    {
      coat_lot: "BC-1211", coated: "2026-11-14", powder_lot: "KP-4471", line: "Line 2",
      tests: { pretreat_conductivity_us_cm: 21, cure_temp_c: 191, cure_time_min: 10, film_avg_um: 74, adhesion_class: 0 },
      private: { customer: "Ridgeline Enclosures", parts: 120, unit_price_usd: 6.1 },
    },
    {
      coat_lot: "BC-1215", coated: "2026-11-17", powder_lot: "KP-4471", line: "Line 1",
      tests: { pretreat_conductivity_us_cm: 27, cure_temp_c: 190, cure_time_min: 11, film_avg_um: 80, adhesion_class: 1 },
      private: { customer: "Ridgeline Enclosures", parts: 150, unit_price_usd: 6.1 },
    },
    {
      coat_lot: "BC-1219", coated: "2026-11-20", powder_lot: "KP-4480", line: "Line 2",
      tests: { pretreat_conductivity_us_cm: 23, cure_temp_c: 192, cure_time_min: 11, film_avg_um: 79, adhesion_class: 0 },
      private: { customer: "Ridgeline Enclosures", parts: 130, unit_price_usd: 6.1 },
    },
    {
      coat_lot: "BC-1220", coated: "2026-11-21", powder_lot: "KP-4480", line: "Line 1",
      tests: { pretreat_conductivity_us_cm: 20, cure_temp_c: 191, cure_time_min: 10, film_avg_um: 77, adhesion_class: 0 },
      private: { customer: "Ridgeline Enclosures", parts: 110, unit_price_usd: 6.1 },
    },
  ];

  static ids() {
    return CoatLots.RECORDS.map((record) => record.coat_lot);
  }

  static powderLots() {
    return [...new Set(CoatLots.RECORDS.map((record) => record.powder_lot))];
  }

  static normalize(value) {
    return String(value || "").trim().toUpperCase();
  }

  static judge(key, value) {
    const spec = CoatLots.SPEC[key];
    if (!spec) {
      return "ok";
    }
    if ((spec.min !== null && value < spec.min) || (spec.max !== null && value > spec.max)) {
      return "out of spec";
    }
    return "ok";
  }

  /**
   * The public view of one coat lot: process records judged against the process window,
   * the powder lot used, and the names of the fields kept private.
   *
   * :param lotId: The coat lot id.
   * :return: The record, or ok false with a reason.
   */
  static publicRecord(lotId) {
    const record = CoatLots.RECORDS.find((item) => item.coat_lot === CoatLots.normalize(lotId));
    if (!record) {
      return { ok: false, reason: `Brightcoat Finishing has no coat lot ${lotId}. Coat lot ids look like BC-1207.` };
    }
    const tests = Object.entries(record.tests).map(([key, value]) => ({
      test: CoatLots.SPEC[key].label,
      value,
      min: CoatLots.SPEC[key].min,
      max: CoatLots.SPEC[key].max,
      result: CoatLots.judge(key, value),
    }));
    const bad = tests.filter((test) => test.result !== "ok").map((test) => test.test);
    return {
      ok: true,
      company: "Brightcoat Finishing",
      coat_lot: record.coat_lot,
      coated: record.coated,
      line: record.line,
      powder_lot: record.powder_lot,
      powder_supplier: "Kestrel Powder Co.",
      process: tests,
      verdict: bad.length ? `Process out of window: ${bad.join(", ")}` : "Pretreatment, cure and film all within the process window",
      withheld: Object.keys(record.private),
      withheld_note: "Customer names, part counts and prices stay with Brightcoat Finishing.",
    };
  }

  /**
   * Every coat lot that used one powder lot, for a forward trace. Customers stay private:
   * each lot is listed by id and date only.
   *
   * :param powderLot: The powder lot id.
   * :return: The coat lots, or ok false with a reason.
   */
  static lotsByPowder(powderLot) {
    const wanted = CoatLots.normalize(powderLot);
    const lots = CoatLots.RECORDS.filter((record) => record.powder_lot === wanted);
    if (!lots.length) {
      return { ok: false, reason: `Brightcoat used no powder lot ${powderLot}. Known powder lots: ${CoatLots.powderLots().join(", ")}.` };
    }
    return {
      ok: true,
      company: "Brightcoat Finishing",
      powder_lot: wanted,
      coat_lots: lots.map((record) => ({ coat_lot: record.coat_lot, coated: record.coated, line: record.line })),
      withheld: ["customer", "parts", "unit_price_usd"],
      withheld_note: "Which customer each lot went to stays with Brightcoat. Each customer matches the coat lot ids against its own receiving records.",
    };
  }
}
