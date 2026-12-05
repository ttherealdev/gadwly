import { Baloo_Bhaijaan_2 } from "next/font/google";
import { Check, Flame, MoonStar, Play, Sparkles, GraduationCap } from "lucide-react";
import { DAYS, GRID, NAV, PRAYERS, STATS, TODAY, TODAY_INDEX, WEEKS } from "@/components/style-preview/mock";
import { StyleSwitcher } from "@/components/style-preview/switcher";

const font = Baloo_Bhaijaan_2({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata = { title: "Style D — Pastel Bento" };

/** Style D — Pastel Bento: playful soft color blocks in a bento grid, chunky rounded type. */
export default function StyleD() {
  return (
    <div dir="rtl" className={`${font.className} min-h-dvh bg-[#fdf8f3] text-[#2d2a3e]`}>
      <header className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 pt-8">
        <div className="flex items-center gap-2">
          <div className="grid size-11 place-items-center rounded-2xl bg-[#2d2a3e] text-xl font-extrabold text-[#ffd86b]">ج</div>
          <span className="text-2xl font-extrabold">جدولي</span>
        </div>
        <nav className="flex flex-1 flex-wrap justify-center gap-1.5">
          {NAV.slice(0, 5).map((n, i) => (
            <span key={n} className={`rounded-full px-4 py-1.5 text-[15px] font-semibold ${i === 0 ? "bg-[#2d2a3e] text-white" : "bg-white text-[#6b6784] shadow-sm"}`}>{n}</span>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 rounded-full bg-[#ffe0cc] px-4 py-1.5 font-bold text-[#c2410c]"><Flame className="size-4" /> {STATS.streak}</div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="mb-6 text-4xl font-extrabold sm:text-5xl">يا هلا يا أنس 👋</h1>

        <div className="grid auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-4">
          {/* Prayer — lavender */}
          <section className="rounded-[32px] bg-[#e4dcff] p-6 md:col-span-2 md:row-span-2">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-bold text-[#5b4bc4]">الصلاة القادمة</span>
              <MoonStar className="size-7 text-[#5b4bc4]" />
            </div>
            <div className="mt-4 text-6xl font-extrabold text-[#3b2f99]">العصر</div>
            <div className="mt-1 font-mono text-4xl font-bold text-[#5b4bc4]" dir="ltr">01:12:09</div>
            <div className="mt-6 grid grid-cols-3 gap-2">
              {PRAYERS.map((p) => (
                <div key={p.name} className={`rounded-2xl px-3 py-2.5 ${p.next ? "bg-[#3b2f99] text-white" : "bg-white/60"} ${p.done && !p.next ? "opacity-50" : ""}`}>
                  <div className="text-[14px] font-semibold">{p.name}</div>
                  <div className="text-[13px]">{p.time}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Focus — mint */}
          <section className="rounded-[32px] bg-[#c9f2dc] p-6">
            <div className="text-sm font-bold text-[#1f7a4d]">تركيز اليوم</div>
            <div className="mt-2 text-5xl font-extrabold text-[#145c39]">{STATS.focusMin}<span className="text-xl"> د</span></div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/70"><div className="h-full rounded-full bg-[#1f9d62]" style={{ width: `${(STATS.focusMin / STATS.goalMin) * 100}%` }} /></div>
            <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#145c39] py-2.5 font-bold text-white"><Play className="size-4 fill-current" /> ابدأ</button>
          </section>

          {/* Exam — peach */}
          <section className="rounded-[32px] bg-[#ffd9c7] p-6">
            <GraduationCap className="size-7 text-[#c2410c]" />
            <div className="mt-2 text-sm font-bold text-[#c2410c]">امتحان {STATS.examName}</div>
            <div className="text-5xl font-extrabold text-[#9a3412]">{STATS.examDays}</div>
            <div className="font-semibold text-[#c2410c]">يوم متبقٍ</div>
          </section>

          {/* Today — butter */}
          <section className="rounded-[32px] bg-[#fff1b8] p-6 md:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-extrabold"><Sparkles className="size-5 text-[#b45309]" /> خطة اليوم</h2>
              <span className="rounded-full bg-white/70 px-3 py-0.5 text-sm font-bold">2/6</span>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {TODAY.map((r) => (
                <li key={r.label} className="flex items-center gap-3 rounded-2xl bg-white/75 px-3 py-2">
                  {r.kind === "check" ? (
                    <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${r.value ? "bg-[#2d2a3e] text-[#ffd86b]" : "border-2 border-[#e9d488] bg-white"}`}>{r.value && <Check className="size-5" strokeWidth={3} />}</span>
                  ) : (
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#ffe27a] text-sm font-extrabold">{r.kind === "number" ? r.value : "✎"}</span>
                  )}
                  <div className="min-w-0">
                    <div className={`truncate font-semibold ${r.kind === "check" && r.value ? "opacity-40 line-through" : ""}`}>{r.label}</div>
                    <div className="truncate text-[13px] text-[#8b7a3d]">{r.kind === "text" ? r.value : r.sub}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Week — white */}
          <section className="rounded-[32px] bg-white p-6 shadow-[0_8px_30px_-12px_rgba(45,42,62,0.15)] md:col-span-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">خطة الترم الأول</h2>
              <div className="flex gap-2">
                {WEEKS.map((w, i) => (
                  <span key={w.n} className={`rounded-2xl px-4 py-1.5 font-bold ${w.current ? "bg-[#2d2a3e] text-white" : ["bg-[#e4dcff]", "bg-[#c9f2dc]", "", "bg-[#f1eee8]"][i]}`}>الأسبوع {w.n}</span>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="text-[14px] text-[#8a86a0]">
                    <th className="pb-2 text-start font-semibold">البند</th>
                    {DAYS.map((d, i) => <th key={d} className="pb-2 font-semibold"><span className={i === TODAY_INDEX ? "rounded-full bg-[#ffd86b] px-3 py-1 text-[#2d2a3e]" : ""}>{d}</span></th>)}
                  </tr>
                </thead>
                <tbody>
                  {GRID.map((r) => (
                    <tr key={r.label}>
                      <td className="py-1.5 font-semibold">{r.label}</td>
                      {r.cells.map((c, i) => (
                        <td key={i} className="py-1.5 text-center">
                          {c === 1 ? <span className="inline-grid size-9 place-items-center rounded-2xl bg-[#c9f2dc] text-[#145c39]"><Check className="size-5" strokeWidth={3} /></span>
                            : c === 0 ? <span className="inline-grid size-9 place-items-center rounded-2xl bg-[#ffe0e0] text-lg">😅</span>
                            : c === null ? <span className="inline-block size-9 rounded-2xl bg-[#f6f3ee]" />
                            : <span className="inline-grid h-9 min-w-9 place-items-center rounded-2xl bg-[#e4dcff] px-2 text-[13px] font-bold text-[#3b2f99]">{c}</span>}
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
      <StyleSwitcher current="d" />
    </div>
  );
}
