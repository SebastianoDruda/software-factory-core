// One page of the docs, read. A design page starts with the field for a
// change to it and says where its component is used.

import { shortTitle } from "@/lib/docs-tree";
import { readable } from "@/lib/docs";

import { DocPage } from "./doc-page";
import { useDocsContext } from "./docs-context";
import { PageText } from "./page-text";
import { UsedIn } from "./used-in";

export function Reading({ path }: Readonly<{ path: string }>) {
  const { pages, made, drawn, ask } = useDocsContext();
  const page = pages.find((one) => one.path === path);
  if (!page) return null;
  const design = page.part === "design";
  const title = design ? shortTitle(page) : page.title;
  const usage = drawn ? made.usage[path] : undefined;
  return (
    <DocPage path={path} title={title} about={page.use ?? page.about}>
      {(markdown) => (
        <div className="grid min-w-0 gap-6">
          {design && ask?.({ path, title })}
          <PageText from={path} text={readable(markdown)} />
          {usage && <UsedIn usage={usage} />}
        </div>
      )}
    </DocPage>
  );
}
