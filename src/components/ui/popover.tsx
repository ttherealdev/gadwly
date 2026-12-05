"use client";
import * as React from "react";
import { Popover as P } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";

const Popover = P.Root;
const PopoverTrigger = P.Trigger;
const PopoverClose = P.Close;

function PopoverContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof P.Popup> & Pick<React.ComponentProps<typeof P.Positioner>, "side" | "align" | "sideOffset">) {
  return (
    <P.Portal>
      <P.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50 outline-none">
        <P.Popup
          className={cn(
            "w-72 rounded-lg border-[2.5px] border-ink bg-popover p-3 text-popover-foreground shadow-brutal-lg outline-none transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            className,
          )}
          {...props}
        />
      </P.Positioner>
    </P.Portal>
  );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverClose };
