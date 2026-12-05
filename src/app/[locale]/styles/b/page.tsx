import { Alexandria } from "next/font/google";
import { Check, Flame, Home, ListChecks, MoonStar, Play, Timer, CalendarDays, GraduationCap, BarChart3, Sparkles } from "lucide-react";
import { DAYS, GRID, NAV, PRAYERS, STATS, TODAY, TODAY_INDEX, WEEKS } from "@/components/style-preview/mock";
import { StyleSwitcher } from "@/components/style-preview/switcher";

const font = Alexandria({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600", "700", "800"] });
const ICONS = [Home, ListChecks, Timer, MoonStar, CalendarDays, GraduationCap, BarChart3];
const glass = "rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl";

export const metadata = { title: "Style B — Midnight Glass" };

/** Style B — Midnight Glass: deep night background, aurora gradients, frosted cards, neon accents. */
export default function StyleB() {
  const ring = 2 * Math.PI * 52;
  return (
    <div dir="rtl" className={`${font.className} relative min-h-dvh overflow-hidden bg-[#070814] text-white`}>
      {/* aurora */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-0 h-[32rem] w-[32rem] rounded-full bg-[#6d5dfc] opacity-30 blur-[120px]" />
        <div className="absolute top-1/3 -left-20 h-[28rem] w-[28rem] rounded-full bg-[#14b8a6] opacity-20 blur-[120px]" />
        <div className="absolute bottom-0 right-1/3 h-80 w-80 rounded-full bg-[#ec4899] opacity-15 blur-[110px]" />
      </div>

      <div className="relative flex">
        <aside className="sticky top-0 hidden h-dvh w-24 shrink-0 flex-col items-center gap-3 py-6 lg:flex">
          <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#8b7bff] to-[#14b8a6] text-lg font-extrabold shadow-[0_0_30px_rgba(139,123,255,0.5)]">ج</div>
          {NAV.map((n, i) => {
            const Icon = ICONS[i];
            return (
              <div
                key={n}
                title={n}
                className={`grid size-12 place-items-center rounded-2xl transition ${i === 1 ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]" : "text-white/40"}`}
              >
                <Icon className="size-5" />
              </div>
            );
          })}
        </aside>

        <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-8">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-white/50">السبت · 25 جمادى الآخرة</p>
              <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                أهلًا أنس <span className="bg-gradient-to-l from-[#a5b4fc] to-[#5eead4] bg-clip-text text-transparent">جاهز ليوم مُنجز؟</span>
              </h1>
            </div>
            <div className={`${glass} flex items-center gap-2 px-4 py-2 text-sm`}>
              <Flame className="size-4 text-orange-400" /> {STATS.streak} أيام متتالية
            </div>
          </header>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Prayer hero */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4f46e5] via-[#7c3aed] to-[#0d9488] p-6 shadow-[0_20px_60px_-15px_rgba(124,58,237,0.6)] lg:col-span-2">
              <MoonStar className="absolute -left-6 -top-6 size-44 opacity-10" />
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <div className="text-sm text-white/70">الصلاة القادمة</div>
                  <div className="mt-1 text-5xl font-extrabold">العصر</div>
                  <div className="mt-1 text-white/80">2:36 م · القاهرة</div>
                </div>
                <div className="font-mono text-6xl font-bold tracking-wider" dir="ltr">01:12:09</div>
              </div>
              <div className="mt-6 grid grid-cols-6 gap-2">
                {PRAYERS.map((p) => (
                  <div key={p.name} className={`rounded-2xl px-2 py-3 text-center ${p.next ? "bg-white text-[#4f46e5]" : "bg-white/10"} ${p.done && !p.next ? "opacity-60" : ""}`}>
                    <div className="text-[12px]">{p.name}</div>
                    <div className="mt-1 text-[13px] font-bold">{p.time.replace(/ (ص|م)/, "")}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Focus ring */}
            <section className={`${glass} flex flex-col items-center justify-center p-6`}>
              <div className="relative grid size-36 place-items-center">
                <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                  <defs>
                    <linearGradient id="g" x1="0" x2="1">
                      <stop offset="0" stopColor="#a5b4fc" />
                      <stop offset="1" stopColor="#5eead4" />
                    </linearGradient>
                  </defs>
                  <circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
                  <circle cx="60" cy="60" r="52" stroke="url(#g)" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={ring * (1 - STATS.focusMin / STATS.goalMin)} />
                </svg>
                <div className="text-center">
                  <div className="text-3xl font-extrabold">{STATS.focusMin}</div>
                  <div className="text-[11px] text-white/50">من {STATS.goalMin} دقيقة</div>
                </div>
              </div>
              <button className="mt-5 flex items-center gap-2 rounded-2xl bg-white px-6 py-2.5 text-sm font-bold text-[#070814] shadow-[0_0_25px_rgba(255,255,255,0.35)]">
                <Play className="size-4 fill-current" /> ابدأ التركيز
              </button>
            </section>

            {/* Today */}
            <section className={`${glass} p-6`}>
              <h2 className="mb-4 flex items-center gap-2 font-bold"><Sparkles className="size-4 text-[#a5b4fc]" /> خطة اليوم</h2>
              <ul className="space-y-2">
                {TODAY.map((r) => (
                  <li key={r.label} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-2.5">
                    {r.kind === "check" ? (
                      <span className={`grid size-7 place-items-center rounded-xl ${r.value ? "bg-gradient-to-br from-[#34d399] to-[#14b8a6] shadow-[0_0_14px_rgba(52,211,153,0.6)]" : "border border-white/20"}`}>
                        {r.value && <Check className="size-4" strokeWidth={3} />}
                      </span>
                    ) : (
                      <span className="grid h-7 min-w-7 place-items-center rounded-xl bg-[#6d5dfc]/30 px-2 text-[12px] font-bold text-[#c7d2fe]">{r.kind === "number" ? r.value : "✎"}</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className={`truncate text-sm ${r.kind === "check" && r.value ? "text-white/40 line-through" : ""}`}>{r.label}</div>
                      <div className="truncate text-[11px] text-white/40">{r.kind === "text" ? r.value : r.sub}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Week grid */}
            <section className={`${glass} p-6 lg:col-span-2`}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold">خطة الترم الأول</h2>
                <div className="flex gap-2">
                  {WEEKS.map((w) => (
                    <div key={w.n} className={`rounded-2xl px-3 py-2 text-[12px] ${w.current ? "bg-gradient-to-br from-[#6d5dfc] to-[#7c3aed] shadow-[0_0_20px_rgba(109,93,252,0.5)]" : "bg-white/5 text-white/60"}`}>
                      <div className="font-bold">الأسبوع {w.n}</div>
                      <div className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-white/15">
                        <div className="h-full rounded-full bg-[#5eead4]" style={{ width: `${w.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-sm">
                  <thead>
                    <tr className="text-[12px] text-white/40">
                      <th className="pb-3 text-start font-normal">البند</th>
                      {DAYS.map((d, i) => (
                        <th key={d} className="pb-3 font-normal">
                          <span className={i === TODAY_INDEX ? "rounded-full bg-white px-2.5 py-1 font-bold text-[#070814]" : ""}>{d}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {GRID.map((r) => (
                      <tr key={r.label}>
                        <td className="py-2 text-white/80">{r.label}</td>
                        {r.cells.map((c, i) => (
                          <td key={i} className="py-2 text-center">
                            {c === 1 ? (
                              <span className="inline-grid size-8 place-items-center rounded-xl bg-gradient-to-br from-[#34d399] to-[#14b8a6] shadow-[0_0_12px_rgba(52,211,153,0.45)]"><Check className="size-4" strokeWidth={3} /></span>
                            ) : c === 0 ? (
                              <span className="inline-block size-8 rounded-xl bg-rose-500/15 ring-1 ring-rose-400/30" />
                            ) : c === null ? (
                              <span className="inline-block size-8 rounded-xl bg-white/[0.04]" />
                            ) : (
                              <span className="inline-grid h-8 min-w-8 place-items-center rounded-xl bg-[#6d5dfc]/25 px-2 text-[12px] text-[#c7d2fe]">{c}</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </main>
      </div>
      <StyleSwitcher current="b" dark />
    </div>
  );
}
