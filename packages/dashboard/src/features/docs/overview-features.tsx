// The features along the way from a wish to a release: a column for each
// stage's folder with its kobold, then the other folders.

import { ArrowRight, ChevronDown, Folder } from "lucide-react";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { KoboldHead } from "@/components/kobold-face";
import { Tile } from "@/components/layout/sidebar-links";
import { CARD } from "@/components/page-bits";
import { addressOf } from "@/lib/docs";
import { type DocFolder, treeOf } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { CARDS, Group, SmallCard } from "./cards";
import { useDocsContext } from "./docs-context";
import { BOARD } from "./example";
import { stageOf } from "./stages";

const SHOWN = 5;

function StageRows({ folder }: Readonly<{ folder: DocFolder }>) {
  const t = useTranslation().t;
  const { pages } = useDocsContext();
  const [all, setAll] = useState(false);
  const rows = [
    ...folder.files.map((file, at) => ({
      to: file.path,
      title: file.title,
      folder: false,
      at,
    })),
    ...folder.folders.map((inner) => ({
      to: inner.index ?? inner.files[0]?.path ?? "",
      title: inner.title,
      folder: true,
      at: 0,
    })),
  ];
  const more = folder.files.length - SHOWN;
  return (
    <ul className="grid gap-px p-1.5 text-[13px]">
      {rows
        .filter((row) => all || row.folder || row.at < SHOWN)
        .map((row) => (
          <li key={row.to}>
            <Link
              to={addressOf(row.to, pages)}
              className="flex gap-1.5 rounded-md px-2 py-1.5 leading-snug break-words hover:bg-accent"
            >
              {row.folder && (
                <Folder
                  aria-hidden
                  className="mt-0.5 size-3.5 flex-none text-docs"
                />
              )}
              {row.title}
            </Link>
          </li>
        ))}
      {more > 0 && !all && (
        <li>
          <button
            type="button"
            onClick={() => {
              setAll(true);
            }}
            className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-muted-foreground hover:bg-accent"
          >
            <ChevronDown aria-hidden className="size-3.5" />
            {t("docs.more", { count: more })}
          </button>
        </li>
      )}
    </ul>
  );
}

function Stage({ folder }: Readonly<{ folder: DocFolder }>) {
  const { pages, stages } = useDocsContext();
  const stage = stageOf(folder, stages);
  const about = pages.find((page) => page.path === folder.index)?.about;
  return (
    <section className={cn(CARD, "grid min-w-0 content-start")}>
      <div
        className={cn(
          BOARD,
          "grid justify-items-center gap-2 px-3 pt-4 pb-3 text-center",
        )}
      >
        {stage?.kobold && (
          <KoboldHead
            size={40}
            hat={stage.kobold.hat}
            color={stage.kobold.color}
          />
        )}
        <h2 className="flex items-center gap-2 text-[13px] font-semibold [&_svg]:size-3.5">
          {stage?.look && (
            <Tile color={stage.look.color}>{stage.look.icon}</Tile>
          )}
          {folder.title}
        </h2>
        <p className="min-h-12 text-xs break-words text-muted-foreground">
          {about}
        </p>
      </div>
      <StageRows folder={folder} />
    </section>
  );
}

export function Features() {
  const { pages, stages } = useDocsContext();
  const root = treeOf("features", pages);
  const row = root.folders.filter((folder) => stageOf(folder, stages));
  const rest = root.folders.filter((folder) => !stageOf(folder, stages));
  return (
    <div className="grid gap-9">
      {row.length > 0 && (
        <div className="grid items-start gap-x-1 gap-y-4 xl:grid-flow-col xl:auto-cols-[minmax(0,1fr)_auto]">
          {row.map((folder, at) => (
            <Fragment key={folder.path}>
              {at > 0 && (
                <ArrowRight
                  aria-hidden
                  className="mt-16 size-3 text-arrow max-xl:mt-0 max-xl:rotate-90 max-xl:justify-self-center"
                />
              )}
              <Stage folder={folder} />
            </Fragment>
          ))}
        </div>
      )}
      {rest.map((folder) => (
        <Group key={folder.path} title={folder.title}>
          <div className={CARDS}>
            {folder.files.map((file) => (
              <SmallCard
                key={file.path}
                to={addressOf(file.path, pages)}
                title={file.title}
                about={
                  pages.find((page) => page.path === file.path)?.about ?? ""
                }
              />
            ))}
          </div>
        </Group>
      ))}
    </div>
  );
}
