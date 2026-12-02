// Brightcoat Finishing page script. Exports the page object that site-actions.js wraps.
import { CoatLots } from "./js/coat-lots.js";

class CoatPage {
  render() {
    const body = typeof document === "undefined" ? null : document.querySelector("#coat-rows");
    if (!body) {
      return;
    }
    body.replaceChildren();
    for (const id of CoatLots.ids()) {
      const record = CoatLots.publicRecord(id);
      const row = document.createElement("tr");
      const cells = [record.coat_lot, record.coated, record.line, record.powder_lot,
        ...record.process.map((test) => String(test.value))];
      for (const text of cells) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      const verdict = document.createElement("td");
      const pill = document.createElement("span");
      const bad = record.verdict.startsWith("Process out");
      pill.className = `pill ${bad ? "suspect" : "ok"}`;
      pill.textContent = bad ? "Out of window" : "In window";
      verdict.append(pill);
      const hidden = document.createElement("td");
      hidden.className = "private";
      hidden.textContent = "kept internal";
      row.append(verdict, hidden);
      body.append(row);
    }
  }

  getState() {
    return {
      company: "Brightcoat Finishing",
      about: "Contract powder-coating shop: zinc phosphate pretreatment, two cure ovens. Publishes process records per coat lot.",
      process_window: CoatLots.SPEC,
      coat_lots: CoatLots.ids().map((id) => CoatLots.publicRecord(id)),
      not_shared: "Customer names, part counts and prices.",
    };
  }

  getCoatLot(lotId) {
    return CoatLots.publicRecord(lotId);
  }

  findCoatLotsByPowder(powderLot) {
    return CoatLots.lotsByPowder(powderLot);
  }
}

export const App = { page: new CoatPage() };

if (typeof document !== "undefined") {
  App.page.render();
}
