"use client";

import { useState } from "react";
import {
  CalendarClock,
  CircleCheck,
  Clock,
  FileCheck2,
  Hammer,
  Hand,
  HandHelping,
  LogIn,
  LogOut,
  Megaphone,
  Plus,
  Receipt,
  Trash2,
  UserPlus,
  Wrench
} from "lucide-react";
import { useDepo } from "@/lib/depo";
import type { Ariza, ArizaKapsam, Ilan, MisafirDurum } from "@/lib/tipler";
import { AIDAT, SAKIN_DAIRE, para } from "@/lib/veri";
import { Alan, Baslik, Bento, Bos, Dugme, GIRDI_SINIF, Kart, KimGorur, Rozet } from "../ui";
import { AcilUyari, YOKLAMA_ETIKET, YoklamaToplam } from "./Yoklama";

const MISAFIR_DURUM: Record<MisafirDurum, { metin: string; tur: "uyari" | "iyi" | "notr"; simge: React.ReactNode }> = {
  bekleniyor: { metin: "Bekleniyor", tur: "uyari", simge: <Clock aria-hidden="true" className="size-3.5" /> },
  iceride: { metin: "İçeride", tur: "iyi", simge: <LogIn aria-hidden="true" className="size-3.5" /> },
  cikti: { metin: "Çıktı", tur: "notr", simge: <LogOut aria-hidden="true" className="size-3.5" /> }
};

export function ArizaRozet({ a }: { a: Ariza }) {
  if (a.durum === "cozuldu") return <Rozet tur="iyi" simge={<CircleCheck aria-hidden="true" className="size-3.5" />}>Çözüldü</Rozet>;
  if (a.durum === "onayli") return <Rozet tur="vurgu" simge={<Wrench aria-hidden="true" className="size-3.5" />}>Onaylandı, işlemde</Rozet>;
  return <Rozet tur="uyari" simge={<Clock aria-hidden="true" className="size-3.5" />}>Yönetici onayı bekliyor</Rozet>;
}

