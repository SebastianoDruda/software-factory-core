// `software-factory time` as the command line knows it: its help, its options
// and what answers it.

import { timeHere } from "./command.ts";

const usage = `software-factory time [--promise <percent>] [--setup <command>] [--again] -- <command>
                                             time a command before and after the card, in turns, three times
                                             each (--setup runs first, untimed; --again times anew)
software-factory time                        the timings kept in this copy`;

type Values = Record<string, string | boolean | undefined>;

const text = (values: Values, name: "promise" | "setup") => {
  const value = values[name];
  return typeof value === "string" ? { [name]: value } : {};
};

export const TIME_COMMAND = {
  usage,
  options: {
    promise: { type: "string" },
    setup: { type: "string" },
    again: { type: "boolean" },
  } as const,
  answer: (
    from: string,
    words: string[],
    out: (line: string) => void,
    values: Values,
  ) =>
    timeHere(
      from,
      {
        words,
        ...text(values, "promise"),
        ...text(values, "setup"),
        again: values.again === true,
      },
      out,
    ),
};
