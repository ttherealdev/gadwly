import Link from "next/link";

const STYLES = [
  { id: "a", name: "A · هادئ وبسيط" },
  { id: "b", name: "B · زجاج ليلي" },
  { id: "c", name: "C · تراث دافئ" },
  { id: "d", name: "D · ألوان باستيل" },
  { id: "e", name: "E · جريء" },
  { id: "f", name: "F · سماء صافية" },
] as const;

/** Floating pill to flip between the three style previews. */
export function StyleSwitcher({ current, dark }: { current: (typeof STYLES)[number]["id"]; dark?: boolean }) {
  return (
    <div dir="rtl" className="fixed inset-x-0 bottom-5 z-50 flex justify-center overflow-x-auto px-4">
      <div className={`flex gap-1 rounded-full p-1.5 shadow-2xl ring-1 ${dark ? "bg-white/10 ring-white/15 backdrop-blur-xl" : "bg-white ring-black/10"}`}>
        {STYLES.map((s) => (
          <Link
            key={s.id}
            href={`/styles/${s.id}`}
            className={`rounded-full whitespace-nowrap px-3 py-2 text-sm font-semibold transition ${
              s.id === current ? (dark ? "bg-white text-black" : "bg-black text-white") : dark ? "text-white/70 hover:text-white" : "text-black/60 hover:text-black"
            }`}
          >
            {s.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
