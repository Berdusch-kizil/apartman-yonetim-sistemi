"use client";

import { motion } from "motion/react";
import { ArrowRight, Building2, Lightbulb, QrCode, ShieldCheck, UserRound, Wallet } from "lucide-react";
import { useDepo } from "@/lib/depo";
import { ROLLER, SITE_ADI } from "@/lib/veri";
import type { Rol } from "@/lib/tipler";
import { Rozet } from "./ui";

const SIMGE: Record<Rol, React.ReactNode> = {
  sakin: <UserRound className="size-5" />,
  yonetici: <Wallet className="size-5" />,
  guvenlik: <ShieldCheck className="size-5" />
};

export default function Vitrin() {
  const d = useDepo();
  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-3xl border border-cizgi bg-yuzey p-5 shadow-kart sm:p-6">
        <div className="mb-3 flex flex-wrap gap-2">
          <Rozet tur="vurgu" simge={<Building2 aria-hidden="true" className="size-3.5" />}>
            Demo verisi
          </Rozet>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{SITE_ADI}</h1>
        <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-soluk">
          İki blok, altı kat, yirmi dört daire. Misafir, arıza, aidat ve deprem yoklaması tek yerde; her bilgi yalnız ilgili kişiye açılır.
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-ink">
          <ShieldCheck aria-hidden="true" className="size-4 text-vurgu" />
          Veriler yalnızca yetkili rollere açıktır.
        </p>
      </section>

      <section aria-labelledby="rol-baslik" className="rounded-3xl border border-cizgi bg-yuzey p-5 shadow-kart sm:p-6">
        <h2 id="rol-baslik" className="font-display text-base font-semibold tracking-tight">
          Rol seçin
        </h2>
        <p className="mb-4 text-sm text-soluk">Demo için bir rolle giriş yapın.</p>
        <ul className="flex flex-col gap-2.5">
          {(Object.keys(ROLLER) as Rol[]).map((r, i) => (
            <motion.li key={r} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                whileHover={{ y: -2 }}
                onClick={() => d.rolSec(r)}
                className="group flex min-h-16 w-full items-center gap-4 rounded-2xl border border-cizgi bg-yuzey2 px-4 py-3 text-left transition-colors hover:border-vurgu/60"
              >
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-vurgu-zemin text-vurgu">
                  {SIMGE[r]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{ROLLER[r].ad}</span>
                  <span className="block text-sm text-soluk">{ROLLER[r].alt}</span>
                  <span className="mt-0.5 block text-xs text-soluk">{ROLLER[r].aciklama}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-soluk transition-transform group-hover:translate-x-1" />
              </motion.button>
            </motion.li>
          ))}
        </ul>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => d.modalAc("afis")}
          className="flex min-h-11 items-center gap-3 rounded-2xl border border-cizgi bg-yuzey p-4 text-left shadow-kart hover:border-vurgu/60"
        >
          <QrCode aria-hidden="true" className="size-6 shrink-0 text-vurgu" />
          <span>
            <span className="block text-sm font-semibold underline decoration-vurgu/40 underline-offset-4">Asansör afişi</span>
            <span className="block text-xs text-soluk">Girişsiz ortak alan arızası bildir</span>
          </span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => d.modalAc("fikirler")}
          className="flex min-h-11 items-center gap-3 rounded-2xl border border-cizgi bg-yuzey p-4 text-left shadow-kart hover:border-vurgu/60"
        >
          <Lightbulb aria-hidden="true" className="size-6 shrink-0 text-vurgu" />
          <span>
            <span className="block text-sm font-semibold underline decoration-vurgu/40 underline-offset-4">Gelecek fikirler</span>
            <span className="block text-xs text-soluk">Notlar ve bilerek yapılmayanlar</span>
          </span>
        </motion.button>
      </div>
    </div>
  );
}
