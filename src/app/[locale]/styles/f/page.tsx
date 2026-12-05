import { Noto_Sans_Arabic } from "next/font/google";
import { Check, ChevronLeft, CloudSun, MoonStar, Play, Timer, GraduationCap, Flame } from "lucide-react";
import { DAYS, GRID, PRAYERS, STATS, TODAY, TODAY_INDEX, WEEKS } from "@/components/style-preview/mock";
import { StyleSwitcher } from "@/components/style-preview/switcher";

const font = Noto_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700", "800"] });
const widget = "rounded-[28px] border border-white/60 bg-white/70 shadow-[0_8px_32px_-8px_rgba(30,64,120,0.18)] backdrop-blur-2xl";

export const metadata = { title: "Style F — Fresh Sky" };

/** Style F — Fresh Sky: iOS-widget feel, frosted white cards over a soft sky gradient, SF-like clarity. */
export default function StyleF() {
  const ring = 2 * Math.PI * 40;
  return (
    <div dir="rtl" className={`${font.className} min-h-dvh bg-gradient-to-b from-[#bfe3ff] via-[#e3f1ff] to-[#f6f9ff] text-[#0f1b2d]`}>
      <main className="mx-auto max-w-5xl px-5 py-8">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-medium text-[#4a6385]">السبت ٥ ديسمبر · ٢٥ جمادى الآخرة</p>
            <h1 className="mt-1 text-4xl font-extrabold tracking-tight">اليوم</h1>
          </div>
          <div className="size-11 rounded-full bg-gradient-to-br from-[#5ac8fa] to-[#007aff] text-center text-lg font-bold leading-[44px] text-white shadow-lg">أ</div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Prayer widget (large) */}
          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2b7bf3] to-[#5ac8fa] p-5 text-white shadow-[0_12px_40px_-10px_rgba(0,122,255,0.55)] sm:col-span-2">
            <CloudSun className="absolute -left-4 -top-4 size-36 opacity-20" />
            <div className="flex items-center gap-1.5 text-sm font-semibold opacity-90"><MoonStar className="size-4" /> القاهرة</div>
            <div className="mt-2 text-5xl font-light">العصر</div>
            <div className="text-sm opacity-90">بعد <span className="font-mono font-semibold" dir="ltr">1:12:09</span> · 2:36 م</div>
            <div className="mt-5 flex justify-between border-t border-white/25 pt-3">
              {PRAYERS.filter((p) => !p.sunrise).map((p) => (
                <div key={p.name} className={`text-center ${p.next ? "" : "opacity-70"}`}>
                  <div className="text-[12px]">{p.name}</div>
                  <div className={`mt-1 text-[13px] ${p.next ? "rounded-full bg-white px-2 font-bold text-[#2b7bf3]" : "font-semibold"}`}>{p.time.replace(/ (ص|م)/, "")}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Focus ring widget */}
          <section className={`${widget} flex flex-col items-center justify-center p-5`}>
            <div className="relative grid size-24 place-items-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                <circle cx="50" cy="50" r="40" stroke="#e1ecfa" strokeWidth="10" fill="none" />
                <circle cx="50" cy="50" r="40" stroke="#ff9500" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={ring * (1 - STATS.focusMin / STATS.goalMin)} />
              </svg>
              <Timer className="size-7 text-[#ff9500]" />
            </div>
            <div className="mt-2 text-xl font-bold">{STATS.focusMin} د</div>
            <div className="text-[12px] text-[#4a6385]">من {STATS.goalMin} دقيقة</div>
          </section>

          {/* Small stats */}
          <section className="grid gap-4">
            <div className={`${widget} flex items-center gap-3 p-4`}>
              <span className="grid size-10 place-items-center rounded-2xl bg-[#ff3b30]/12 text-[#ff3b30]"><GraduationCap className="size-5" /></span>
              <div><div className="text-[12px] text-[#4a6385]">{STATS.examName}</div><div className="font-bold">بعد {STATS.examDays} يوم</div></div>
            </div>
            <div className={`${widget} flex items-center gap-3 p-4`}>
              <span className="grid size-10 place-items-center rounded-2xl bg-[#ff9500]/12 text-[#ff9500]"><Flame className="size-5" /></span>
              <div><div className="text-[12px] text-[#4a6385]">متتالية</div><div className="font-bold">{STATS.streak} أيام</div></div>
            </div>
          </section>

          {/* Today list — iOS grouped list */}
          <section className="sm:col-span-2">
            <div className="mb-2 flex items-center justify-between px-3">
              <h2 className="text-xl font-bold">خطة اليوم</h2>
              <span className="text-sm font-semibold text-[#007aff]">عرض الكل</span>
            </div>
            <ul className={`${widget} divide-y divide-[#e6eef8] overflow-hidden`}>
              {TODAY.map((r) => (
                <li key={r.label} className="flex items-center gap-3 px-4 py-3">
                  {r.kind === "check" ? (
                    <span className={`grid size-6 shrink-0 place-items-center rounded-full ${r.value ? "bg-[#34c759] text-white" : "border-2 border-[#c7d4e6]"}`}>{r.value && <Check className="size-4" strokeWidth={3} />}</span>
                  ) : (
                    <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-[#007aff]/10 px-1.5 text-[12px] font-bold text-[#007aff]">{r.kind === "number" ? r.value : "✎"}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-[15px] ${r.kind === "check" && r.value ? "text-[#9aabc2] line-through" : ""}`}>{r.label}</div>
                    <div className="truncate text-[12px] text-[#7d90ab]">{r.kind === "text" ? r.value : r.sub}</div>
                  </div>
                  <ChevronLeft className="size-4 text-[#c7d4e6]" />
                </li>
              ))}
            </ul>
          </section>

          {/* Week */}
          <section className="sm:col-span-2">
            <div className="mb-2 flex items-center justify-between px-3">
              <h2 className="text-xl font-bold">الأسبوع 3</h2>
              <button className="flex items-center gap-1 rounded-full bg-[#007aff] px-3 py-1 text-sm font-semibold text-white"><Play className="size-3 fill-current" /> تركيز</button>
            </div>
            <div className={`${widget} p-4`}>
              <div className="mb-4 flex rounded-full bg-[#e8f0fb] p-1">
                {WEEKS.map((w) => (
                  <span key={w.n} className={`flex-1 rounded-full py-1.5 text-center text-[13px] font-semibold ${w.current ? "bg-white shadow" : "text-[#4a6385]"}`}>{w.n}</span>
                ))}
              </div>
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-[11px] text-[#7d90ab]">
                    <th className="pb-2 text-start font-medium" />
                    {DAYS.map((d, i) => <th key={d} className={`pb-2 font-semibold ${i === TODAY_INDEX ? "text-[#007aff]" : ""}`}>{d.slice(0, 2)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {GRID.map((r) => (
                    <tr key={r.label}>
                      <td className="max-w-20 truncate py-1.5 font-medium">{r.label}</td>
                      {r.cells.map((c, i) => (
                        <td key={i} className="py-1.5 text-center">
                          {c === 1 ? <span className="inline-block size-5 rounded-full bg-[#34c759]" />
                            : c === 0 ? <span className="inline-block size-5 rounded-full bg-[#ff3b30]/25" />
                            : c === null ? <span className="inline-block size-5 rounded-full bg-[#eef3fa]" />
                            : <span className="inline-block min-w-5 rounded-full bg-[#007aff]/12 px-1 text-[11px] font-bold text-[#007aff]">{String(c).slice(0, 3)}</span>}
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
      <StyleSwitcher current="f" />
    </div>
  );
}
