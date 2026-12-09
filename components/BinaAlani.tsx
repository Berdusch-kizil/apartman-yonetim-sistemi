"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { Box, ChevronDown, ChevronUp, DoorOpen, Layers, LocateFixed, PenLine, Square, TriangleAlert } from "lucide-react";
import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { useDepo } from "@/lib/depo";
import type { Odak } from "@/lib/tipler";
import Cephe2B from "./bina/Cephe2B";

const Sahne3B = dynamic(() => import("./bina/Sahne3B"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-sm text-soluk">
      <span>3B maket hazırlanıyor…</span>
    </div>
  )
});

class HataSiniri extends Component<{ children: ReactNode; onHata: () => void }, { hata: boolean }> {
  state = { hata: false };
  static getDerivedStateFromError() {
    return { hata: true };
  }
  componentDidCatch() {
    this.props.onHata();
  }
  render() {
    return this.state.hata ? null : this.props.children;
  }
}

function Anahtar({ acik, onClick, simge, children }: { acik: boolean; onClick: () => void; simge: ReactNode; children: ReactNode }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={acik}
      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${
        acik ? "border-vurgu bg-vurgu text-vurgu-ink" : "border-cizgi bg-yuzey text-ink hover:bg-yuzey2"
      }`}
    >
      <span aria-hidden="true">{simge}</span>
      {children}
    </motion.button>
  );
}

const ODAKLAR: { id: Odak; ad: string }[] = [
  { id: "genel", ad: "Genel" },
  { id: "bariyer", ad: "Giriş bariyeri" },
  { id: "asansor", ad: "Cam asansör" },
  { id: "A7", ad: "A7" }
];

export default function BinaAlani() {
  const d = useDepo();
  const { ui, veri } = d;
  const [sayac, setSayac] = useState(0);
  const [hata3b, setHata3b] = useState(false);
  const rolVar = ui.rol !== null;
  const gece = ui.tema === "gece";

  useEffect(() => {
    setSayac((s) => s + 1);
  }, [ui.rol, ui.sahne]);

  const ortakArizalar = useMemo(() => veri.arizalar.filter((a) => a.kapsam === "ortak" && a.durum === "onayli"), [veri.arizalar]);
  const ortakAriza = ortakArizalar.length > 0;
  const uc = ui.gorunum === "3b" && ui.webgl && !hata3b;

  const ortak = {
    daireler: veri.daireler,
    rolVar,
    gece,
    seciliDaire: ui.seciliDaire,
    uzerindeDaire: ui.uzerindeDaire,
    katVurgu: ui.katVurgu,
    teknik: ui.teknik,
    seciliKat: ui.seciliKat,
    bariyerAcik: veri.bariyerAcik,
    ortakAriza,
    onDaireSec: (id: string) => d.daireSec(id),
    onDaireUzerinde: d.daireUzerinde
  };

  return (
    <section aria-labelledby="maket-baslik" className="overflow-hidden rounded-3xl border border-cizgi bg-yuzey shadow-buyuk">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cizgi px-4 py-3 sm:px-5">
        <div>
          <h2 id="maket-baslik" className="font-display text-base font-semibold tracking-tight">
            Mimari maket
          </h2>
          <p className="text-xs text-soluk">A Blok ve B Blok · 6 kat · 24 daire</p>
        </div>
        <div role="group" aria-label="Görünüm" className="relative flex rounded-xl border border-cizgi bg-yuzey2 p-1">
          {(
            [
              { id: "3b", ad: "3B Maket", simge: <Box className="size-4" /> },
              { id: "2b", ad: "2B Mimari Cephe", simge: <Square className="size-4" /> }
            ] as const
          ).map((g) => {
            const aktif = (g.id === "3b") === uc;
            const kapali = g.id === "3b" && (!ui.webgl || hata3b);
            return (
              <button
                key={g.id}
                type="button"
                disabled={kapali}
                aria-pressed={aktif}
                onClick={() => d.gorunumSec(g.id)}
                className="relative inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold disabled:opacity-50"
              >
                {aktif ? (
                  <motion.span layoutId="gorunum-hap" className="absolute inset-0 rounded-lg bg-yuzey shadow-kart" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                ) : null}
                <span aria-hidden="true" className="relative">
                  {g.simge}
                </span>
                <span className="relative">{g.ad}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`relative h-[300px] sm:h-[400px] lg:h-[520px] ${gece ? "bg-[#0d1119]" : "bg-[#e9eef2]"}`}>
        {uc ? (
          <HataSiniri
            onHata={() => {
              setHata3b(true);
              d.gorunumSec("2b");
              d.bildir("3B maket bu cihazda açılamadı; 2B mimari cephe gösteriliyor.", "uyari");
            }}
          >
            <Sahne3B {...ortak} odak={ui.odak} odakSayac={sayac} azHareket={ui.azHareket} />
          </HataSiniri>
        ) : (
          <div className="h-full w-full p-2">
            <Cephe2B {...ortak} />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-col items-start gap-2">
          <AnimatePresence>
            {rolVar && ortakAriza ? (
              <motion.div
                key="ariza"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex max-w-full items-center gap-2 rounded-xl border border-uyari/40 bg-uyari-zemin px-3 py-2 text-xs font-semibold text-uyari shadow-kart"
              >
                <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
                <span className="truncate">Asansör çekirdeği: onaylı ortak arıza · {ortakArizalar[0].baslik}</span>
              </motion.div>
            ) : null}
            {veri.bariyerAcik ? (
              <motion.div
                key="bariyer"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2 rounded-xl border border-iyi/40 bg-iyi-zemin px-3 py-2 text-xs font-semibold text-iyi shadow-kart"
              >
                <DoorOpen aria-hidden="true" className="size-4" />
                Giriş bariyeri açık
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {uc ? (
          <p className="pointer-events-none absolute bottom-2 right-3 hidden rounded-lg bg-cam px-2 py-1 text-[11px] text-soluk backdrop-blur sm:block">
            Sürükle: döndür · Tekerlek: yakınlaştır · Daireye tıkla: seç
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 border-t border-cizgi px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Anahtar acik={ui.katVurgu} onClick={d.katVurguDegistir} simge={<Layers className="size-4" />}>
            Kat vurgusu
          </Anahtar>
          <div role="group" aria-label="Vurgulanan kat" className="flex items-center gap-1 rounded-xl border border-cizgi bg-yuzey2 p-1">
            <button
              type="button"
              aria-label="Bir kat aşağı"
              disabled={ui.seciliKat <= 1}
              onClick={() => d.katSec(Math.max(1, ui.seciliKat - 1))}
              className="grid size-11 place-items-center rounded-lg hover:bg-yuzey disabled:opacity-40"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
            </button>
            <span className="tabular min-w-14 text-center text-sm font-semibold" aria-live="polite">
              {ui.seciliKat}. kat
            </span>
            <button
              type="button"
              aria-label="Bir kat yukarı"
              disabled={ui.seciliKat >= 6}
              onClick={() => d.katSec(Math.min(6, ui.seciliKat + 1))}
              className="grid size-11 place-items-center rounded-lg hover:bg-yuzey disabled:opacity-40"
            >
              <ChevronUp aria-hidden="true" className="size-4" />
            </button>
          </div>
          <Anahtar acik={ui.teknik} onClick={d.teknikDegistir} simge={<PenLine className="size-4" />}>
            Teknik çizim
          </Anahtar>
        </div>
        {uc ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Kamera odağı">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-soluk">
              <LocateFixed aria-hidden="true" className="size-4" />
              Kamera
            </span>
            {ODAKLAR.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={ui.odak === o.id}
                onClick={() => {
                  d.odakSec(o.id);
                  setSayac((s) => s + 1);
                }}
                className={`min-h-11 rounded-xl px-3 text-sm font-medium transition-colors ${ui.odak === o.id ? "bg-vurgu-zemin text-vurgu" : "text-soluk hover:bg-yuzey2 hover:text-ink"}`}
              >
                {o.ad}
              </button>
            ))}
          </div>
        ) : null}
        <p className="text-xs leading-relaxed text-soluk">
          {rolVar
            ? "Gece modunda sıcak pencere ışığı yalnızca oturulan daireyi gösterir; başka bir anlam taşımaz."
            : "Giriş öncesinde 24 pencerenin tümü eşit ve nötrdür; doluluk ve aile bilgisi yalnız rol seçildikten sonra açılır."}
          {!ui.webgl ? " Bu cihazda WebGL bulunmadığı için 2B mimari cephe gösteriliyor." : ""}
          {ui.azHareket && ui.webgl ? " Hareket azaltma açık olduğu için animasyonlar kısaltıldı." : ""}
        </p>
      </div>
    </section>
  );
}
