// A widget a team's own extension describes, drawn from its description.

import type { ShownView } from "@/api/client";
import { HomeBox } from "@/components/home/box";
import { BlockParts } from "@/components/screen-view";

export function TeamBlock({ view }: Readonly<{ view: ShownView }>) {
  return (
    <HomeBox title={view.name}>
      <div className="border-t border-border-soft">
        <BlockParts view={view} />
      </div>
    </HomeBox>
  );
}
