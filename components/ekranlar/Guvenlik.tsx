"use client";

import { useState } from "react";
import { Clock, HardHat, LogIn, LogOut, Search, TriangleAlert, Users } from "lucide-react";
import { useDepo } from "@/lib/depo";
import { plakaNormal } from "@/lib/veri";
import { Alan, Baslik, Bos, Dugme, GIRDI_SINIF, Kart, KimGorur, Rozet } from "../ui";
import { YoklamaPersonel } from "./Yoklama";

function Kapi() {
  const d = useDepo();
  const [arama, setArama] = useState("");
  const q = arama.trim().toLocaleLowerCase("tr-TR");
  const qp = plakaNormal(arama);
  const aktif = d.veri.misafirler.filter((m) => m.durum !== "cikti");
  const sonuc = q.length >= 2 ? aktif.filter((m) => m.ad.toLocaleLowerCase("tr-TR").includes(q) || (qp.length >= 2 && plakaNormal(m.plaka).includes(qp))) : [];
  const beklenen = aktif.filter((m) => m.durum === "bekleniyor").length;
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<Search className="size-5" />} alt={`Bugün beklenen misafir: ${beklenen}. Ad veya plaka yazın; liste açık gösterilmez.`}>
          Kapı araması
        </Baslik>
        <Alan etiket="Ad veya plaka" ipucu="En az 2 karakter. Arama yalnız Güvenlik ekranında bulunur.">
          {(id) => (
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-soluk" />
              <input id={id} type="search" className={`${GIRDI_SINIF} pl-9`} value={arama} onChange={(e) => setArama(e.target.value)} placeholder="Mert ya da 26 KR" autoComplete="off" />
            </div>
          )}
        </Alan>
        <div className="mt-3" aria-live="polite">
          {q.length < 2 ? null : sonuc.length === 0 ? (
            <Bos>Eşleşen kayıt yok. Daireyi interkomdan arayın.</Bos>
          ) : (
            <ul className="flex flex-col divide-y divide-cizgi">
              {sonuc.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m.ad}</p>
                    <p className="tabular text-sm text-soluk">
                      {m.plaka || "Plaka yok"} · Daire {m.daire}
                    </p>
                  </div>
                  {m.durum === "bekleniyor" ? (
                    <>
                      <Rozet tur="uyari" simge={<Clock aria-hidden="true" className="size-3.5" />}>
                        Bekleniyor
                      </Rozet>
                      <Dugme tur="ana" onClick={() => d.misafirIceriAl(m.id)}>
                        <LogIn aria-hidden="true" className="size-4" />
                        İçeri al
                      </Dugme>
                    </>
                  ) : (
                    <Rozet tur="iyi" simge={<LogIn aria-hidden="true" className="size-3.5" />}>
                      İçeride
                    </Rozet>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-4">
          <KimGorur anahtar="misafir" />
        </div>
      </Kart>
    </div>
  );
}

function Iceridekiler() {
  const d = useDepo();
  const liste = d.veri.misafirler.filter((m) => m.durum === "iceride");
  return (
    <Kart>
      <Baslik simge={<Users className="size-5" />} alt={`Şu an içeride: ${liste.length}`}>
        İçeridekiler
      </Baslik>
      {liste.length === 0 ? (
        <Bos>İçeride misafir yok.</Bos>
      ) : (
        <ul className="flex flex-col divide-y divide-cizgi">
          {liste.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{m.ad}</p>
                <p className="tabular text-sm text-soluk">
                  {m.plaka || "Plaka yok"} · Daire {m.daire} · Giriş {m.saat}
                </p>
              </div>
              <Dugme onClick={() => d.misafirCikis(m.id)}>
                <LogOut aria-hidden="true" className="size-4" />
                Çıkış
              </Dugme>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4">
        <KimGorur anahtar="misafir" />
      </div>
    </Kart>
  );
}

function UstaGirisi() {
  const { veri } = useDepo();
  const izinler = veri.arizalar.filter((a) => a.ustaIzni && a.durum === "onayli");
  const ortak = veri.arizalar.filter((a) => a.kapsam === "ortak" && a.durum === "onayli");
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<HardHat className="size-5" />} alt="Yalnız giriş izni; arıza ayrıntısı gösterilmez.">
          Usta giriş izinleri
        </Baslik>
        {izinler.length === 0 ? (
          <Bos>Bugün izinli usta yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {izinler.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2.5">
                <HardHat aria-hidden="true" className="size-4 text-vurgu" />
                <span className="font-semibold">{a.kapsam === "ortak" ? "Ortak alan" : `Daire ${a.daire}`}</span>
                <span className="text-sm text-soluk">usta girişine izin var</span>
              </li>
            ))}
          </ul>
        )}
      </Kart>
      <Kart>
        <Baslik simge={<TriangleAlert className="size-5" />} alt="Yönetici onaylı ortak arızaların yalnız başlığı.">
          Onaylı ortak arızalar
        </Baslik>
        {ortak.length === 0 ? (
          <Bos>Onaylı ortak arıza yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {ortak.map((a) => (
              <li key={a.id} className="flex items-center gap-2 py-2.5 font-semibold">
                <TriangleAlert aria-hidden="true" className="size-4 text-uyari" />
                {a.baslik}
              </li>
            ))}
          </ul>
        )}
      </Kart>
    </div>
  );
}

export default function GuvenlikEkrani({ sekme }: { sekme: string }) {
  if (sekme === "iceride") return <Iceridekiler />;
  if (sekme === "usta") return <UstaGirisi />;
  if (sekme === "yoklama") return <YoklamaPersonel yonetici={false} />;
  return <Kapi />;
}
