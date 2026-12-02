// Registers Brightcoat Finishing's page reads with the agent runtime.
import { CoatActions } from "./js/actions.js";

export const registerActions = (actions) => {
  actions.register(CoatActions.coatLot());
  actions.register(CoatActions.byPowder());
};
