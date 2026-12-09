"use client";

import { AnimatePresence, motion } from "motion/react";
import { DoorClosed, House, X } from "lucide-react";
import { useDepo } from "@/lib/depo";
import type { Blok } from "@/lib/tipler";

export default function DaireMatrisi() {
  const d = useDepo();
  const { veri, ui } = d;
  const rolVar = ui.rol !== null;
  const secili = veri.daireler.find((x) => x.id === ui.seciliDaire) ?? null;
  const dolu = veri.daireler.filter((x) => x.dolu).length;

  const blok = (b: Blok) => {
    const liste = veri.daireler.filter((x) => x.blok === b);
    const katlar = [6, 5, 4, 3, 2, 1];
    return (
      <div className="flex-1">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-soluk">{b} Blok</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {katlar.flatMap((k) =>
            liste
              .filter((x) => x.kat === k)
              .map((x) => {
                const s = ui.seciliDaire === x.id;
                const u = ui.uzerindeDaire === x.id;
                const etiket = rolVar ? `${x.id}, ${x.kat}. kat, ${x.dolu ? "dolu" : "boş"}` : `${x.id}, ${x.kat}. kat`;
                return (
                  <motion.button
                    key={x.id}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    aria-pressed={s}
                    aria-label={etiket}
                    onClick={() => d.daireSec(s ? null : x.id)}
                    onMouseEnter={() => d.daireUzerinde(x.id)}
                    onMouseLeave={() => d.daireUzerinde(null)}
                    onFocus={() => d.daireUzerinde(x.id)}
                    onBlur={() => d.daireUzerinde(null)}
                    className={`relative flex min-h-11 items-center justify-between gap-1 rounded-xl border px-2.5 text-sm font-semibold transition-colors ${
                      s
                        ? "border-vurgu bg-vurgu text-vurgu-ink"
                        : u
                          ? "border-vurgu/60 bg-vurgu-zemin text-ink"
                          : "border-cizgi bg-yuzey2 text-ink hover:border-vurgu/50"
                    } ${ui.katVurgu && x.kat !== ui.seciliKat && !s ? "border-dashed !text-soluk" : ""}`}
                  >
                    <span className="tabular">{x.id}</span>
                    {rolVar ? (
                      x.dolu ? (
                        <House aria-hidden="true" className="size-3.5 opacity-70" />
                      ) : (
                        <span className="flex items-center gap-0.5 text-[10px] font-semibold uppercase opacity-80">
                          <DoorClosed aria-hidden="true" className="size-3.5" />
                          Boş
                        </span>
                      )
                    ) : null}
                  </motion.button>
                );
              })
          )}
        </div>
      </div>
    );
  };

  return (
    <section aria-labelledby="matris-baslik" className="rounded-3xl border border-cizgi bg-yuzey p-4 shadow-kart sm:p-5">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 id="matris-baslik" className="font-display text-base font-semibold tracking-tight">
            Daire seçimi
          </h2>
          <p className="text-xs text-soluk">Maketteki seçimle eşzamanlı çalışır.</p>
        </div>
        {rolVar ? (
          <p className="text-right text-xs text-soluk">
            <span className="tabular font-semibold text-ink">{dolu}</span> dolu · <span className="tabular font-semibold text-ink">{24 - dolu}</span> boş
          </p>
        ) : null}
      </div>
      <div className="flex gap-4">
        {blok("A")}
        <div aria-hidden="true" className="w-px self-stretch bg-cizgi" />
        {blok("B")}
      </div>
      <AnimatePresence initial={false}>
        {secili ? (
          <motion.div
            key="secim"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-yuzey2 px-4 py-2">
              <p className="text-sm" aria-live="polite">
                <strong className="font-semibold">{secili.id}</strong>
                <span className="text-soluk"> · {secili.blok} Blok, {secili.kat}. kat</span>
                {rolVar ? <span className="text-soluk"> · {secili.dolu ? `Dolu${secili.soyad ? `, ${secili.soyad} ailesi` : ""}` : "Boş"}</span> : null}
              </p>
              <button type="button" onClick={() => d.daireSec(null)} aria-label="Seçimi kaldır" className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-yuzey">
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
