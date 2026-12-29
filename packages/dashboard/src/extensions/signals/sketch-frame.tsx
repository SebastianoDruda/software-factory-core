// Doodle's sketch of the product, in a frame that runs nothing and reaches
// nothing: it is HTML an AI wrote.

import { useTranslation } from "react-i18next";

const POLICY =
  "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:";

const documentOf = (html: string): string =>
  `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${POLICY}"><style>html,body{margin:0;padding:0;font:14px system-ui,sans-serif;color:#101522;overflow:hidden}*{box-sizing:border-box}</style>${html}`;

export function SketchFrame({
  html,
  alt,
  className,
}: Readonly<{ html: string; alt: string; className?: string }>) {
  const t = useTranslation().t;
  return (
    <iframe
      title={t("signals.plan.picture", { about: alt })}
      sandbox=""
      tabIndex={-1}
      srcDoc={documentOf(html)}
      className={className}
    />
  );
}
