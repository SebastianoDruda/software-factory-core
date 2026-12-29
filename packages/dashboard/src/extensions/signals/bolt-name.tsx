// Bolt's name with his face: the name never stands without it. In translated
// words it goes in as <bolt>Bolt</bolt>.

import type { ReactNode } from "react";

import { KoboldFaceOf } from "./sieve-bits";

export function BoltName({ children }: Readonly<{ children?: ReactNode }>) {
  return (
    <span className="whitespace-nowrap">
      <span aria-hidden className="mr-0.5 inline-block align-[-0.3em]">
        <KoboldFaceOf who="builder" size={20} />
      </span>
      {children}
    </span>
  );
}
