import { LoaderCircle } from "lucide-react";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

// The sizes and kinds the design guide names (docs/reference/ui/components/
// button.md), and no others: everything in one row has one height. On a
// finger screen the press area is at least 40px, also when the button looks
// smaller (the invisible ::after, measured inside a 1px border).
const buttonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 pointer-coarse:after:absolute pointer-coarse:after:content-[''] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        ring: "border border-border bg-card text-foreground hover:bg-surface",
        grey: "bg-secondary text-foreground hover:bg-[#e7e8ee]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        blue: "bg-blue text-blue-foreground hover:bg-blue/90",
      },
      size: {
        default:
          "h-8 px-3 text-[13px] has-[>svg]:px-2.5 pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[5px] [&_svg:not([class*='size-'])]:size-4",
        sm: "h-7 px-2.5 text-xs has-[>svg]:px-2 pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[7px] [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-8 text-[13px] pointer-coarse:after:-inset-[5px] [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-7 text-xs pointer-coarse:after:-inset-[7px] [&_svg:not([class*='size-'])]:size-3.5",
      },
      // Only the send arrow and the microphone of a chat are round.
      round: { true: "rounded-full", false: "" },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      round: false,
    },
  },
);

// A button whose press does something that takes a while shows it: when
// onClick returns a promise (a post, a save), the button spins and takes no
// second press until it settles. `busy` does the same for work the page
// knows about from elsewhere (a state from the server).
function Button({
  className,
  variant = "default",
  size = "default",
  round = false,
  asChild = false,
  busy = false,
  children,
  disabled,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    // While what it started runs: a spinner before its words, and no
    // second press.
    busy?: boolean;
    // A promise it returns makes the button busy until it settles.
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  const [pressed, press] = usePending(onClick);
  busy = busy || pressed;

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      className={cn(buttonVariants({ variant, size, round, className }))}
      onClick={press}
      {...props}
    >
      {/* A link button (asChild) passes its one child on as it is. */}
      {asChild ? (
        children
      ) : (
        <>
          {busy && (
            <LoaderCircle aria-hidden className="size-3.5 animate-spin" />
          )}
          {children}
        </>
      )}
    </Comp>
  );
}

// Runs the press; true while the promise it returned has not settled. Its
// failure is the caller's to show (it is caught here only so it is not
// unhandled).
function usePending(
  onClick:
    ((event: React.MouseEvent<HTMLButtonElement>) => unknown) | undefined,
): [boolean, (event: React.MouseEvent<HTMLButtonElement>) => void] {
  const [pending, setPending] = React.useState(false);
  const alive = React.useRef(true);
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const press = (event: React.MouseEvent<HTMLButtonElement>) => {
    const ran = onClick?.(event);
    if (!(ran instanceof Promise)) return;
    setPending(true);
    ran
      .catch(() => {})
      .finally(() => {
        if (alive.current) setPending(false);
      });
  };
  return [pending, press];
}

export { Button, buttonVariants };
