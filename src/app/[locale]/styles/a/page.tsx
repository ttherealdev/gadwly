import { Readex_Pro } from "next/font/google";
import { Check, Clock, Flame, Home, ListChecks, MoonStar, Plus, Timer, CalendarDays, GraduationCap, BarChart3 } from "lucide-react";
import { DAYS, GRID, NAV, PRAYERS, STATS, TODAY, TODAY_INDEX, WEEKS } from "@/components/style-preview/mock";
import { StyleSwitcher } from "@/components/style-preview/switcher";

const font = Readex_Pro({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600", "700"] });
const ICONS = [Home, ListChecks, Timer, MoonStar, CalendarDays, GraduationCap, BarChart3];

export const metadata = { title: "Style A — Calm Minimal" };

/** Style A — Calm Minimal: paper white, ink text, one emerald accent, hairlines instead of shadows. */
export default function StyleA() {
  return (
    <div dir="rtl" className={`${font.className} min-h-dvh bg-[#fbfbf9] text-[#1c1c1a]`}>
      <div className="flex">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-e border-[#ecebe6] px-4 py-6 lg:flex">
          <div className="mb-10 flex items-center gap-2.5 px-2">
            <div className="grid size-8 place-items-center rounded-lg bg-[#1c1c1a] text-sm font-bold text-white">ج</div>
            <span className="text-lg font-semibold tracking-tight">جدولي</span>
          </div>
          <nav className="space-y-0.5">
            {NAV.map((n, i) => {
              const Icon = ICONS[i];
              return (
                <div
                  key={n}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] ${i === 0 ? "bg-[#f0efe9] font-medium text-[#1c1c1a]" : "text-[#77756d]"}`}
                >
                  <Icon className="size-[17px]" strokeWidth={1.75} />
                  {n}
                </div>
              );
            })}
          </nav>
          <div className="mt-auto rounded-xl border border-[#ecebe6] p-4">
            <div className="text-[12px] text-[#77756d]">الصلاة القادمة</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-semibold">العصر</span>
              <span className="font-mono text-sm text-[#0f7b5a]" dir="ltr">01:12:09</span>
            </div>
          </div>
        </aside>

        <main className="mx-auto w-full max-w-6xl px-6 py-10 lg:px-12">
          <header className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm text-[#77756d]">السبت، 5 ديسمبر · 25 جمادى الآخرة 1448</p>
              <h1 className="mt-2 text-4xl font-light tracking-tight">
                صباح الخير، <span className="font-semibold">أنس</span>
              </h1>
            </div>
            <button className="flex items-center gap-2 rounded-full bg-[#1c1c1a] px-5 py-2.5 text-sm font-medium text-white">
              <Plus className="size-4" /> خطة جديدة
            </button>
          </header>

          <section className="grid gap-px overflow-hidden rounded-2xl border border-[#ecebe6] bg-[#ecebe6] sm:grid-cols-4">
            {[
              { k: "تركيز اليوم", v: `${STATS.focusMin} د`, s: `من ${STATS.goalMin} د` },
              { k: "إنجاز الأسبوع", v: "45%", s: "الأسبوع 3" },
              { k: "أيام متتالية", v: STATS.streak, s: "استمر 🔥" },
              { k: `امتحان ${STATS.examName}`, v: `${STATS.examDays} يوم`, s: "متبقٍ" },
            ].map((x) => (
              <div key={x.k} className="bg-[#fbfbf9] p-6">
                <div className="text-[13px] text-[#77756d]">{x.k}</div>
                <div className="mt-3 text-3xl font-semibold tracking-tight">{x.v}</div>
                <div className="mt-1 text-[12px] text-[#a3a198]">{x.s}</div>
              </div>
            ))}
          </section>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <section>
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-lg font-semibold">خطة اليوم</h2>
                <span className="text-sm text-[#77756d]">2 من 6</span>
              </div>
              <ul className="divide-y divide-[#ecebe6] border-y border-[#ecebe6]">
                {TODAY.map((r) => (
                  <li key={r.label} className="flex items-center gap-4 py-3.5">
                    {r.kind === "check" ? (
                      <span className={`grid size-6 place-items-center rounded-md border ${r.value ? "border-[#0f7b5a] bg-[#0f7b5a] text-white" : "border-[#d6d4cc]"}`}>
                        {r.value && <Check className="size-4" strokeWidth={2.5} />}
                      </span>
                    ) : (
                      <span className="grid h-6 min-w-6 place-items-center rounded-md bg-[#f0efe9] px-2 text-[12px] font-medium">{r.kind === "number" ? r.value : "✎"}</span>
                    )}
                    <div className="flex-1">
                      <div className={`text-[15px] ${r.kind === "check" && r.value ? "text-[#a3a198] line-through" : ""}`}>{r.label}</div>
                      <div className="text-[12px] text-[#a3a198]">{r.kind === "text" ? r.value : r.sub}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold">مواقيت اليوم</h2>
              <ul className="space-y-1">
                {PRAYERS.map((p) => (
                  <li
                    key={p.name}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] ${p.next ? "bg-[#e7f3ee] font-medium text-[#0f7b5a]" : p.done ? "text-[#a3a198]" : ""}`}
                  >
                    <span>{p.name}</span>
                    <span className="font-mono text-[14px]">{p.time}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="mt-14">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">خطة الترم الأول</h2>
              <div className="flex gap-1 rounded-full border border-[#ecebe6] p-1">
                {WEEKS.map((w) => (
                  <span key={w.n} className={`rounded-full px-4 py-1.5 text-[13px] ${w.current ? "bg-[#1c1c1a] text-white" : "text-[#77756d]"}`}>
                    الأسبوع {w.n}
                  </span>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-[14px]">
                <thead>
                  <tr className="text-[12px] text-[#a3a198]">
                    <th className="pb-3 text-start font-normal">البند</th>
                    {DAYS.map((d, i) => (
                      <th key={d} className={`pb-3 font-normal ${i === TODAY_INDEX ? "text-[#0f7b5a]" : ""}`}>{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {GRID.map((r) => (
                    <tr key={r.label} className="border-t border-[#ecebe6]">
                      <td className="py-3">{r.label}</td>
                      {r.cells.map((c, i) => (
                        <td key={i} className="py-3 text-center">
                          {c === 1 ? (
                            <span className="inline-grid size-6 place-items-center rounded-md bg-[#0f7b5a] text-white"><Check className="size-3.5" strokeWidth={3} /></span>
                          ) : c === 0 ? (
                            <span className="inline-block size-6 rounded-md border border-dashed border-[#d6d4cc]" />
                          ) : c === null ? (
                            <span className="inline-block size-1.5 rounded-full bg-[#e2e0d8]" />
                          ) : (
                            <span className="text-[13px]">{c}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-14 flex flex-wrap items-center gap-10 border-t border-[#ecebe6] pt-10">
            <div className="flex items-center gap-4">
              <Clock className="size-5 text-[#77756d]" strokeWidth={1.5} />
              <div>
                <div className="font-mono text-5xl font-light tracking-tight" dir="ltr">25:00</div>
                <div className="text-sm text-[#77756d]">جلسة تركيز · رياضيات</div>
              </div>
            </div>
            <button className="rounded-full border border-[#1c1c1a] px-6 py-2.5 text-sm font-medium">ابدأ</button>
            <div className="ms-auto flex items-center gap-2 text-sm text-[#77756d]"><Flame className="size-4" /> {STATS.streak} أيام متتالية</div>
          </section>
        </main>
      </div>
      <StyleSwitcher current="a" />
    </div>
  );
}
