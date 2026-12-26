// The headings of the page that is open; the one being read is marked.

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { cn } from "@/lib/utils";

export function goToHeading(id: string): void {
  const heading = document.getElementById(id);
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  heading.scrollIntoView({ behavior: still ? "auto" : "smooth" });
}

type Head = { id: string; words: string; deep: boolean };

// `of` says when the page's text is another one.
function useHeadings(of: string) {
  const [heads, setHeads] = useState<Head[]>([]);
  const [now, setNow] = useState("");
  useEffect(() => {
    const all = [
      ...document.querySelectorAll<HTMLElement>(
        "[data-doc] h2[id], [data-doc] h3[id]",
      ),
    ];
    const see = () => {
      const end =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;
      const passed = all.filter((one) => one.getBoundingClientRect().top < 120);
      setNow((end ? all.at(-1) : (passed.at(-1) ?? all[0]))?.id ?? "");
    };
    const first = requestAnimationFrame(() => {
      setHeads(
        all.map((one) => ({
          id: one.id,
          words: one.textContent,
          deep: one.tagName === "H3",
        })),
      );
      see();
    });
    window.addEventListener("scroll", see, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", see);
    };
  }, [of]);
  return { heads, now };
}

export function OnThisPage({ of }: Readonly<{ of: string }>) {
  const t = useTranslation().t;
  const { heads, now } = useHeadings(of);
  if (heads.length < 2) return null;
  return (
    <nav
      aria-label={t("docs.onThisPage")}
      className="sticky top-[34px] hidden max-h-[calc(100dvh-5.5rem)] content-start gap-2 overflow-y-auto text-[13px] leading-5 xl:grid"
    >
      <p className="font-medium">{t("docs.onThisPage")}</p>
      <ul className="grid gap-1.5">
        {heads.map((head) => (
          <li key={head.id} className={cn(head.deep && "pl-3")}>
            <Link
              to={{ hash: head.id }}
              onClick={(event) => {
                event.preventDefault();
                goToHeading(head.id);
              }}
              aria-current={now === head.id ? "location" : undefined}
              className={cn(
                "block rounded-sm text-muted-foreground hover:text-foreground",
                now === head.id && "font-medium text-foreground",
              )}
            >
              {head.words}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
