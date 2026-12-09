"use client";

import { motion } from "motion/react";
import { LogOut, Moon, Presentation, Sun, Type } from "lucide-react";
import { useDepo } from "@/lib/depo";
import { ROLLER, SITE_ADI } from "@/lib/veri";
import type { Rol } from "@/lib/tipler";

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" className="fill-vurgu" />
      <rect x="7" y="10" width="7" height="15" rx="1" className="fill-vurgu-ink" opacity="0.95" />
      <rect x="18" y="10" width="7" height="15" rx="1" className="fill-vurgu-ink" opacity="0.95" />
      <rect x="14.6" y="7" width="2.8" height="18" rx="0.8" className="fill-vurgu-ink" opacity="0.55" />
      <rect x="5" y="25" width="22" height="1.6" rx="0.8" className="fill-vurgu-ink" />
    </svg>
  );
}

function Simge({ etiket, aktif, onClick, children }: { etiket: string; aktif?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      aria-pressed={aktif}
      aria-label={etiket}
      title={etiket}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border px-2.5 text-sm font-semibold transition-colors ${
        aktif ? "border-vurgu bg-vurgu-zemin text-vurgu" : "border-cizgi bg-yuzey text-ink hover:bg-yuzey2"
      }`}
    >
      {children}
    </motion.button>
  );
}

export default function UstCubuk() {
  const d = useDepo();
  const { ui } = d;
  const gece = ui.tema === "gece";
  return (
    <header className="sticky top-0 z-40 border-b border-cizgi bg-cam backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:flex-nowrap sm:px-6">
        <button type="button" onClick={() => d.rolSec(null)} className="flex min-h-11 items-center gap-2.5 rounded-xl pr-2" aria-label={`${SITE_ADI} ana ekran`}>
          <Logo />
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="font-display text-[15px] font-semibold tracking-tight">{SITE_ADI}</span>
            <span className="text-[11px] text-soluk">Demo verisi</span>
          </span>
        </button>

        {ui.rol ? (
          <nav aria-label="Rol değiştir" className="kaydir-gizli order-last flex w-full min-w-0 overflow-x-auto sm:order-none sm:ml-1 sm:w-auto">
            <div className="relative flex w-full rounded-xl border border-cizgi bg-yuzey2 p-1 sm:w-auto">
              {(Object.keys(ROLLER) as Rol[]).map((r) => {
                const aktif = ui.rol === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => d.rolSec(r)}
                    className={`relative min-h-11 flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition-colors ${aktif ? "text-vurgu-ink" : "text-soluk hover:text-ink"}`}
                  >
                    {aktif ? (
                      <motion.span layoutId="rol-hap" className="absolute inset-0 rounded-lg bg-vurgu shadow-kart" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                    ) : null}
                    <span className="relative">{ROLLER[r].ad}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        ) : null}

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <Simge etiket={gece ? "Gündüz moduna geç" : "Gece moduna geç"} onClick={d.temaDegistir}>
            {gece ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
            <span className="hidden lg:inline">{gece ? "Gündüz" : "Gece"}</span>
          </Simge>
          <Simge etiket="Büyük yazı" aktif={ui.buyukYazi} onClick={d.buyukYaziDegistir}>
            <Type aria-hidden="true" className="size-4" />
            <span className="hidden lg:inline">Büyük yazı</span>
          </Simge>
          <Simge etiket="Sunum çubuğu (S tuşu)" aktif={ui.sunumAcik} onClick={() => d.sunumDegistir()}>
            <Presentation aria-hidden="true" className="size-4" />
          </Simge>
          {ui.rol ? (
            <Simge etiket="Rolden çık" onClick={() => d.rolSec(null)}>
              <LogOut aria-hidden="true" className="size-4" />
            </Simge>
          ) : null}
        </div>
      </div>
    </header>
  );
}
