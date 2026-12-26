// How it is built: the core and what plugs into it, when the index says what
// the core is, then each folder's pages.

import { Link } from "react-router";

import { Tile } from "@/components/layout/sidebar-links";
import { CARD } from "@/components/page-bits";
import { addressOf } from "@/lib/docs";
import { treeOf } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { useDocsContext } from "./docs-context";
import { BOARD } from "./example";
import { Cards, type OverviewProps } from "./overview-lists";
import { stageOf } from "./stages";

// The index's paragraph that starts "**The core**": its words after it.
const coreIn = (markdown: string) =>
  /^\*\*(The core)\*\*:?[ \t]*((?:.+\n?)+)/m.exec(markdown);

function Plugged({ name, words }: Readonly<{ name: string; words: string }>) {
  const { pages, stages } = useDocsContext();
  const plugs = treeOf("features", pages).folders.flatMap((folder) => {
    const stage = stageOf(folder, stages);
    return stage ? [{ folder, stage }] : [];
  });
  const how = pages.find((page) => page.path.endsWith("how-kobble-is-built"));
  const picture = (
    <>
      <div className="grid w-full max-w-[720px] grid-cols-5 gap-2 sm:gap-4">
        {plugs.map(({ folder, stage }) => (
          <div key={folder.path} className="grid min-w-0 justify-items-center">
            <span className="grid w-full justify-items-center gap-1.5 rounded-xl bg-card px-1 py-3 text-xs font-medium shadow-card [&_svg]:size-3.5">
              {stage.look && (
                <Tile color={stage.look.color}>{stage.look.icon}</Tile>
              )}
              <span className="max-sm:sr-only">{folder.title}</span>
            </span>
            <span className="h-5 w-3.5 rounded-b-sm bg-stopped" />
          </div>
        ))}
      </div>
      <div className="grid w-full max-w-[720px] justify-items-center gap-1 rounded-xl bg-primary px-4 py-4 text-center text-[13px] text-primary-foreground">
        <b className="font-semibold">{name}</b>
        <span className="text-xs opacity-75">{words}</span>
      </div>
    </>
  );
  const box = cn(CARD, BOARD, "grid justify-items-center px-4 py-7");
  return how ? (
    <Link
      to={addressOf(how.path, pages)}
      aria-label={how.title}
      className={cn(box, "transition-shadow hover:shadow-lift")}
    >
      {picture}
    </Link>
  ) : (
    <div className={box}>{picture}</div>
  );
}

export function Built(props: OverviewProps) {
  const core = coreIn(props.markdown);
  return (
    <div className="grid gap-8">
      {core && (
        <Plugged
          name={core[1] ?? ""}
          words={(core[2] ?? "").replaceAll(/\s+/g, " ").trim()}
        />
      )}
      <Cards {...props} />
    </div>
  );
}
