// The reads Brightcoat Finishing shares with other agent sites, through its action
// bridge. Each runs in a hidden frame on this site's origin and returns only public
// fields. Only the manufacturer that runs the trace may call them.
import { CoatActions } from "../js/actions.js";
import { SiteConfig } from "../js/config.js";

function shared(definition) {
  return { ...definition, availability: "bridge", callerOrigins: SiteConfig.TRACE_CALLERS };
}

export const registerActions = (actions) => {
  actions.register(shared(CoatActions.coatLot()));
  actions.register(shared(CoatActions.byPowder()));
};
