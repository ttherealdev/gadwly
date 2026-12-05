import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Neo-brutalist button: ink outline + hard offset shadow, lifts on hover and
 * sinks into its shadow when pressed. `ghost`/`link` stay flat for toolbars.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-bold whitespace-nowrap outline-none select-none focus-visible:ring-3 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "border-2 border-ink bg-primary text-primary-foreground shadow-brutal-sm brutal-press",
        secondary: "border-2 border-ink bg-secondary text-secondary-foreground shadow-brutal-sm brutal-press",
        success: "border-2 border-ink bg-success text-success-foreground shadow-brutal-sm brutal-press",
        prayer: "border-2 border-ink bg-prayer text-white shadow-brutal-sm brutal-press",
        outline: "border-2 border-ink bg-card text-foreground shadow-brutal-sm brutal-press hover:bg-secondary",
        ink: "border-2 border-ink bg-ink text-background shadow-brutal-sm brutal-press",
        destructive: "border-2 border-ink bg-destructive text-destructive-foreground shadow-brutal-sm brutal-press",
        ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",
        "destructive-ghost": "text-destructive hover:bg-destructive/12",
        link: "text-foreground underline decoration-2 underline-offset-4 hover:decoration-primary",
      },
      size: {
        default: "h-10 px-4",
        xs: "h-7 rounded px-2 text-xs",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
        "icon-xs": "size-6 rounded",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button data-slot="button" type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
