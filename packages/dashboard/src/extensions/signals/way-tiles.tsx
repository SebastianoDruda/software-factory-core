// Several sketches side by side to tap, each with its name and a short hint.

import type { ReactNode } from "react";

import { FittedSketch } from "./sketch-frame";

export type Tile = Readonly<{
  name: string;
  hint?: string;
  picture?: string;
}>;

export const TILES = "mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3";

// The sketch as it is, out of reach: the tap is the tile's.
export function TilePicture({
  html,
  alt,
}: Readonly<{ html: string; alt: string }>) {
  return (
    <span className="block w-full border-b border-[#f1e6cf]">
      <FittedSketch html={html} alt={alt} />
    </span>
  );
}

export function TileWords({
  tile,
  children,
}: Readonly<{ tile: Tile; children?: ReactNode }>) {
  return (
    <span className="block flex-1 px-3.5 py-2.5">
      <span className="block text-[14px] leading-snug font-semibold break-words">
        {tile.name}
      </span>
      {tile.hint && (
        <span className="mt-0.5 block text-[13px] leading-snug break-words text-muted-foreground">
          {tile.hint}
        </span>
      )}
      {children}
    </span>
  );
}

export function TapTiles({
  tiles,
  disabled = false,
  onPick,
}: Readonly<{
  tiles: readonly Tile[];
  disabled?: boolean;
  onPick: (name: string) => unknown;
}>) {
  return (
    <div className={TILES}>
      {tiles.map((one) => (
        <button
          key={one.name}
          type="button"
          disabled={disabled}
          onClick={() => {
            onPick(one.name);
          }}
          className="flex cursor-pointer flex-col overflow-hidden rounded-[13px] border border-[#ead9b6] bg-panel text-left hover:border-[#d9962a] hover:bg-[#ffefcf] disabled:cursor-default disabled:opacity-60"
        >
          {one.picture && <TilePicture html={one.picture} alt={one.name} />}
          <TileWords tile={one} />
        </button>
      ))}
    </div>
  );
}
