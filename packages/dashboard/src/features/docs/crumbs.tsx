// Where a page is in docs/: each folder above it that has an overview can be
// opened from here.

import { Link } from "react-router";

import { addressOf } from "@/lib/docs";

import { useDocsContext } from "./docs-context";

// The overview of the folder the first folders of the path name.
const indexOf = (folders: string[]) => [...folders, "index"].join("/");

export function Crumbs({ path }: Readonly<{ path: string }>) {
  const { pages } = useDocsContext();
  const folders = ["docs", ...path.split("/").slice(0, -1)];
  const file = `${path.split("/").at(-1) ?? ""}.md`;
  return (
    <p
      data-path
      className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-1 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]"
    >
      {folders.map((name, at) => {
        const index = indexOf(folders.slice(1, at + 1));
        const there =
          at > 0 && index !== path && pages.some((one) => one.path === index);
        return (
          <span key={at} className="flex items-center gap-1">
            {there ? (
              <Link
                to={addressOf(index, pages)}
                className="rounded-sm underline-offset-4 hover:text-foreground hover:underline"
              >
                {name}
              </Link>
            ) : (
              name
            )}
            <span aria-hidden>/</span>
          </span>
        );
      })}
      <span className="text-foreground">{file}</span>
    </p>
  );
}
