// Whether clear bugs go to Bolt by themselves: off until somebody switches it
// on, and each computer's own choice for this project, as its signals and its
// AI are (settings/, never in git).

import {
  PERSONAL_FILE,
  readGroup,
  saveGroup,
  type SettingGroup,
} from "@software-factory/core";

const KEY = "FACTORY_BUGS_BY_THEMSELVES";

export const bugSettings: SettingGroup = {
  id: "bugs-by-themselves",
  name: "Clear bugs",
  about:
    "Whether a clear bug goes to Bolt without anybody pressing, once Sieve has seen it happen.",
  file: PERSONAL_FILE,
  usedBy: [],
  fields: [
    {
      key: KEY,
      label: "Let clear bugs go to Bolt by themselves",
      help: "Off (the standard): a person presses for each. On: Sieve tries each clear bug out, and one it saw happen is planned and goes to Bolt.",
      kind: "choice",
      default: "off",
      choices: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
      ],
    },
  ],
};

export const bugsGoByThemselves = (factory: string): boolean =>
  readGroup(bugSettings, factory)[KEY] === "on";

export function chooseBugsByThemselves(factory: string, on: boolean): void {
  saveGroup(bugSettings, factory, { [KEY]: on ? "on" : "off" });
}
