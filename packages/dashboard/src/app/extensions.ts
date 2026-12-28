// Kobble's extensions on the page, as modules (one folder each under
// src/extensions/), like the server's (server/src/app/modules.ts). The app
// puts together only the installed ones, from the factory's state: a
// removed extension's pages, Home blocks, settings and sidebar rows are not
// mounted at all. The order is the sidebar's: the work from what came in to
// what ships: the five stages of the work.

import type { ComponentType } from "react";

import type { FactoryState } from "@/api/client";
import { explorations } from "@/extensions/explorations/index";
import { factory } from "@/extensions/factory/index";
import { personas } from "@/extensions/personas/index";
import { releases } from "@/extensions/releases/index";
import { signals } from "@/extensions/signals/index";
import { testing } from "@/extensions/testing/index";
import {
  type ExtensionPage,
  type HomeBlocks,
  type HomeRead,
  installedModules,
  type NeedProps,
  type PageModule,
  type SectionProps,
  type WaitingRows,
} from "@/lib/page-module";
import type { Page } from "@/lib/routes";

const MODULES: readonly PageModule[] = [
  signals,
  explorations,
  factory,
  testing,
  releases,
  personas,
];

export const installedOf = (state: FactoryState): PageModule[] =>
  installedModules(MODULES, state.addOns);

// The pages of the installed extensions.
export const pagesOf = (state: FactoryState): ExtensionPage[] =>
  installedOf(state).flatMap((module) => module.pages);

// What the installed extensions show on a page of another.
export const sectionsOf = (
  state: FactoryState,
  page: Page,
): ComponentType<SectionProps>[] =>
  installedOf(state).flatMap((module) => module.sections?.[page] ?? []);

// What the installed extensions need for a page of another.
export const needsOf = (
  state: FactoryState,
  page: Page,
): ComponentType<NeedProps>[] =>
  installedOf(state).flatMap((module) => module.needs?.[page] ?? []);

// The field an installed extension puts on the design pages.
export const docsAskOf = (state: FactoryState) =>
  installedOf(state).find((module) => module.docsAsk)?.docsAsk;

// The buttons the installed extensions put beside Home's title.
export const homeActionsOf = (state: FactoryState) =>
  installedOf(state).flatMap((module) => module.homeAction ?? []);

// The blocks the installed extensions bring to Home, by id, with the rows of
// Needs you they draw.
export const blocksOf =
  (state: FactoryState) =>
  (read: Omit<HomeRead, "rows">): ReturnType<HomeBlocks> => {
    const installed = installedOf(state);
    const rows = Object.assign(
      {},
      ...installed.map((module) => module.waits ?? {}),
    ) as WaitingRows;
    return Object.assign(
      {},
      ...installed.map((module) => module.blocks?.({ ...read, rows }) ?? {}),
    ) as ReturnType<HomeBlocks>;
  };
