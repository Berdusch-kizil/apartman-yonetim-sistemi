"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, X } from "lucide-react";
import { useEffect } from "react";
import { useDepo } from "@/lib/depo";

const SAHNELER = [
  { no: 1, ad: "Misafir ve plaka", adim: "Sakin A7 misafir ekler → Güvenlik'e geçip ad ya da plakayla arayın → İçeri al." },
  { no: 2, ad: "Arıza ve şeffaf gider", adim: "Afişten ortak arıza bildirin → Bakım'da onaylayın → Para özeti'nde Gider ekle." },
  { no: 3, ad: "Deprem yoklaması", adim: "Sakin kendi durumunu işaretler → Yönetici ya da Güvenlik listede 'Kapıda gördüm, güvende' der." },
  { no: 4, ad: "Taşınma ve temizlik", adim: "Taşınma'da A7'yi seçip taşındı olarak işaretleyin → Para özeti'ndeki ayrı satıra bakın." }
];

export default function SunumCubugu() {
  const d = useDepo();
  const { ui } = d;
  const { sunumDegistir } = d;

  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key !== "s" && e.key !== "S") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const h = e.target as HTMLElement | null;
      if (h && (h.tagName === "INPUT" || h.tagName === "TEXTAREA" || h.tagName === "SELECT" || h.isContentEditable)) return;
      sunumDegistir();
    };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [sunumDegistir]);

  const aktif = SAHNELER.find((s) => s.no === ui.sahne);

  return (
    <AnimatePresence>
      {ui.sunumAcik ? (
        <motion.aside
          aria-label="Sunum çubuğu"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
          className="fixed inset-x-2 bottom-2 z-50 mx-auto max-w-4xl rounded-2xl border border-cizgi bg-cam p-2 shadow-buyuk backdrop-blur-xl sm:bottom-4"
        >
          <div className="flex items-center gap-1.5 overflow-x-auto kaydir-gizli">
            <span className="hidden shrink-0 px-2 text-xs font-semibold uppercase tracking-[0.12em] text-soluk sm:inline">Sunum</span>
            {SAHNELER.map((s) => {
              const sec = ui.sahne === s.no;
              return (
                <button
                  key={s.no}
                  type="button"
                  aria-pressed={sec}
                  onClick={() => d.sahneSec(s.no)}
                  className={`relative min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold ${sec ? "text-vurgu-ink" : "text-ink hover:bg-yuzey2"}`}
                >
                  {sec ? <motion.span layoutId="sahne-hap" className="absolute inset-0 rounded-xl bg-vurgu" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
                  <span className="relative tabular">
                    {s.no}. {s.ad}
                  </span>
                </button>
              );
            })}
            <span className="flex-1" />
            <button type="button" onClick={d.sifirla} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-soluk hover:bg-yuzey2 hover:text-ink">
              <RotateCcw aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Demoyu sıfırla</span>
              <span className="sr-only sm:hidden">Demoyu sıfırla</span>
            </button>
            <button type="button" onClick={() => d.sunumDegistir(false)} aria-label="Sunum çubuğunu kapat" className="grid size-11 shrink-0 place-items-center rounded-xl text-soluk hover:bg-yuzey2 hover:text-ink">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          {aktif ? <p className="px-2 pb-1 pt-2 text-xs text-soluk">{aktif.adim}</p> : null}
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
