// Northbar Steel page script. Exports the page object that site-actions.js wraps.
import { Coils } from "./js/coils.js";

/**
 * The page: renders the public mill certificates and answers reads for the assistant.
 */
class CoilPage {
  /**
   * Render the certificate table into the page, when there is a page.
   */
  render() {
    const body = typeof document === "undefined" ? null : document.querySelector("#coil-rows");
    if (!body) {
      return;
    }
    body.replaceChildren();
    for (const id of Coils.ids()) {
      const record = Coils.publicRecord(id);
      const row = document.createElement("tr");
      const cells = [
        record.coil_id,
        record.grade,
        record.produced,
        ...record.tests.map((test) => String(test.value)),
        record.passivation,
      ];
      for (const text of cells) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      const verdict = document.createElement("td");
      const pill = document.createElement("span");
      const bad = record.verdict.startsWith("Out");
      pill.className = `pill ${bad ? "suspect" : "ok"}`;
      pill.textContent = bad ? "Out of spec" : "Within spec";
      verdict.append(pill);
      const hidden = document.createElement("td");
      hidden.className = "private";
      hidden.textContent = "kept internal";
      row.append(verdict, hidden);
      body.append(row);
    }
  }

  /**
   * The page's data for the assistant: every public certificate and the spec.
   *
   * :return: The coils and the spec limits.
   */
  getState() {
    return {
      company: "Northbar Steel",
      about: "Hot-dip galvanized steel coil mill. Publishes mill certificates per coil.",
      spec: Coils.SPEC,
      coils: Coils.ids().map((id) => Coils.publicRecord(id)),
      not_shared: "Customer names and prices.",
    };
  }

  /**
   * One coil's public certificate.
   *
   * :param coilId: The coil id.
   * :return: The record, or ok false with a reason.
   */
  getCoil(coilId) {
    return Coils.publicRecord(coilId);
  }
}

export const App = { page: new CoilPage() };

if (typeof document !== "undefined") {
  App.page.render();
}
