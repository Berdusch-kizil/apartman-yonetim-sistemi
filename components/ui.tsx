"use client";

import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react";
import { Eye, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { GORUNURLUK, type GorunurlukAnahtar } from "@/lib/veri";

type DugmeTur = "ana" | "ikincil" | "sessiz" | "tehlike";

const DUGME_SINIF: Record<DugmeTur, string> = {
  ana: "bg-vurgu text-vurgu-ink shadow-kart hover:brightness-110",
  ikincil: "bg-yuzey text-ink border border-cizgi hover:bg-yuzey2",
  sessiz: "bg-transparent text-ink hover:bg-yuzey2",
  tehlike: "bg-tehlike-zemin text-tehlike border border-tehlike/40 hover:brightness-105"
};

export function Dugme({
  tur = "ikincil",
  className = "",
  children,
  ...p
}: { tur?: DugmeTur; children: ReactNode } & HTMLMotionProps<"button">) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-[background-color,filter,color] disabled:cursor-not-allowed disabled:opacity-50 ${DUGME_SINIF[tur]} ${className}`}
      {...p}
    >
      {children}
    </motion.button>
  );
}

export function Kart({ children, className = "", as = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" }) {
  const Etiket = as;
  return <Etiket className={`rounded-2xl border border-cizgi bg-yuzey p-4 shadow-kart sm:p-5 ${className}`}>{children}</Etiket>;
}

export function Baslik({ children, alt, simge }: { children: ReactNode; alt?: ReactNode; simge?: ReactNode }) {
  return (
    <div className="mb-3 flex items-start gap-3">
      {simge ? <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-vurgu-zemin text-vurgu">{simge}</span> : null}
      <div className="min-w-0">
        <h3 className="font-display text-base font-semibold tracking-tight text-ink">{children}</h3>
        {alt ? <p className="mt-0.5 text-sm text-soluk">{alt}</p> : null}
      </div>
    </div>
  );
}

export function KimGorur({ anahtar }: { anahtar: GorunurlukAnahtar }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-yuzey2 px-3 py-2 text-xs leading-relaxed text-soluk">
      <Eye aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <strong className="font-semibold text-ink">Kim görür?</strong> {GORUNURLUK[anahtar].kim}
      </span>
    </p>
  );
}

type RozetTur = "notr" | "iyi" | "uyari" | "tehlike" | "vurgu";

const ROZET_SINIF: Record<RozetTur, string> = {
  notr: "bg-yuzey2 text-soluk border-cizgi",
  iyi: "bg-iyi-zemin text-iyi border-iyi/30",
  uyari: "bg-uyari-zemin text-uyari border-uyari/30",
  tehlike: "bg-tehlike-zemin text-tehlike border-tehlike/30",
  vurgu: "bg-vurgu-zemin text-vurgu border-vurgu/30"
};

export function Rozet({ tur = "notr", simge, children }: { tur?: RozetTur; simge?: ReactNode; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${ROZET_SINIF[tur]}`}>
      {simge}
      {children}
    </span>
  );
}

export function Tik({ boyut = 20, className = "" }: { boyut?: number; className?: string }) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      />
      <motion.path
        d="M7.5 12.5l3 3 6-6.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.3, ease: "easeOut" }}
      />
    </svg>
  );
}

