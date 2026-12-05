import * as React from "react";
import { cn } from "@/lib/utils";

const TONES = {
  default: "bg-card text-card-foreground",
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  accent: "bg-accent text-accent-foreground",
  prayer: "bg-prayer text-white",
  ink: "bg-ink text-background",
} as const;

/** Neo-brutalist panel: ink outline + hard shadow. `tone` paints it with a flat accent. */
function Card({
  className,
  tone = "default",
  interactive,
  ...props
}: React.ComponentProps<"div"> & { tone?: keyof typeof TONES; interactive?: boolean }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-xl border-[2.5px] border-ink shadow-brutal",
        TONES[tone],
        interactive && "transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-brutal-lg",
        className,
      )}
      {...props}
    />
  );
}
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex items-center justify-between gap-3 p-5 pb-3", className)} {...props} />;
}
function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn("flex items-center gap-2 text-lg font-black leading-tight", className)} {...props} />;
}
function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm font-medium text-muted-foreground", className)} {...props} />;
}
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-5 pt-0", className)} {...props} />;
}
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex items-center p-5 pt-0", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
