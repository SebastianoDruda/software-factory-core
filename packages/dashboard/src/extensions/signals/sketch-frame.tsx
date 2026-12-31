// Doodle's sketch of the product, in a frame that runs nothing and reaches
// nothing: it is HTML an AI wrote.

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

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

// One of several to compare: Doodle draws them all for this size
// (skills/guides/plan-ahead.md), and each is shown whole, as wide as its place.
const WIDE = 220;
const HIGH = 150;

export function FittedSketch({
  html,
  alt,
  className,
}: Readonly<{ html: string; alt: string; className?: string }>) {
  const place = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const at = place.current;
    if (!at) return;
    const watcher = new ResizeObserver(() => {
      if (at.clientWidth > 0) setScale(at.clientWidth / WIDE);
    });
    watcher.observe(at);
    return () => {
      watcher.disconnect();
    };
  }, []);
  return (
    <span
      ref={place}
      className={cn("block overflow-hidden bg-panel", className)}
      style={{ aspectRatio: `${String(WIDE)} / ${String(HIGH)}` }}
    >
      <span
        className="pointer-events-none block origin-top-left"
        style={{
          width: WIDE,
          height: HIGH,
          transform: `scale(${String(scale)})`,
        }}
      >
        <SketchFrame
          html={html}
          alt={alt}
          className="block size-full border-0 bg-panel"
        />
      </span>
    </span>
  );
}
