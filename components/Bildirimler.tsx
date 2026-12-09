"use client";

import { AnimatePresence, motion } from "motion/react";
import { Info, TriangleAlert, Undo2, X } from "lucide-react";
import { useDepo } from "@/lib/depo";
import { Tik } from "./ui";

export default function Bildirimler() {
  const d = useDepo();
  return (
    <div aria-live="polite" aria-relevant="additions" className={`pointer-events-none fixed inset-x-3 z-[60] flex flex-col items-end gap-2 transition-[bottom] sm:inset-x-auto sm:right-5 sm:w-[420px] ${d.ui.sunumAcik ? "bottom-28 sm:bottom-28" : "bottom-3 sm:bottom-5"}`}>
      <AnimatePresence initial={false}>
        {d.bildirimler.map((b) => (
          <motion.div
            key={b.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            role={b.tur === "uyari" ? "alert" : "status"}
            className={`pointer-events-auto flex w-full items-center gap-3 rounded-2xl border bg-yuzey px-4 py-2.5 shadow-buyuk ${
              b.tur === "uyari" ? "border-uyari/50" : b.tur === "basari" ? "border-iyi/40" : "border-cizgi"
            }`}
          >
            <span className={`shrink-0 ${b.tur === "uyari" ? "text-uyari" : b.tur === "basari" ? "text-iyi" : "text-vurgu"}`}>
              {b.tur === "basari" ? <Tik boyut={22} /> : b.tur === "uyari" ? <TriangleAlert aria-hidden="true" className="size-5" /> : <Info aria-hidden="true" className="size-5" />}
            </span>
            <p className="min-w-0 flex-1 text-sm leading-snug text-ink">{b.metin}</p>
            {b.geriAl ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => d.geriAl(b.id)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-vurgu-zemin px-3 text-sm font-semibold text-vurgu"
              >
                <Undo2 aria-hidden="true" className="size-4" />
                Geri al
              </motion.button>
            ) : null}
            <button type="button" onClick={() => d.bildirimKapat(b.id)} aria-label="Bildirimi kapat" className="grid size-11 shrink-0 place-items-center rounded-xl text-soluk hover:bg-yuzey2 hover:text-ink">
              <X aria-hidden="true" className="size-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
