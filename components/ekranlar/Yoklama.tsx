"use client";

import { CircleCheck, CircleHelp, Hand, Phone } from "lucide-react";
import { useDepo } from "@/lib/depo";
import type { YoklamaDurum } from "@/lib/tipler";
import { Bento, Dugme, Kart, Baslik, KimGorur } from "../ui";

export const YOKLAMA_ETIKET: Record<YoklamaDurum, { metin: string; sinif: string; simge: React.ReactNode }> = {
  guvende: { metin: "Güvende", sinif: "text-iyi bg-iyi-zemin border-iyi/30", simge: <CircleCheck aria-hidden="true" className="size-4" /> },
  yardim: { metin: "Yardım istiyor", sinif: "text-tehlike bg-tehlike-zemin border-tehlike/40", simge: <Hand aria-hidden="true" className="size-4" /> },
  bilinmiyor: { metin: "Yanıt yok", sinif: "text-soluk bg-yuzey2 border-cizgi", simge: <CircleHelp aria-hidden="true" className="size-4" /> }
};

export function AcilUyari() {
  return (
    <div role="note" className="flex items-start gap-3 rounded-2xl border-2 border-tehlike/50 bg-tehlike-zemin p-4 text-sm text-tehlike">
      <Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <p className="leading-relaxed">
        <strong className="font-semibold">Acil durumda önce 112&apos;yi arayın.</strong> Resmî duyurular için AFAD&apos;ı izleyin. Bu ekran tatbikat ve toparlanma aracıdır; ambulans veya ekip çağırmaz.
      </p>
    </div>
  );
}

export function useYoklamaSayilari() {
  const { veri } = useDepo();
  const degerler = Object.values(veri.yoklama);
  return {
    guvende: degerler.filter((x) => x === "guvende").length,
    yardim: degerler.filter((x) => x === "yardim").length,
    bilinmiyor: degerler.filter((x) => x === "bilinmiyor").length,
    toplam: degerler.length
  };
}

export function YoklamaToplam() {
  const s = useYoklamaSayilari();
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <Bento etiket="Güvende" deger={String(s.guvende)} simge={<CircleCheck className="size-4" />} />
      <Bento etiket="Yardım istiyor" deger={String(s.yardim)} simge={<Hand className="size-4" />} vurgu={s.yardim > 0} />
      <Bento etiket="Yanıt yok" deger={String(s.bilinmiyor)} simge={<CircleHelp className="size-4" />} />
    </div>
  );
}

export function YoklamaPersonel({ yonetici }: { yonetici: boolean }) {
  const d = useDepo();
  const { veri } = d;
  const sira: Record<YoklamaDurum, number> = { yardim: 0, bilinmiyor: 1, guvende: 2 };
  const liste = Object.entries(veri.yoklama).sort((a, b) => sira[a[1]] - sira[b[1]] || a[0].localeCompare(b[0], "tr", { numeric: true }));
  return (
    <div className="flex flex-col gap-4">
      <AcilUyari />
      <Kart>
        <Baslik simge={<Hand className="size-5" />} alt={veri.yoklamaAcik ? "Yoklama açık. Sağlık bilgisi sorulmaz; yalnız durum tutulur." : "Şu an açık yoklama yok."}>
          Deprem sonrası yoklama
        </Baslik>
        {yonetici ? (
          <div className="mb-4 flex flex-wrap gap-2">
            {veri.yoklamaAcik ? (
              <Dugme onClick={d.yoklamaBitir}>Yoklamayı kapat</Dugme>
            ) : (
              <Dugme tur="ana" onClick={d.yoklamaBaslat}>
                Yoklamayı başlat (tatbikat)
              </Dugme>
            )}
          </div>
        ) : null}
        {veri.yoklamaAcik ? (
          <>
            <YoklamaToplam />
            <h4 className="mb-2 mt-5 text-sm font-semibold">Daire listesi</h4>
            <ul className="flex flex-col divide-y divide-cizgi rounded-2xl border border-cizgi">
              {liste.map(([daire, durum]) => {
                const e = YOKLAMA_ETIKET[durum];
                return (
                  <li key={daire} className="flex flex-wrap items-center gap-3 px-3 py-2">
                    <span className="tabular w-10 font-semibold">{daire}</span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${e.sinif}`}>
                      {e.simge}
                      {e.metin}
                    </span>
                    <span className="flex-1" />
                    {durum !== "guvende" ? (
                      <Dugme tur={durum === "yardim" ? "ana" : "ikincil"} onClick={() => d.kapidaGordum(daire)}>
                        Kapıda gördüm, güvende
                      </Dugme>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
        <div className="mt-4">
          <KimGorur anahtar="yoklama" />
        </div>
      </Kart>
    </div>
  );
}
