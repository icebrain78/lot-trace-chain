// Ridgeline Enclosures' internal quality records. Fictional demo data.
import { SiteConfig } from "./config.js";

// Pure data and rules, with no page code. Fields marked private stay on this page:
// the trace sends suppliers only lot ids.

export class Records {
  static CLAIM = {
    claim_id: "CL-2412-07",
    received: "2026-12-01",
    product: "RX-600 outdoor control enclosure, RAL 7035 powder coat",
    lot: "RE-24-1187",
    symptom: "Blistering and peeling on roof and door panels after 3 weeks at a coastal site. 4 of 40 installed units returned.",
    private: {
      customer: "Seabright Water Treatment Plant",
      order_value_usd: 186000,
      contact: "plant maintenance manager",
    },
  };

  static INTERNAL_TESTS = [
    { test: "MEK solvent rub, retained panel from RE-24-1187", result: "Film softened after 18 double rubs (target: no softening at 50)", indicates: "under-cure" },
    { test: "Cross-hatch adhesion, returned unit", result: "ISO 2409 class 3 (target: class 0–1)", indicates: "adhesion loss" },
    { test: "Neutral salt spray 240 h, retained panel", result: "Blisters size 6, density F (target: none)", indicates: "poor corrosion protection" },
  ];

  /** Our production lots: the coil each was formed from and the coat lot it came back as. */
  static LOTS = [
    { lot: "RE-24-1179", model: "RX-600", made: "2026-11-08", coil: "NB-88190", coat_lot: "BC-1199", qty: 140, shipped: 140, in_stock: 0 },
    { lot: "RE-24-1187", model: "RX-600", made: "2026-11-13", coil: "NB-88213", coat_lot: "BC-1207", qty: 160, shipped: 160, in_stock: 0 },
    { lot: "RE-24-1192", model: "RX-450", made: "2026-11-15", coil: "NB-88213", coat_lot: "BC-1211", qty: 120, shipped: 120, in_stock: 0 },
    { lot: "RE-24-1196", model: "RX-600", made: "2026-11-18", coil: "NB-88221", coat_lot: "BC-1215", qty: 150, shipped: 90, in_stock: 60 },
    { lot: "RE-24-1201", model: "RX-450", made: "2026-11-21", coil: "NB-88221", coat_lot: "BC-1219", qty: 130, shipped: 0, in_stock: 130 },
    { lot: "RE-24-1203", model: "RX-300", made: "2026-11-22", coil: "NB-88221", coat_lot: "BC-1220", qty: 110, shipped: 0, in_stock: 110 },
  ];

  static SUPPLIERS = {
    northbar: { company: "Northbar Steel", supplies: "galvanized steel coil", lot_prefix: "NB-", link: `${SiteConfig.NORTHBAR}/` },
    brightcoat: { company: "Brightcoat Finishing", supplies: "powder coating of our formed parts", lot_prefix: "BC-", link: `${SiteConfig.BRIGHTCOAT}/` },
    kestrel: { company: "Kestrel Powder Co.", supplies: "powder (bought by Brightcoat)", lot_prefix: "KP-", link: `${SiteConfig.KESTREL}/` },
  };

  static lotIds() {
    return Records.LOTS.map((item) => item.lot);
  }

  static coatLotIds() {
    return Records.LOTS.map((item) => item.coat_lot);
  }

  /**
   * Our lots that came back from any of the given coat lots, and the coat lots that are
   * not ours (another customer of the coater).
   *
   * :param coatLots: Coat lot ids.
   * :return: {ours, notOurs}
   */
  static lotsForCoatLots(coatLots) {
    const wanted = new Set(coatLots.map((id) => String(id).trim().toUpperCase()));
    const ours = Records.LOTS.filter((item) => wanted.has(item.coat_lot));
    const known = new Set(ours.map((item) => item.coat_lot));
    const notOurs = [...wanted].filter((id) => !known.has(id));
    return { ours, notOurs };
  }
}