function Rakam({ hedef }: { hedef: number }) {
  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-baseline leading-none" style={{ width: "0.62em" }}>
      <motion.span
        className="absolute left-0 top-0 flex flex-col"
        initial={{ y: "0em" }}
        animate={{ y: `${-hedef}em` }}
        transition={{ type: "spring", stiffness: 70, damping: 16, mass: 0.9 }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="block h-[1em] leading-none">
            {i}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function AkanSayi({ metin, className = "" }: { metin: string; className?: string }) {
  const karakterler = metin.split("");
  return (
    <span className={`tabular inline-flex items-baseline ${className}`}>
      <span className="sr-only">{metin}</span>
      <span aria-hidden="true" className="inline-flex items-baseline leading-none">
        {karakterler.map((k, i) =>
          /\d/.test(k) ? (
            <Rakam key={`${karakterler.length - i}`} hedef={Number(k)} />
          ) : (
            <span key={`${karakterler.length - i}-${k}`} className="relative inline-block h-[1em] overflow-hidden whitespace-pre align-baseline leading-none">
              {k}
            </span>
          )
        )}
      </span>
    </span>
  );
}

export function Bento({
  etiket,
  deger,
  alt,
  simge,
  vurgu = false,
  className = ""
}: {
  etiket: string;
  deger: string;
  alt?: ReactNode;
  simge?: ReactNode;
  vurgu?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      layout
      className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-kart ${vurgu ? "border-vurgu/40 bg-vurgu-zemin" : "border-cizgi bg-yuzey"} ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-sm font-medium text-soluk">
        <span>{etiket}</span>
        {simge ? <span aria-hidden="true" className="text-vurgu">{simge}</span> : null}
      </div>
      <AkanSayi metin={deger} className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]" />
      {alt ? <div className="text-xs text-soluk">{alt}</div> : null}
    </motion.div>
  );
}

export function Alan({
  etiket,
  ipucu,
  children
}: {
  etiket: string;
  ipucu?: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {etiket}
      </label>
      {children(id)}
      {ipucu ? <span className="text-xs text-soluk">{ipucu}</span> : null}
    </div>
  );
}

export const GIRDI_SINIF =
  "min-h-11 w-full rounded-xl border border-cizgi bg-yuzey2 px-3 text-base text-ink placeholder:text-soluk/80 focus:border-vurgu focus:outline-none focus:ring-2 focus:ring-vurgu/30";

export function Bos({ children, simge }: { children: ReactNode; simge?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dashed border-cizgi px-4 py-5 text-sm text-soluk">
      {simge}
      <span>{children}</span>
    </div>
  );
}

export function Pencere({
  acik,
  kapat,
  baslik,
  children
}: {
  acik: boolean;
  kapat: () => void;
  baslik: string;
  children: ReactNode;
}) {
  const kutu = useRef<HTMLDivElement>(null);
  const baslikId = useId();
  const kapatRef = useRef(kapat);
  useEffect(() => {
    kapatRef.current = kapat;
  }, [kapat]);
  useEffect(() => {
    if (!acik) return;
    const onceki = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      const ilk = kutu.current?.querySelector<HTMLElement>("input, textarea, select, button");
      ilk?.focus();
    }, 50);
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") kapatRef.current();
      if (e.key === "Tab" && kutu.current) {
        const odaklar = Array.from(kutu.current.querySelectorAll<HTMLElement>("button, input, textarea, select, a[href]")).filter((x) => !x.hasAttribute("disabled"));
        if (!odaklar.length) return;
        const ilk = odaklar[0];
        const son = odaklar[odaklar.length - 1];
        if (e.shiftKey && document.activeElement === ilk) {
          e.preventDefault();
          son.focus();
        } else if (!e.shiftKey && document.activeElement === son) {
          e.preventDefault();
          ilk.focus();
        }
      }
    };
    window.addEventListener("keydown", tus);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", tus);
      onceki?.focus?.();
    };
  }, [acik]);
  return (
    <AnimatePresence>
      {acik ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) kapat();
          }}
        >
          <motion.div
            ref={kutu}
            role="dialog"
            aria-modal="true"
            aria-labelledby={baslikId}
            className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-cizgi bg-yuzey p-5 shadow-buyuk sm:max-w-lg sm:rounded-3xl sm:p-6"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 id={baslikId} className="font-display text-lg font-semibold tracking-tight">
                {baslik}
              </h2>
              <Dugme tur="sessiz" aria-label="Kapat" onClick={kapat} className="-mr-2 -mt-2 px-0">
                <X aria-hidden="true" className="size-5" />
              </Dugme>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
