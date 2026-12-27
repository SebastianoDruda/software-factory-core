import * as React from "react";
import { FIELD, FIELD_SMALL } from "@/lib/field-style";
import { cn } from "@/lib/utils";

function Input({
  className,
  type,
  size = "default",
  ...props
}: Omit<React.ComponentProps<"input">, "size"> & {
  size?: "default" | "sm";
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        size === "sm" ? FIELD_SMALL : FIELD,
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-[13px] file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
