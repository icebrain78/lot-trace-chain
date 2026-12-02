// The read Kestrel Powder Co. shares with other agent sites, through its action bridge.
// It runs in a hidden frame on this site's origin and returns only public fields.
import { PowderActions } from "../js/actions.js";
import { SiteConfig } from "../js/config.js";

export const registerActions = (actions) => {
  actions.register({
    ...PowderActions.powderLot(),
    availability: "bridge",
    callerOrigins: SiteConfig.TRACE_CALLERS,
  });
};
