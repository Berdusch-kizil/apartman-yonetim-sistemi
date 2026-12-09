"use client";

import { useCallback, useState } from "react";
import { Lightbulb, Send } from "lucide-react";
import { useDepo } from "@/lib/depo";
import { GELECEK_FIKIRLER } from "@/lib/veri";
import { Alan, Dugme, GIRDI_SINIF, KimGorur, Pencere, Tik } from "./ui";

const KONUMLAR = ["Asansör", "Giriş holü", "Otopark", "Bahçe", "Merdiven boşluğu", "Çatı"];

function AfisFormu({ kapat }: { kapat: () => void }) {
  const d = useDepo();
  const [konum, setKonum] = useState(KONUMLAR[0]);
  const [aciklama, setAciklama] = useState("");
  const [gonderildi, setGonderildi] = useState(false);

  if (gonderildi) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <span className="text-iyi">
          <Tik boyut={48} />
        </span>
        <p className="font-semibold">Bildiriminiz Yönetici&apos;ye iletildi.</p>
        <p className="max-w-sm text-sm text-soluk">Yönetici onaylayana kadar binada işaret çıkmaz. Onaylanınca cam asansör çekirdeğinde görünür.</p>
        <Dugme tur="ana" onClick={kapat}>
          Tamam
        </Dugme>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        d.arizaBildir({
          baslik: `${konum}: ${aciklama.trim().slice(0, 48) || "arıza"}`,
          aciklama: aciklama.trim(),
          kapsam: "ortak",
          daire: null,
          kaynak: "afis"
        });
        setGonderildi(true);
      }}
    >
      <p className="text-sm text-soluk">Giriş gerekmez. Ad, daire veya telefon sorulmaz.</p>
      <Alan etiket="Nerede?">
        {(id) => (
          <select id={id} className={GIRDI_SINIF} value={konum} onChange={(e) => setKonum(e.target.value)}>
            {KONUMLAR.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
      </Alan>
      <Alan etiket="Ne oldu?" ipucu="Kısa ve net yazın; örnek: Kapı kapanırken sarsılıyor.">
        {(id) => (
          <textarea
            id={id}
            required
            minLength={4}
            rows={3}
            className={`${GIRDI_SINIF} py-2`}
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
            placeholder="Asansör 3. katta düzgün hizalanmıyor"
          />
        )}
      </Alan>
      <KimGorur anahtar="arizaOrtak" />
      <Dugme tur="ana" type="submit">
        <Send aria-hidden="true" className="size-4" />
        Bildir
      </Dugme>
    </form>
  );
}

export default function Pencereler() {
  const d = useDepo();
  const { modalAc } = d;
  const kapat = useCallback(() => modalAc(null), [modalAc]);
  return (
    <>
      <Pencere acik={d.ui.modal === "afis"} kapat={kapat} baslik="Asansör afişi · Ortak alan arızası">
        <AfisFormu kapat={kapat} />
      </Pencere>
      <Pencere acik={d.ui.modal === "fikirler"} kapat={kapat} baslik="Gelecek fikirler">
        <ul className="flex flex-col gap-3">
          {GELECEK_FIKIRLER.map((f) => (
            <li key={f.baslik} className="flex gap-3 rounded-2xl border border-cizgi bg-yuzey2 p-4">
              <Lightbulb aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-vurgu" />
              <div>
                <p className="text-sm font-semibold">{f.baslik}</p>
                <p className="mt-1 text-sm text-soluk">{f.metin}</p>
              </div>
            </li>
          ))}
        </ul>
      </Pencere>
    </>
  );
}
