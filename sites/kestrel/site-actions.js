// Registers Kestrel Powder Co.'s page read with the agent runtime.
import { PowderActions } from "./js/actions.js";

export const registerActions = (actions) => {
  actions.register(PowderActions.powderLot());
};
