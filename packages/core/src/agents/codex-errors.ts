// How Codex can fail before it says anything about itself.

// The program never ran, or reads nothing, without a word of its own: nothing
// about its settings or sign-in is known.
export class CodexOutOfReach extends Error {
  // Not on this computer at all; none: it is there but does not run.
  readonly missing: boolean;

  constructor(message: string, options?: ErrorOptions & { missing?: boolean }) {
    super(message, options);
    this.missing = options?.missing ?? false;
  }
}

export const CODEX_DOES_NOT_RUN = "Codex is there but does not run";

// It ended before it answered the first message: broken, or (strictly
// started) not knowing a setting, which codex-check.ts tells apart.
export class CodexDoesNotRun extends CodexOutOfReach {
  // What it printed, or how it ended.
  readonly said: string;

  constructor(printed: string, exit: number | null) {
    const how =
      exit === null
        ? "without saying anything"
        : `with exit code ${String(exit)}`;
    const said = printed || `Codex ended ${how}.`;
    const ended = printed ? `It said: ${printed}` : `It ended ${how}.`;
    super(
      `${CODEX_DOES_NOT_RUN}: it ended right after starting. Run \`codex --version\` in a terminal to see why, and install Codex again if it fails there too. ${ended}`,
    );
    this.said = said;
  }
}
