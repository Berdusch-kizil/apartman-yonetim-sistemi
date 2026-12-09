"use client";

import { AnimatePresence, motion } from "motion/react";
import { SEKMELER, useDepo } from "@/lib/depo";
import { ROLLER } from "@/lib/veri";
import GuvenlikEkrani from "./ekranlar/Guvenlik";
import SakinEkrani from "./ekranlar/Sakin";
import YoneticiEkrani from "./ekranlar/Yonetici";

export default function RolPaneli() {
  const d = useDepo();
  const { ui } = d;
  if (!ui.rol) return null;
  const rol = ui.rol;
  const sekmeler = SEKMELER[rol];
  return (
    <div className="flex flex-col gap-4">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={rol}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="rounded-3xl border border-cizgi bg-yuzey p-4 shadow-kart sm:p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-soluk">{ROLLER[rol].ad}</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{ROLLER[rol].alt}</h1>
          <p className="mt-1 text-sm text-soluk">Demo verisi · Veriler yalnızca yetkili rollere açıktır.</p>
        </motion.div>
      </AnimatePresence>

      <nav aria-label={`${ROLLER[rol].ad} ekranları`} className="kaydir-gizli -mx-1 overflow-x-auto px-1">
        <div className="relative flex w-max min-w-full gap-1 rounded-2xl border border-cizgi bg-yuzey2 p-1">
          {sekmeler.map((s) => {
            const aktif = ui.sekme === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={aktif ? "page" : undefined}
                onClick={() => d.sekmeSec(s.id)}
                className={`relative min-h-11 flex-1 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold transition-colors ${aktif ? "text-ink" : "text-soluk hover:text-ink"}`}
              >
                {aktif ? (
                  <motion.span layoutId="sekme-hap" className="absolute inset-0 rounded-xl border border-cizgi bg-yuzey shadow-kart" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                ) : null}
                <span className="relative">{s.ad}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${rol}-${ui.sekme}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: "spring", stiffness: 360, damping: 32 }}
        >
          {rol === "sakin" ? <SakinEkrani sekme={ui.sekme} /> : rol === "yonetici" ? <YoneticiEkrani sekme={ui.sekme} /> : <GuvenlikEkrani sekme={ui.sekme} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
