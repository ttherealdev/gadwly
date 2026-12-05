"use client";
import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const Select = SelectPrimitive.Root;
/**
 * Base UI renders the raw value (e.g. "SAT") unless told how to label it, so
 * a label renderer is required here — never show enum keys to users.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each call site narrows its own value type
function SelectValue<V = any>({ children, ...props }: Omit<React.ComponentProps<typeof SelectPrimitive.Value>, "children"> & { children: (value: V) => React.ReactNode }) {
  return <SelectPrimitive.Value {...props}>{children as never}</SelectPrimitive.Value>;
}

function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        "flex h-10 w-full items-center justify-between gap-2 rounded-md border-2 border-ink bg-card px-3 py-2 text-sm font-semibold shadow-brutal-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-50 data-[popup-open]:bg-secondary",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Popup>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner className="z-50 outline-none" sideOffset={4}>
        <SelectPrimitive.Popup
          className={cn(
            "max-h-72 min-w-[8rem] overflow-hidden rounded-lg border-2 border-ink bg-popover p-1 shadow-brutal text-popover-foreground transition-[transform,opacity] duration-150 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        "relative flex w-full cursor-pointer select-none items-center rounded py-1.5 ps-8 pe-2 text-sm font-semibold outline-none data-[highlighted]:bg-secondary data-[highlighted]:text-secondary-foreground",
        className
      )}
      {...props}
    >
      <span className="absolute start-2 flex h-3.5 w-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="h-4 w-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export { Select, SelectValue, SelectTrigger, SelectContent, SelectItem };
