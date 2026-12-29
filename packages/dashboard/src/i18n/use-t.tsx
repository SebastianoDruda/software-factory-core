// The language the dashboard shows, for every component under it: the
// owner's choice for this computer (GET /api/language, kept in the factory's
// personal settings), or the browser's. i18next shows the words in it
// (react-i18next's useTranslation); the server is told the language shown,
// so the kobolds answer in it. useLocale() gives the language, for dates
// and numbers (format.ts).
//
// A choice that cannot be read is unknown (null), never "as the browser":
// the page shows the browser's language meanwhile and reads it again.

import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
} from "react";
import { I18nextProvider } from "react-i18next";

import { post } from "@/api/client";
import { useCurrentProject } from "@/api/project";
import { readOf } from "@/api/query";
import { languageAnswerSchema } from "@/api/schemas/language";

import { chosenLocale, type LanguageChoice, type Locale } from "./locale";
import { i18n } from "./messages";

type Language = {
  locale: Locale;
  // Null until the saved choice has been read.
  choice: LanguageChoice | null;
  // Why it could not be read yet; null once it was.
  unread: Error | null;
  choose: (choice: LanguageChoice) => Promise<void>;
};

const LanguageContext = createContext<Language>({
  locale: "en",
  choice: "browser",
  unread: null,
  choose: () => Promise.resolve(),
});

export function LanguageProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const client = useQueryClient();
  // The choice is this computer's, the same for every project: the project
  // is in the key so that opening another one (which empties the cache)
  // starts the read again, the last answer kept meanwhile.
  const project = useCurrentProject();
  const { queryKey: path, queryFn } = readOf(
    "/api/language",
    languageAnswerSchema,
  );
  const { data, failureReason } = useQuery({
    queryKey: [...path, project],
    queryFn,
    placeholderData: keepPreviousData,
    // Until it works, with growing pauses of at most 30 seconds; the server
    // is on this computer, so the browser being offline does not count.
    retry: true,
    networkMode: "always",
  });
  const choice = data?.choice ?? null;
  const unread = data ? null : failureReason;
  const locale = chosenLocale(choice ?? "browser", navigator.languages);
  // Before the screen is painted, so it never shows in another language.
  useLayoutEffect(() => {
    void i18n.changeLanguage(locale);
  }, [locale]);
  useEffect(() => {
    document.documentElement.lang = locale;
    post("/api/language", { spoken: locale }).catch(() => undefined);
  }, [locale]);
  // Shown once saved: a choice that fails leaves the page as it was. A read
  // still under way is dropped, so its late answer cannot undo the choice.
  const choose = useCallback(
    async (next: LanguageChoice) => {
      await post("/api/language", { choice: next });
      const queryKey = ["/api/language", project];
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, { choice: next });
    },
    [client, project],
  );
  const value = useMemo(
    () => ({ locale, choice, unread, choose }),
    [locale, choice, unread, choose],
  );
  return (
    <I18nextProvider i18n={i18n}>
      <LanguageContext value={value}>{children}</LanguageContext>
    </I18nextProvider>
  );
}

export function useLanguage(): Language {
  return use(LanguageContext);
}

export function useLocale(): Locale {
  return use(LanguageContext).locale;
}
