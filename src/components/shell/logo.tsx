import { cn } from "@/lib/utils";

/** The app mark, drawn inline so it stays crisp and follows the theme. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#4263eb" />
      <g transform="translate(32 33.5) scale(0.06)">
        <rect x="-250" y="-210" width="500" height="440" rx="72" fill="#fff" />
        <rect x="-250" y="-210" width="500" height="120" rx="72" fill="#dbe4ff" />
        <rect x="-250" y="-150" width="500" height="60" fill="#dbe4ff" />
        <rect x="-150" y="-262" width="44" height="104" rx="22" fill="#fff" />
        <rect x="106" y="-262" width="44" height="104" rx="22" fill="#fff" />
        <g fill="#c5d0fa">
          <rect x="-180" y="-40" width="90" height="70" rx="18" />
          <rect x="-45" y="-40" width="90" height="70" rx="18" />
          <rect x="-180" y="70" width="90" height="70" rx="18" />
          <rect x="-45" y="70" width="90" height="70" rx="18" />
          <rect x="90" y="70" width="90" height="70" rx="18" />
        </g>
        <rect x="90" y="-40" width="90" height="70" rx="18" fill="#2fb380" />
      </g>
      <circle cx="46.5" cy="16.5" r="6" fill="#ffc94d" />
      <circle cx="49" cy="14.6" r="5.2" fill="#4263eb" />
    </svg>
  );
}
