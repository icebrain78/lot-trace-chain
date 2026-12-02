// Kestrel Powder Co.'s powder lot certificates of analysis. Fictional demo data.
// Pure data and rules, shared by the page, its actions and the action bridge.
// Fields under "private" never leave this site.

export class PowderLots {
  static PRODUCT = {
    code: "KP-PE70",
    name: "Polyester outdoor powder, HAA cured, RAL 7035 fine texture",
    cure_schedule: "10 min at 190 °C part metal temperature (or 15 min at 180 °C)",
  };

  static SPEC = {
    haa_curing_agent_pct: { min: 4.6, max: 5.4, label: "HAA curing agent content (%)" },
    gel_time_s: { min: 120, max: 180, label: "Gel time at 180 °C (s)" },
    particle_d50_um: { min: 35, max: 45, label: "Particle size D50 (µm)" },
    gloss_60: { min: 25, max: 35, label: "Gloss at 60°" },
  };

  static RECORDS = [
    {
      powder_lot: "KP-4466", made: "2026-10-30",
      coa: { haa_curing_agent_pct: 5.0, gel_time_s: 151, particle_d50_um: 39, gloss_60: 30 },
      release: "Released",
      shipments: [{ customer_code: "C-07", kg: 300 }, { customer_code: "C-12", kg: 200 }],
      private: { customers: { "C-07": "Brightcoat Finishing", "C-12": "Lakeside Coaters" }, price_usd_kg: 7.4 },
    },
    {
      powder_lot: "KP-4471", made: "2026-11-05",
      coa: { haa_curing_agent_pct: 4.1, gel_time_s: 214, particle_d50_um: 40, gloss_60: 31 },
      release: "Released under concession CN-0917",
      shipments: [{ customer_code: "C-07", kg: 600 }, { customer_code: "C-19", kg: 250 }],
      private: {
        customers: { "C-07": "Brightcoat Finishing", "C-19": "Pinecrest Powder Coating" },
        price_usd_kg: 7.4,
        concession_reason: "Line 3 dosing pump calibration drift; released on delivery pressure",
      },
    },
    {
      powder_lot: "KP-4480", made: "2026-11-13",
      coa: { haa_curing_agent_pct: 5.1, gel_time_s: 146, particle_d50_um: 38, gloss_60: 29 },
      release: "Released",
      shipments: [{ customer_code: "C-07", kg: 450 }],
      private: { customers: { "C-07": "Brightcoat Finishing" }, price_usd_kg: 7.4 },
    },
  ];

  static ids() {
    return PowderLots.RECORDS.map((record) => record.powder_lot);
  }

  static judge(key, value) {
    const spec = PowderLots.SPEC[key];
    if ((spec.min !== null && value < spec.min) || (spec.max !== null && value > spec.max)) {
      return "out of spec";
    }
    return "ok";
  }

  /**
   * The public certificate of one powder lot, its release status and an anonymous
   * shipment summary, with the names of the fields kept private.
   *
   * :param lotId: The powder lot id.
   * :return: The record, or ok false with a reason.
   */
  static publicRecord(lotId) {
    const wanted = String(lotId || "").trim().toUpperCase();
    const record = PowderLots.RECORDS.find((item) => item.powder_lot === wanted);
    if (!record) {
      return { ok: false, reason: `Kestrel Powder Co. has no powder lot ${lotId}. Powder lot ids look like KP-4471.` };
    }
    const coa = Object.entries(record.coa).map(([key, value]) => ({
      test: PowderLots.SPEC[key].label,
      value,
      min: PowderLots.SPEC[key].min,
      max: PowderLots.SPEC[key].max,
      result: PowderLots.judge(key, value),
    }));
    const bad = coa.filter((test) => test.result !== "ok").map((test) => test.test);
    const total = record.shipments.reduce((sum, item) => sum + item.kg, 0);
    return {
      ok: true,
      company: "Kestrel Powder Co.",
      powder_lot: record.powder_lot,
      product: PowderLots.PRODUCT,
      made: record.made,
      release: record.release,
      certificate: coa,
      verdict: bad.length ? `Out of spec: ${bad.join(", ")}` : "All certificate values within spec",
      risk_note: bad.length
        ? "Low curing agent and a long gel time mean the film can stay under-cured at the standard schedule: weaker crosslinking, poor solvent and humidity resistance, blistering outdoors."
        : "",
      shipments: {
        total_kg: total,
        customers: record.shipments.length,
        by_customer_code: record.shipments,
      },
      withheld: Object.keys(record.private),
      withheld_note: "Customer names behind the codes, prices and internal concession reasons stay with Kestrel. Kestrel contacts its other customers itself.",
    };
  }
}
