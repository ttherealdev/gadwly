import { Reem_Kufi, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Check, Home, ListChecks, MoonStar, Timer, CalendarDays, GraduationCap, BarChart3, Sun } from "lucide-react";
import { DAYS, GRID, NAV, PRAYERS, STATS, TODAY, TODAY_INDEX, WEEKS } from "@/components/style-preview/mock";
import { StyleSwitcher } from "@/components/style-preview/switcher";

const kufi = Reem_Kufi({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--kufi" });
const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });
const ICONS = [Home, ListChecks, Timer, MoonStar, CalendarDays, GraduationCap, BarChart3];

/** 8-point star tile, used as a faint background texture. */
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><g fill='none' stroke='#1f4d3a' stroke-opacity='0.07' stroke-width='1.2'><path d='M32 6l7.5 18.5L58 32l-18.5 7.5L32 58l-7.5-18.5L6 32l18.5-7.5z'/><rect x='17' y='17' width='30' height='30' transform='rotate(45 32 32)'/><rect x='17' y='17' width='30' height='30'/></g></svg>`,
)}")`;

const card = "rounded-[22px] border border-[#e6dcc6] bg-[#fffdf7] shadow-[0_1px_0_#e6dcc6,0_10px_30px_-18px_rgba(90,60,20,0.35)]";

export const metadata = { title: "Style C — Warm Heritage" };

