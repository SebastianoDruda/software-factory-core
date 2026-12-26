// A page that is not there: it says so and offers the search.

import { useTranslation } from "react-i18next";

import { PageHead } from "@/components/layout/page-head";

import { SearchButton } from "./search";

export function Gone() {
  const t = useTranslation().t;
  return (
    <div className="grid justify-items-start gap-3">
      <PageHead title={t("docs.gone.title")} about={t("docs.gone.text")} />
      <SearchButton className="w-64 max-w-full" />
    </div>
  );
}
