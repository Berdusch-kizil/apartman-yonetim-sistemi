"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { DepoSaglayici, useDepo } from "@/lib/depo";
import BinaAlani from "./BinaAlani";
import Bildirimler from "./Bildirimler";
import DaireMatrisi from "./DaireMatrisi";
import Pencereler from "./Pencereler";
import RolPaneli from "./RolPaneli";
import SunumCubugu from "./SunumCubugu";
import UstCubuk from "./UstCubuk";
import Vitrin from "./Vitrin";

function Duzen() {
  const { ui } = useDepo();
  return (
    <>
      <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-xl focus:bg-vurgu focus:px-4 focus:py-3 focus:text-vurgu-ink">
        İçeriğe geç
      </a>
      <UstCubuk />
      <main id="icerik" className="mx-auto grid max-w-[1440px] gap-4 px-3 pb-28 pt-4 sm:px-6 sm:pt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <BinaAlani />
          <DaireMatrisi />
        </div>
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={ui.rol ? "rol" : "vitrin"}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
            >
              {ui.rol ? <RolPaneli /> : <Vitrin />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <footer className="mx-auto max-w-[1440px] px-3 pb-24 text-xs text-soluk sm:px-6">
        Koru Rezidans · Demo verisi · Veriler yalnızca yetkili rollere açıktır. Sunum çubuğu için S tuşuna basın.
      </footer>
      <Pencereler />
      <SunumCubugu />
      <Bildirimler />
    </>
  );
}

export default function Uygulama() {
  return (
    <MotionConfig reducedMotion="user">
      <DepoSaglayici>
        <Duzen />
      </DepoSaglayici>
    </MotionConfig>
  );
}
