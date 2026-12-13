/** The Creator Video Studio scenario, joined per locale for /use-cases/creator-studio. */
import type { Bi } from "~/i18n/config";
import type { FlagshipScenario } from "../types";
import { PAGE } from "./page";
import { SIM_EN } from "./sim-en";
import { SIM_VI } from "./sim-vi";
import { MOCKUPS_EN } from "./mockups-en";
import { MOCKUPS_VI } from "./mockups-vi";
import { TELEMETRY_EN } from "./telemetry-en";
import { TELEMETRY_VI } from "./telemetry-vi";

export const CREATOR_STUDIO: Bi<FlagshipScenario> = {
  en: { page: PAGE.en, sim: SIM_EN, mockups: MOCKUPS_EN, telemetry: TELEMETRY_EN },
  vi: { page: PAGE.vi, sim: SIM_VI, mockups: MOCKUPS_VI, telemetry: TELEMETRY_VI },
};