function SakinMisafir() {
  const d = useDepo();
  const [ad, setAd] = useState("");
  const [plaka, setPlaka] = useState("");
  const benim = d.veri.misafirler.filter((m) => m.daire === SAKIN_DAIRE);
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<UserPlus className="size-5" />} alt="Gelince Güvenlik adı veya plakayı arayıp sizi aramadan içeri alır.">
          Misafir ekle
        </Baslik>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ad.trim()) return;
            d.misafirEkle(ad.trim(), plaka.trim());
            setAd("");
            setPlaka("");
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Alan etiket="Ad soyad">
              {(id) => <input id={id} required className={GIRDI_SINIF} value={ad} onChange={(e) => setAd(e.target.value)} placeholder="Mert Yılmaz" autoComplete="off" />}
            </Alan>
            <Alan etiket="Plaka (isteğe bağlı)">
              {(id) => <input id={id} className={`${GIRDI_SINIF} uppercase`} value={plaka} onChange={(e) => setPlaka(e.target.value)} placeholder="26 KR 707" autoComplete="off" />}
            </Alan>
          </div>
          <KimGorur anahtar="misafir" />
          <Dugme tur="ana" type="submit" className="self-start">
            <Plus aria-hidden="true" className="size-4" />
            Misafiri kaydet
          </Dugme>
        </form>
      </Kart>
      <Kart>
        <Baslik alt="Yalnız kendi misafirleriniz.">Misafirlerim</Baslik>
        {benim.length === 0 ? (
          <Bos>Kayıtlı misafiriniz yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {benim.map((m) => {
              const s = MISAFIR_DURUM[m.durum];
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m.ad}</p>
                    <p className="tabular text-sm text-soluk">{m.plaka || "Plaka yok"} · {m.saat}</p>
                  </div>
                  <Rozet tur={s.tur} simge={s.simge}>
                    {s.metin}
                  </Rozet>
                  {m.durum === "bekleniyor" ? (
                    <Dugme tur="sessiz" aria-label={`${m.ad} kaydını sil`} onClick={() => d.misafirIptal(m.id)}>
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Dugme>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Kart>
    </div>
  );
}

function SakinAriza() {
  const d = useDepo();
  const [kapsam, setKapsam] = useState<ArizaKapsam>("daire");
  const [baslik, setBaslik] = useState("");
  const [aciklama, setAciklama] = useState("");
  const benim = d.veri.arizalar.filter((a) => a.kapsam === "daire" && a.daire === SAKIN_DAIRE);
  const ortak = d.veri.arizalar.filter((a) => a.kapsam === "ortak" && a.durum !== "onay-bekliyor");
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<Hammer className="size-5" />} alt="Daire içi ya da ortak alan.">
          Arıza bildir
        </Baslik>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!baslik.trim()) return;
            d.arizaBildir({ baslik: baslik.trim(), aciklama: aciklama.trim(), kapsam, daire: kapsam === "daire" ? SAKIN_DAIRE : null, kaynak: "sakin" });
            setBaslik("");
            setAciklama("");
          }}
        >
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1.5 text-sm font-semibold">Nerede?</legend>
            {(
              [
                ["daire", "Dairemin içi"],
                ["ortak", "Ortak alan"]
              ] as const
            ).map(([k, ad]) => (
              <label key={k} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${kapsam === k ? "border-vurgu bg-vurgu-zemin text-vurgu" : "border-cizgi bg-yuzey2"}`}>
                <input type="radio" name="kapsam" value={k} checked={kapsam === k} onChange={() => setKapsam(k)} className="size-4 accent-current" />
                {ad}
              </label>
            ))}
          </fieldset>
          <Alan etiket="Kısa başlık">
            {(id) => <input id={id} required className={GIRDI_SINIF} value={baslik} onChange={(e) => setBaslik(e.target.value)} placeholder="Kombi su kaçırıyor" />}
          </Alan>
          <Alan etiket="Açıklama (isteğe bağlı)">
            {(id) => <textarea id={id} rows={2} className={`${GIRDI_SINIF} py-2`} value={aciklama} onChange={(e) => setAciklama(e.target.value)} />}
          </Alan>
          <KimGorur anahtar={kapsam === "daire" ? "arizaDaire" : "arizaOrtak"} />
          <Dugme tur="ana" type="submit" className="self-start">
            Bildir
          </Dugme>
        </form>
      </Kart>
      <Kart>
        <Baslik alt="Yalnız siz ve Yönetici görür.">Daire içi arızalarım</Baslik>
        {benim.length === 0 ? (
          <Bos>Kayıtlı arıza yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {benim.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.baslik}</p>
                  <p className="text-sm text-soluk">
                    {a.tarih}
                    {a.ustaIzni ? " · Usta giriş izni Güvenlik'te" : ""}
                  </p>
                </div>
                <ArizaRozet a={a} />
              </li>
            ))}
          </ul>
        )}
      </Kart>
      <Kart>
        <Baslik alt="Yönetici onayından sonra herkes görür.">Ortak alan arızaları</Baslik>
        {ortak.length === 0 ? (
          <Bos>Onaylı ortak arıza yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {ortak.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.baslik}</p>
                  <p className="text-sm text-soluk">{a.tarih}</p>
                </div>
                <ArizaRozet a={a} />
              </li>
            ))}
          </ul>
        )}
      </Kart>
    </div>
  );
}

function SakinAidat() {
  const d = useDepo();
  const borc = d.veri.borclar[SAKIN_DAIRE] ?? 0;
  const makbuz = d.veri.makbuzlar[SAKIN_DAIRE]?.[0] ?? null;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5">
        <Bento etiket="Bu ayki borcunuz" deger={para(borc)} vurgu={borc > 0} simge={<Receipt className="size-4" />} alt={borc > 0 ? "Son ödeme: 15.12.2026" : "Borcunuz yok"} />
        <Bento etiket="Aylık aidat" deger={para(AIDAT)} simge={<CalendarClock className="size-4" />} alt="Aralık 2026" />
      </div>
      <Kart>
        <Baslik simge={<Receipt className="size-5" />} alt="Ödeme bu prototipte gerçek para çekmez.">
          Aidat
        </Baslik>
        {borc > 0 ? (
          <Dugme tur="ana" onClick={() => d.aidatOde(SAKIN_DAIRE)}>
            {para(borc)} öde (demo)
          </Dugme>
        ) : (
          <p className="flex items-center gap-2 text-sm font-semibold text-iyi">
            <CircleCheck aria-hidden="true" className="size-4" />
            Bu ay için ödeme tamam.
          </p>
        )}
        <div className="mt-4">
          <KimGorur anahtar="aidat" />
        </div>
      </Kart>
      {makbuz ? (
        <Kart as="article" className="border-dashed">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-soluk">Örnek makbuz · Demo verisi</p>
              <p className="mt-1 font-display text-lg font-semibold">Koru Rezidans Yönetimi</p>
            </div>
            <FileCheck2 aria-hidden="true" className="size-6 text-vurgu" />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-soluk">Makbuz no</dt>
            <dd className="tabular text-right font-semibold">{makbuz.no}</dd>
            <dt className="text-soluk">Daire</dt>
            <dd className="text-right font-semibold">{SAKIN_DAIRE}</dd>
            <dt className="text-soluk">Dönem</dt>
            <dd className="text-right font-semibold">{makbuz.donem}</dd>
            <dt className="text-soluk">Ödeme tarihi</dt>
            <dd className="tabular text-right font-semibold">{makbuz.tarih}</dd>
            <dt className="border-t border-cizgi pt-2 font-semibold">Tutar</dt>
            <dd className="tabular border-t border-cizgi pt-2 text-right font-semibold">{para(makbuz.tutar)}</dd>
          </dl>
        </Kart>
      ) : null}
    </div>
  );
}

export function GiderListesi({ yonetici }: { yonetici: boolean }) {
  const { veri } = useDepo();
  return (
    <ul className="flex flex-col divide-y divide-cizgi">
      {veri.giderler.map((g) => {
        const r = g.arizaId ? veri.arizalar.find((a) => a.id === g.arizaId) : null;
        return (
          <li key={g.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{g.daireIci ? (yonetici ? `Daire içi onarım · ${r?.daire ?? "?"}` : "Daire içi onarım (daire bilgisi gizli)") : g.aciklama}</p>
              <p className="text-sm text-soluk">
                {g.kategori} · {g.tarih}
                {yonetici ? ` · Belge: ${g.belge}` : " · Belgeli"}
              </p>
            </div>
            <span className="tabular font-semibold">{para(g.tutar)}</span>
          </li>
        );
      })}
    </ul>
  );
}

function SakinGider() {
  const { veri } = useDepo();
  const toplam = veri.giderler.reduce((t, g) => t + g.tutar, 0);
  return (
    <Kart>
      <Baslik simge={<Receipt className="size-5" />} alt={`Bu dönem toplam ${para(toplam)} · Her gider belgelidir.`}>
        Şeffaf gider listesi
      </Baslik>
      <GiderListesi yonetici={false} />
      <div className="mt-4">
        <KimGorur anahtar="gider" />
      </div>
    </Kart>
  );
}

function SakinYoklama() {
  const d = useDepo();
  const { veri } = d;
  const durum = veri.yoklama[SAKIN_DAIRE] ?? "bilinmiyor";
  const e = YOKLAMA_ETIKET[durum];
  return (
    <div className="flex flex-col gap-4">
      <AcilUyari />
      {!veri.yoklamaAcik ? (
        <Kart>
          <Baslik simge={<Hand className="size-5" />}>Deprem sonrası yoklama</Baslik>
          <Bos>Şu an açık yoklama yok. Yönetici başlattığında burada durumunuzu bildirirsiniz.</Bos>
        </Kart>
      ) : (
        <>
          <Kart>
            <Baslik simge={<Hand className="size-5" />} alt="Sağlık bilgisi sorulmaz. Yalnız durumunuzu bildirin.">
              Durumunuz · {SAKIN_DAIRE}
            </Baslik>
            <p className={`mb-4 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${e.sinif}`}>
              {e.simge}
              {e.metin}
            </p>
            <div className="flex flex-wrap gap-2">
              <Dugme tur="ana" onClick={() => d.yoklamaSakin("guvende")} disabled={durum === "yardim"}>
                <CircleCheck aria-hidden="true" className="size-4" />
                Güvendeyim
              </Dugme>
              <Dugme tur="tehlike" onClick={() => d.yoklamaSakin("yardim")} disabled={durum === "yardim"}>
                <HandHelping aria-hidden="true" className="size-4" />
                Yardım istiyorum
              </Dugme>
            </div>
            {durum === "yardim" ? (
              <p className="mt-3 text-sm text-ink">
                Yardım isteğiniz açık. Yalnız Güvenlik veya Yönetici sizi kapıda görüp &quot;Kapıda gördüm, güvende&quot; dediğinde kapanır.
              </p>
            ) : null}
          </Kart>
          <Kart>
            <Baslik alt="Daire listesi sakinlere gösterilmez.">Bina toplamı</Baslik>
            <YoklamaToplam />
            <div className="mt-4">
              <KimGorur anahtar="yoklama" />
            </div>
          </Kart>
        </>
      )}
    </div>
  );
}

function SakinMahalle() {
  const d = useDepo();
  const [baslik, setBaslik] = useState("");
  const [tur, setTur] = useState<Ilan["tur"]>("odunc");
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<Megaphone className="size-5" />} alt="Komşularla eşya paylaşımı ve duyurular.">
          İlan ver
        </Baslik>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!baslik.trim()) return;
            d.ilanEkle(baslik.trim(), tur);
            setBaslik("");
          }}
        >
          <Alan etiket="İlan">
            {(id) => <input id={id} required className={GIRDI_SINIF} value={baslik} onChange={(e) => setBaslik(e.target.value)} placeholder="Kamp sandalyesi ödünç verilir" />}
          </Alan>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1.5 text-sm font-semibold">Tür</legend>
            {(
              [
                ["odunc", "Ödünç"],
                ["ilan", "İlan"]
              ] as const
            ).map(([k, ad]) => (
              <label key={k} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${tur === k ? "border-vurgu bg-vurgu-zemin text-vurgu" : "border-cizgi bg-yuzey2"}`}>
                <input type="radio" name="tur" value={k} checked={tur === k} onChange={() => setTur(k)} className="size-4" />
                {ad}
              </label>
            ))}
          </fieldset>
          <KimGorur anahtar="ilan" />
          <Dugme tur="ana" type="submit" className="self-start">
            Yayımla
          </Dugme>
        </form>
      </Kart>
      <Kart>
        <Baslik>Mahalle panosu</Baslik>
        {d.veri.ilanlar.length === 0 ? (
          <Bos>Henüz ilan yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {d.veri.ilanlar.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{i.baslik}</p>
                  <p className="text-sm text-soluk">
                    {i.daire === SAKIN_DAIRE ? "Sizin ilanınız" : `${i.daire[0]} Blok komşunuz`} · {i.tarih}
                  </p>
                </div>
                {i.tur === "odunc" ? (
                  <Rozet tur="iyi" simge={<HandHelping aria-hidden="true" className="size-3.5" />}>
                    Ödünç
                  </Rozet>
                ) : (
                  <Rozet tur="vurgu" simge={<Megaphone aria-hidden="true" className="size-3.5" />}>
                    İlan
                  </Rozet>
                )}
                {i.daire === SAKIN_DAIRE ? (
                  <Dugme tur="sessiz" aria-label={`${i.baslik} ilanını kaldır`} onClick={() => d.ilanSil(i.id)}>
                    <Trash2 aria-hidden="true" className="size-4" />
                  </Dugme>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Kart>
    </div>
  );
}

export default function SakinEkrani({ sekme }: { sekme: string }) {
  const d = useDepo();
  const a7 = d.veri.daireler.find((x) => x.id === SAKIN_DAIRE);
  if (!a7?.dolu) {
    return (
      <Kart>
        <Baslik simge={<LogOut className="size-5" />} alt="Kaya ailesi A7'den taşındı; bu demo rolü artık bir daireye bağlı değil.">
          Taşınma tamamlandı
        </Baslik>
        <p className="text-sm text-soluk">Kişisel kayıtlar silindi, geçmiş olay kayıtları korundu. Demoyu sıfırlamak için sunum çubuğunu açın (S tuşu).</p>
      </Kart>
    );
  }
  if (sekme === "ariza") return <SakinAriza />;
  if (sekme === "aidat") return <SakinAidat />;
  if (sekme === "gider") return <SakinGider />;
  if (sekme === "yoklama") return <SakinYoklama />;
  if (sekme === "mahalle") return <SakinMahalle />;
  return <SakinMisafir />;
}