/** Style C — Warm Heritage: cream paper, emerald + gold, geometric pattern, Kufi headings, arch shapes. */
export default function StyleC() {
  return (
    <div dir="rtl" className={`${body.className} ${kufi.variable} min-h-dvh bg-[#f6f0e3] text-[#2b2416]`} style={{ backgroundImage: PATTERN }}>
      <header className="border-b border-[#e6dcc6] bg-[#1f4d3a] text-[#f6f0e3]">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-t-full rounded-b-lg bg-[#c9a24a] font-[family-name:var(--kufi)] text-xl text-[#1f4d3a]">ج</div>
            <span className="font-[family-name:var(--kufi)] text-2xl">جدولي</span>
          </div>
          <nav className="hidden flex-1 items-center gap-1 md:flex">
            {NAV.map((n, i) => {
              const Icon = ICONS[i];
              return (
                <span key={n} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${i === 0 ? "bg-[#f6f0e3] font-semibold text-[#1f4d3a]" : "text-[#f6f0e3]/75"}`}>
                  <Icon className="size-4" /> {n}
                </span>
              );
            })}
          </nav>
          <div className="ms-auto text-end text-[13px] leading-tight text-[#e9d8a6]">
            <div>٢٥ جمادى الآخرة ١٤٤٨</div>
            <div className="text-[#f6f0e3]/60">السبت ٥ ديسمبر</div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 text-center">
          <p className="text-sm tracking-wide text-[#8a6d2f]">﴿ وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ ﴾</p>
          <h1 className="mt-3 font-[family-name:var(--kufi)] text-4xl text-[#1f4d3a] sm:text-5xl">صباح الخير يا أنس</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          {/* Arched prayer card */}
          <section className="relative overflow-hidden rounded-t-[200px] rounded-b-[22px] border-2 border-[#c9a24a] bg-[#1f4d3a] px-6 pb-6 pt-14 text-center text-[#f6f0e3] shadow-[0_20px_40px_-20px_rgba(31,77,58,0.8)]">
            <div className="pointer-events-none absolute inset-2 rounded-t-[190px] rounded-b-[16px] border border-[#c9a24a]/40" />
            <MoonStar className="mx-auto size-8 text-[#e9c46a]" />
            <div className="mt-3 text-sm text-[#e9d8a6]">حان قريبًا موعد صلاة</div>
            <div className="mt-1 font-[family-name:var(--kufi)] text-5xl">العصر</div>
            <div className="mt-3 font-mono text-4xl tracking-widest text-[#e9c46a]" dir="ltr">01:12:09</div>
            <ul className="relative mt-6 space-y-1 text-start">
              {PRAYERS.map((p) => (
                <li
                  key={p.name}
                  className={`flex items-center justify-between rounded-xl px-4 py-2 text-[15px] ${p.next ? "bg-[#c9a24a] font-bold text-[#1f4d3a]" : p.done ? "text-[#f6f0e3]/50" : ""}`}
                >
                  <span className="flex items-center gap-2">{p.sunrise && <Sun className="size-4" />}{p.name}</span>
                  <span>{p.time}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              {[
                { k: "تركيز اليوم", v: `${STATS.focusMin}`, u: "دقيقة" },
                { k: "أيام متتالية", v: `${STATS.streak}`, u: "أيام" },
                { k: `امتحان ${STATS.examName}`, v: `${STATS.examDays}`, u: "يومًا" },
              ].map((x) => (
                <div key={x.k} className={`${card} p-4 text-center`}>
                  <div className="text-[12px] text-[#8a6d2f]">{x.k}</div>
                  <div className="mt-1 font-[family-name:var(--kufi)] text-3xl text-[#1f4d3a]">{x.v}</div>
                  <div className="text-[12px] text-[#a08f6c]">{x.u}</div>
                </div>
              ))}
            </div>

            <section className={`${card} p-6`}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-[family-name:var(--kufi)] text-2xl text-[#1f4d3a]">خطة اليوم</h2>
                <span className="rounded-full bg-[#efe4c8] px-3 py-1 text-[13px] text-[#8a6d2f]">٢ من ٦</span>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {TODAY.map((r) => (
                  <li key={r.label} className="flex items-center gap-3 rounded-2xl border border-[#efe4c8] bg-[#fbf7ec] px-3 py-3">
                    {r.kind === "check" ? (
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${r.value ? "border-[#1f4d3a] bg-[#1f4d3a] text-[#e9c46a]" : "border-[#d8c9a3]"}`}>
                        {r.value && <Check className="size-4" strokeWidth={3} />}
                      </span>
                    ) : (
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#efe4c8] text-[13px] font-bold text-[#8a6d2f]">{r.kind === "number" ? r.value : "✎"}</span>
                    )}
                    <div className="min-w-0">
                      <div className={`truncate font-semibold ${r.kind === "check" && r.value ? "text-[#a08f6c] line-through" : ""}`}>{r.label}</div>
                      <div className="truncate text-[12px] text-[#a08f6c]">{r.kind === "text" ? r.value : r.sub}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section className={`${card} mt-6 p-6`}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-[family-name:var(--kufi)] text-2xl text-[#1f4d3a]">خطة الترم الأول</h2>
            <div className="flex gap-2">
              {WEEKS.map((w) => (
                <span key={w.n} className={`rounded-t-2xl rounded-b-md border px-4 py-2 text-[13px] ${w.current ? "border-[#1f4d3a] bg-[#1f4d3a] text-[#f6f0e3]" : "border-[#e6dcc6] text-[#8a6d2f]"}`}>
                  الأسبوع {w.n}
                </span>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-separate border-spacing-y-1.5 text-[15px]">
              <thead>
                <tr className="text-[13px] text-[#8a6d2f]">
                  <th className="pb-1 text-start font-semibold">البند</th>
                  {DAYS.map((d, i) => (
                    <th key={d} className="pb-1 font-semibold">
                      <span className={i === TODAY_INDEX ? "rounded-full bg-[#c9a24a] px-3 py-1 text-[#1f4d3a]" : ""}>{d}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GRID.map((r) => (
                  <tr key={r.label} className="bg-[#fbf7ec]">
                    <td className="rounded-s-xl px-3 py-2.5 font-semibold">{r.label}</td>
                    {r.cells.map((c, i) => (
                      <td key={i} className="py-2.5 text-center last:rounded-e-xl">
                        {c === 1 ? (
                          <span className="inline-grid size-8 place-items-center rounded-full bg-[#1f4d3a] text-[#e9c46a]"><Check className="size-4" strokeWidth={3} /></span>
                        ) : c === 0 ? (
                          <span className="inline-block size-8 rounded-full border-2 border-dashed border-[#d9a38a]" />
                        ) : c === null ? (
                          <span className="inline-block size-2 rotate-45 bg-[#e0d3b0]" />
                        ) : (
                          <span className="rounded-full bg-[#efe4c8] px-2.5 py-1 text-[13px] text-[#6b5320]">{c}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <StyleSwitcher current="c" />
    </div>
  );
}
