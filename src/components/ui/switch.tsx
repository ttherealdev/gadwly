"use client";
import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-ink bg-muted transition-colors data-[checked]:bg-success",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block h-4 w-4 rounded-full border-2 border-ink bg-white transition-transform translate-x-0.5 rtl:-translate-x-0.5 data-[checked]:translate-x-[22px] rtl:data-[checked]:-translate-x-[22px]" />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
