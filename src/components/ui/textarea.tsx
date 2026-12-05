import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-20 w-full rounded-md border-2 border-ink bg-card px-3 py-2 text-base font-medium sm:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:shadow-brutal-sm focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
