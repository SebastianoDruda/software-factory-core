// A page's text drawn: headings and words as they are, and each example
// block as the real thing.

import { blocksOf, type Example } from "@/lib/docs-blocks";
import { cn } from "@/lib/utils";

import { ExampleCard } from "./example";
import { Prose } from "./prose";

function Row({ examples }: Readonly<{ examples: Example[] }>) {
  const live = examples[0]?.kind === "live";
  const three =
    examples.length === 3 && examples.every((one) => one.kind === "example");
  return (
    <div
      className={cn(
        "grid min-w-0 gap-3",
        !live && "sm:grid-cols-2",
        three && "min-[1400px]:grid-cols-3",
      )}
    >
      {examples.map((example) => (
        <ExampleCard key={example.words + example.code} example={example} />
      ))}
    </div>
  );
}

export function PageText({
  from,
  text,
}: Readonly<{ from: string; text: string }>) {
  return (
    <div className="grid min-w-0 gap-4">
      {blocksOf(text).map((block, at) =>
        "text" in block ? (
          <Prose key={at} from={from} text={block.text} />
        ) : (
          <Row key={at} examples={block.examples} />
        ),
      )}
    </div>
  );
}
