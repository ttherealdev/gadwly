import { Lalezar, Cairo } from "next/font/google";
import { Check, X, ArrowLeft, Zap } from "lucide-react";
import { DAYS, GRID, NAV, PRAYERS, STATS, TODAY, TODAY_INDEX, WEEKS } from "@/components/style-preview/mock";
import { StyleSwitcher } from "@/components/style-preview/switcher";

const display = Lalezar({ subsets: ["arabic", "latin"], weight: "400", variable: "--display" });
const body = Cairo({ subsets: ["arabic", "latin"], weight: ["500", "700", "900"] });
const box = "border-[3px] border-black bg-white shadow-[6px_6px_0_#000]";
const D = "font-[family-name:var(--display)]";

export const metadata = { title: "Style E — Neo-Brutalist" };

/** Style E — Neo-Brutalist: thick black outlines, hard offset shadows, loud flat colors, poster type. */
export default function StyleE() {
  return (
    <div dir="rtl" className={`${body.className} ${display.variable} min-h-dvh bg-[#fff6d6] text-black`}>
      <header className="border-b-[3px] border-black bg-[#ff5c39]">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
          <span className={`${D} text-4xl`}>جدولي</span>
          <nav className="hidden flex-1 gap-2 md:flex">
            {NAV.slice(0, 6).map((n, i) => (
              <span key={n} className={`border-[3px] border-black px-3 py-1 text-sm font-black ${i === 0 ? "bg-black text-[#ffe14d]" : "bg-white"}`}>{n}</span>
            ))}
          </nav>
          <span className="ms-auto border-[3px] border-black bg-[#ffe14d] px-3 py-1 font-black">🔥 {STATS.streak}</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className={`${D} text-6xl leading-tight sm:text-7xl`}>
          يلّا يا <span className="bg-[#7cf5c4] px-2">أنس!</span>
        </h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section className={`${box} bg-[#4d7cff] p-6 text-white lg:col-span-2`}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-block border-[3px] border-black bg-white px-2 text-sm font-black text-black">الصلاة القادمة</div>
                <div className={`${D} mt-2 text-7xl`}>العصر</div>
              </div>
              <div className="border-[3px] border-black bg-black px-4 py-2 font-mono text-5xl font-bold text-[#ffe14d]" dir="ltr">01:12:09</div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {PRAYERS.map((p) => (
                <div key={p.name} className={`border-[3px] border-black px-2 py-2 text-center font-black ${p.next ? "bg-[#ffe14d] text-black shadow-[4px_4px_0_#000]" : p.done ? "bg-[#3358d4] text-white/70 line-through" : "bg-white text-black"}`}>
                  <div className="text-sm">{p.name}</div>
                  <div className="text-xs">{p.time}</div>
                </div>
              ))}
            </div>
          </section>

          <section className={`${box} bg-[#7cf5c4] p-6`}>
            <div className="flex items-center gap-2 text-lg font-black"><Zap className="size-5 fill-black" /> تركيز اليوم</div>
            <div className={`${D} mt-2 text-7xl`}>{STATS.focusMin}<span className="text-3xl"> د</span></div>
            <div className="mt-3 h-6 border-[3px] border-black bg-white"><div className="h-full bg-black" style={{ width: `${(STATS.focusMin / STATS.goalMin) * 100}%` }} /></div>
            <button className="mt-5 flex w-full items-center justify-center gap-2 border-[3px] border-black bg-[#ff5c39] py-3 text-lg font-black shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">
              ابدأ الآن <ArrowLeft className="size-5" strokeWidth={3} />
            </button>
          </section>

          <section className={`${box} p-6`}>
            <h2 className={`${D} mb-4 text-3xl`}>خطة اليوم</h2>
            <ul className="space-y-2.5">
              {TODAY.map((r) => (
                <li key={r.label} className="flex items-center gap-3 border-[3px] border-black px-3 py-2">
                  {r.kind === "check" ? (
                    <span className={`grid size-8 shrink-0 place-items-center border-[3px] border-black ${r.value ? "bg-[#7cf5c4]" : "bg-white"}`}>{r.value && <Check className="size-5" strokeWidth={4} />}</span>
                  ) : (
                    <span className="grid size-8 shrink-0 place-items-center border-[3px] border-black bg-[#ffe14d] text-sm font-black">{r.kind === "number" ? r.value : "✎"}</span>
                  )}
                  <div className="min-w-0">
                    <div className={`truncate font-black ${r.kind === "check" && r.value ? "line-through decoration-[3px]" : ""}`}>{r.label}</div>
                    <div className="truncate text-xs font-bold text-black/60">{r.kind === "text" ? r.value : r.sub}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={`${box} p-6 lg:col-span-2`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className={`${D} text-3xl`}>خطة الترم الأول</h2>
              <div className="flex gap-2">
                {WEEKS.map((w) => (
                  <span key={w.n} className={`border-[3px] border-black px-3 py-1 font-black ${w.current ? "bg-[#ff5c39] shadow-[3px_3px_0_#000]" : "bg-white"}`}>أسبوع {w.n}</span>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse">
                <thead>
                  <tr>
                    <th className="border-[3px] border-black bg-black p-2 text-start text-sm font-black text-white">البند</th>
                    {DAYS.map((d, i) => <th key={d} className={`border-[3px] border-black p-2 text-sm font-black ${i === TODAY_INDEX ? "bg-[#ffe14d]" : "bg-white"}`}>{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {GRID.map((r) => (
                    <tr key={r.label}>
                      <td className="border-[3px] border-black p-2 text-sm font-black">{r.label}</td>
                      {r.cells.map((c, i) => (
                        <td key={i} className={`border-[3px] border-black p-1 text-center ${c === 1 ? "bg-[#7cf5c4]" : c === 0 ? "bg-[#ffb4a3]" : ""}`}>
                          {c === 1 ? <Check className="mx-auto size-5" strokeWidth={4} /> : c === 0 ? <X className="mx-auto size-5" strokeWidth={4} /> : c === null ? null : <span className="text-sm font-black">{c}</span>}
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
      <StyleSwitcher current="e" />
    </div>
  );
}
