// The open part's folder: its folders and pages by their titles. A folder is
// a page too: its name opens its overview, the arrow only opens or folds it.
// The tree stands still while pages are opened; no folder closes by itself.

import { ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { DocPart } from "@/api/schemas/docs";
import { addressOf } from "@/lib/docs";
import { type DocFile, type DocFolder, pagesIn } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { useDocsContext } from "./docs-context";

const ROW =
  "flex min-h-8 w-full min-w-0 items-center gap-1.5 rounded-md py-1 pr-2 text-left text-[13px] leading-[18px]";
const ON =
  "bg-card font-medium text-foreground shadow-[0_1px_3px_rgb(20_24_36/0.1)]";

export type Tree = {
  part: DocPart;
  current: string | null;
  open: ReadonlySet<string>;
  toggle: (path: string, on?: boolean) => void;
  onGo: () => void;
};

function FileRow({
  file,
  depth,
  tree,
}: Readonly<{ file: DocFile; depth: number; tree: Tree }>) {
  const { pages } = useDocsContext();
  const here = tree.current === file.path;
  return (
    <li className="min-w-0">
      <Link
        to={addressOf(file.path, pages)}
        onClick={tree.onGo}
        title={`${file.title}\ndocs/${file.path}.md`}
        aria-current={here ? "page" : undefined}
        className={cn(
          ROW,
          "text-muted-foreground hover:bg-hover hover:text-foreground",
          here && ON,
          here && "hover:bg-card",
        )}
        style={{ paddingLeft: 22 + depth * 14 }}
      >
        <FileText
          aria-hidden
          className="size-3.5 flex-none text-muted-foreground"
        />
        <span
          className={cn("min-w-0", tree.part === "decisions" && "truncate")}
        >
          {file.title}
        </span>
      </Link>
    </li>
  );
}

function FolderName({
  folder,
  on,
}: Readonly<{ folder: DocFolder; on: boolean }>) {
  const Icon = on ? FolderOpen : Folder;
  return (
    <>
      <Icon aria-hidden className="size-3.5 flex-none text-docs" />
      <span className="min-w-0 flex-1">{folder.title}</span>
      <span className="flex-none text-[11px] font-normal text-muted-foreground tabular-nums">
        {pagesIn(folder)}
      </span>
    </>
  );
}

function FolderRow({
  folder,
  depth,
  tree,
}: Readonly<{ folder: DocFolder; depth: number; tree: Tree }>) {
  const t = useTranslation().t;
  const { pages } = useDocsContext();
  const on = tree.open.has(folder.path);
  const here = folder.index !== null && tree.current === folder.index;
  const name = <FolderName folder={folder} on={on} />;
  const title = `docs/${folder.path}/`;
  return (
    <li className="min-w-0">
      <div
        className={cn(
          "flex items-center rounded-md hover:bg-hover",
          here && ON,
          here && "hover:bg-card",
        )}
        style={{ paddingLeft: 2 + depth * 14 }}
      >
        <button
          type="button"
          aria-expanded={on}
          aria-label={t(on ? "docs.fold" : "docs.unfold", {
            name: folder.title,
          })}
          onClick={() => {
            tree.toggle(folder.path);
          }}
          className="grid h-8 w-5 flex-none place-items-center rounded-md text-muted-foreground hover:text-foreground"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              "size-3.5 transition-transform duration-150",
              on && "rotate-90",
            )}
          />
        </button>
        {folder.index ? (
          <Link
            to={addressOf(folder.index, pages)}
            aria-current={here ? "page" : undefined}
            title={title}
            onClick={() => {
              tree.toggle(folder.path, here ? !on : true);
              tree.onGo();
            }}
            className={cn(ROW, "font-medium")}
          >
            {name}
          </Link>
        ) : (
          <button
            type="button"
            title={title}
            onClick={() => {
              tree.toggle(folder.path);
            }}
            className={cn(ROW, "font-medium")}
          >
            {name}
          </button>
        )}
      </div>
      {on && <Rows folder={folder} depth={depth + 1} tree={tree} />}
    </li>
  );
}

export function Rows({
  folder,
  depth,
  tree,
}: Readonly<{ folder: DocFolder; depth: number; tree: Tree }>) {
  return (
    <ul className="relative grid gap-px">
      {depth > 0 && (
        <li
          aria-hidden
          className="absolute inset-y-0 w-px bg-line-soft"
          style={{ left: depth * 14 - 2 }}
        />
      )}
      {folder.files.map((file) => (
        <FileRow key={file.path} file={file} depth={depth} tree={tree} />
      ))}
      {folder.folders.map((inner) => (
        <FolderRow key={inner.path} folder={inner} depth={depth} tree={tree} />
      ))}
    </ul>
  );
}
