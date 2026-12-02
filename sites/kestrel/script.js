// Kestrel Powder Co. page script. Exports the page object that site-actions.js wraps.
import { PowderLots } from "./js/powder-lots.js";

class PowderPage {
  render() {
    const body = typeof document === "undefined" ? null : document.querySelector("#powder-rows");
    if (!body) {
      return;
    }
    body.replaceChildren();
    for (const id of PowderLots.ids()) {
      const record = PowderLots.publicRecord(id);
      const row = document.createElement("tr");
      const first = [record.powder_lot, record.made];
      for (const text of first) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      for (const test of record.certificate) {
        const cell = document.createElement("td");
        cell.textContent = String(test.value);
        if (test.result !== "ok") {
          cell.className = "out-of-spec";
        }
        row.append(cell);
      }
      const release = document.createElement("td");
      release.textContent = record.release;
      const verdict = document.createElement("td");
      const pill = document.createElement("span");
      const bad = record.verdict.startsWith("Out");
      pill.className = `pill ${bad ? "suspect" : "ok"}`;
      pill.textContent = bad ? "Out of spec" : "Within spec";
      verdict.append(pill);
      const shipped = document.createElement("td");
      shipped.textContent = `${record.shipments.total_kg} kg to ${record.shipments.customers} customer(s)`;
      const hidden = document.createElement("td");
      hidden.className = "private";
      hidden.textContent = "kept internal";
      row.append(release, verdict, shipped, hidden);
      body.append(row);
    }
  }

  getState() {
    return {
      company: "Kestrel Powder Co.",
      about: "Powder coating manufacturer. Publishes a certificate of analysis per powder lot.",
      product: PowderLots.PRODUCT,
      spec: PowderLots.SPEC,
      powder_lots: PowderLots.ids().map((id) => PowderLots.publicRecord(id)),
      not_shared: "Customer names, prices and internal concession reasons.",
    };
  }

  getPowderLot(lotId) {
    return PowderLots.publicRecord(lotId);
  }
}

export const App = { page: new PowderPage() };

if (typeof document !== "undefined") {
  App.page.render();
}
