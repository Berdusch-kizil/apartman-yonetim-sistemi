"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { CircleCheck, FilePlus2, HardHat, Info, Landmark, PiggyBank, Plus, Receipt, Truck, Wallet, Wrench } from "lucide-react";
import { useDepo } from "@/lib/depo";
import type { GiderKategori } from "@/lib/tipler";
import { SAKIN_DAIRE, para, paraKisa } from "@/lib/veri";
import { Alan, Baslik, Bento, Bos, Dugme, GIRDI_SINIF, Kart, KimGorur, Pencere, Rozet, Tik } from "../ui";
import { ArizaRozet, GiderListesi } from "./Sakin";
import { YoklamaPersonel } from "./Yoklama";

const KATEGORILER: GiderKategori[] = ["Bakım", "Temizlik", "Enerji", "Güvenlik", "Peyzaj", "Diğer"];

function GiderFormu({ kapat }: { kapat: () => void }) {
  const d = useDepo();
  const [aciklama, setAciklama] = useState("");
  const [tutar, setTutar] = useState("");
  const [kategori, setKategori] = useState<GiderKategori>("Bakım");
  const [belge, setBelge] = useState("");
  const [daireIci, setDaireIci] = useState(false);
  const [arizaId, setArizaId] = useState("");
  const [hata, setHata] = useState("");
  const daireArizalari = d.veri.arizalar.filter((a) => a.kapsam === "daire");
  const ortakArizalar = d.veri.arizalar.filter((a) => a.kapsam === "ortak" && a.durum !== "onay-bekliyor");

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const t = Number(tutar.replace(/\./g, "").replace(",", "."));
        if (!belge) return setHata("Belge zorunludur. Fatura veya fiş ekleyin.");
        if (!Number.isFinite(t) || t <= 0) return setHata("Geçerli bir tutar girin.");
        if (daireIci && !arizaId) return setHata("Daire içi gider için ilgili arızayı seçin.");
        if (!daireIci && !aciklama.trim()) return setHata("Açıklama girin.");
        d.giderEkle({
          aciklama: daireIci ? "Daire içi onarım" : aciklama.trim(),
          tutar: Math.round(t * 100) / 100,
          kategori,
          belge,
          arizaId: arizaId || null,
          daireIci
        });
        kapat();
      }}
    >
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-cizgi bg-yuzey2 px-3 py-2.5 text-sm">
        <input
          type="checkbox"
          checked={daireIci}
          onChange={(e) => {
            setDaireIci(e.target.checked);
            setArizaId("");
          }}
          className="mt-0.5 size-5"
        />
        <span>
          <span className="block font-semibold">Daire içi arızadan doğan gider</span>
          <span className="block text-soluk">Yalnız mevcut ya da çözülmüş bir daire içi arıza seçilerek gizlenebilir. Sakinler daire numarasını görmez.</span>
        </span>
      </label>
      {daireIci ? (
        <Alan etiket="İlgili daire içi arıza">
          {(id) => (
            <select id={id} required className={GIRDI_SINIF} value={arizaId} onChange={(e) => setArizaId(e.target.value)}>
              <option value="">Seçin</option>
              {daireArizalari.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.daire} · {a.baslik} ({a.durum === "cozuldu" ? "çözüldü" : "mevcut"})
                </option>
              ))}
            </select>
          )}
        </Alan>
      ) : (
        <>
          <Alan etiket="Açıklama">
            {(id) => <input id={id} className={GIRDI_SINIF} value={aciklama} onChange={(e) => setAciklama(e.target.value)} placeholder="Asansör kapı sensörü değişimi" />}
          </Alan>
          {ortakArizalar.length ? (
            <Alan etiket="Bağlı ortak arıza (isteğe bağlı)">
              {(id) => (
                <select id={id} className={GIRDI_SINIF} value={arizaId} onChange={(e) => setArizaId(e.target.value)}>
                  <option value="">Yok</option>
                  {ortakArizalar.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.baslik}
                    </option>
                  ))}
                </select>
              )}
            </Alan>
          ) : null}
        </>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Alan etiket="Tutar (TL)">
          {(id) => <input id={id} required inputMode="decimal" className={`${GIRDI_SINIF} tabular`} value={tutar} onChange={(e) => setTutar(e.target.value)} placeholder="2.450,00" />}
        </Alan>
        <Alan etiket="Kategori">
          {(id) => (
            <select id={id} className={GIRDI_SINIF} value={kategori} onChange={(e) => setKategori(e.target.value as GiderKategori)}>
              {KATEGORILER.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          )}
        </Alan>
      </div>
      <Alan etiket="Belge (zorunlu)" ipucu="Fatura, fiş veya makbuz. Demo: dosya cihazınızdan çıkmaz, yalnız adı kaydedilir.">
        {(id) => (
          <input
            id={id}
            type="file"
            required
            accept=".pdf,image/*"
            onChange={(e) => setBelge(e.target.files?.[0]?.name ?? "")}
            className="min-h-11 w-full rounded-xl border border-dashed border-cizgi bg-yuzey2 px-3 py-2 text-sm file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-vurgu-zemin file:px-3 file:font-semibold file:text-vurgu"
          />
        )}
      </Alan>
      <KimGorur anahtar="gider" />
      {hata ? (
        <p role="alert" className="text-sm font-semibold text-tehlike">
          {hata}
        </p>
      ) : null}
      <Dugme tur="ana" type="submit">
        <FilePlus2 aria-hidden="true" className="size-4" />
        Gideri kaydet
      </Dugme>
    </form>
  );
}

function ParaOzeti() {
  const d = useDepo();
  const { veri } = d;
  const [form, setForm] = useState(false);
  const toplamGider = veri.giderler.reduce((t, g) => t + g.tutar, 0);
  const kasa = veri.kasaDevir + veri.tahsilat - toplamGider;
  const acikAlacak = Object.values(veri.borclar).reduce((t, b) => t + b, 0);
  const kategoriler = useMemo(() => {
    const m = new Map<string, number>();
    veri.giderler.forEach((g) => m.set(g.kategori, (m.get(g.kategori) ?? 0) + g.tutar));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [veri.giderler]);
  const enBuyuk = kategoriler[0]?.[1] ?? 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5">
        <Bento className="col-span-2" vurgu etiket="Kasa" deger={para(kasa)} simge={<Landmark className="size-4" />} alt={`Devir ${para(veri.kasaDevir)} + tahsilat − giderler`} />
        <Bento etiket="Bu ay tahsilat" deger={para(veri.tahsilat)} simge={<PiggyBank className="size-4" />} />
        <Bento etiket="Toplam gider" deger={para(toplamGider)} simge={<Receipt className="size-4" />} />
        <Bento className="col-span-2" etiket="Açık aidat alacağı (toplam)" deger={para(acikAlacak)} simge={<Wallet className="size-4" />} alt="Yalnız toplam gösterilir." />
      </div>
      {veri.tasinanAlacak > 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-uyari/40 bg-uyari-zemin px-4 py-3 text-sm font-semibold text-uyari">
          <span className="flex items-center gap-2">
            <Truck aria-hidden="true" className="size-4" />
            Taşınan dairelerden kalan alacak: {paraKisa(veri.tasinanAlacak)}
          </span>
        </div>
      ) : null}
      <Kart>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <Baslik simge={<Receipt className="size-5" />} alt="Kategori dökümü">
            Giderler
          </Baslik>
          <Dugme tur="ana" onClick={() => setForm(true)}>
            <Plus aria-hidden="true" className="size-4" />
            Gider ekle
          </Dugme>
        </div>
        <ul className="mb-5 flex flex-col gap-2.5">
          {kategoriler.map(([k, t]) => (
            <li key={k} className="text-sm">
              <div className="mb-1 flex justify-between gap-3">
                <span className="font-medium">{k}</span>
                <span className="tabular font-semibold">{para(t)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-yuzey2" aria-hidden="true">
                <motion.div className="h-full rounded-full bg-vurgu" initial={{ width: 0 }} animate={{ width: `${(t / enBuyuk) * 100}%` }} transition={{ type: "spring", stiffness: 80, damping: 20 }} />
              </div>
            </li>
          ))}
        </ul>
        <GiderListesi yonetici />
      </Kart>
      <p className="flex items-start gap-2 rounded-2xl bg-yuzey2 px-4 py-3 text-xs leading-relaxed text-soluk">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Prototip notu: daire daire borç listesi bilerek yoktur. Yönetici yalnız toplamları görür; her sakin kendi borcunu kendi ekranında görür.
      </p>
      <Pencere acik={form} kapat={() => setForm(false)} baslik="Gider ekle">
        <GiderFormu kapat={() => setForm(false)} />
      </Pencere>
    </div>
  );
}

function Bakim() {
  const d = useDepo();
  const bekleyen = d.veri.arizalar.filter((a) => a.durum === "onay-bekliyor");
  const islemde = d.veri.arizalar.filter((a) => a.durum === "onayli");
  const cozulen = d.veri.arizalar.filter((a) => a.durum === "cozuldu");
  const satir = (a: (typeof d.veri.arizalar)[number], dugmeler: React.ReactNode) => (
    <li key={a.id} className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 font-semibold">{a.baslik}</p>
        {a.kapsam === "ortak" ? <Rozet tur="vurgu">Ortak alan</Rozet> : <Rozet>Daire içi · {a.daire}</Rozet>}
        <ArizaRozet a={a} />
      </div>
      {a.aciklama ? <p className="text-sm text-soluk">{a.aciklama}</p> : null}
      <p className="text-xs text-soluk">
        {a.tarih} · {a.kaynak === "afis" ? "Asansör afişinden" : "Sakin bildirimi"}
      </p>
      {dugmeler ? <div className="flex flex-wrap gap-2">{dugmeler}</div> : null}
    </li>
  );
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<Wrench className="size-5" />} alt="Onaylanana kadar binada işaret çıkmaz.">
          Onay bekleyenler
        </Baslik>
        {bekleyen.length === 0 ? (
          <Bos>Onay bekleyen arıza yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {bekleyen.map((a) =>
              satir(
                a,
                <Dugme tur="ana" onClick={() => d.arizaOnayla(a.id)}>
                  <CircleCheck aria-hidden="true" className="size-4" />
                  Onayla
                </Dugme>
              )
            )}
          </ul>
        )}
      </Kart>
      <Kart>
        <Baslik simge={<HardHat className="size-5" />} alt="Usta izni Güvenlik'e yalnız giriş izni olarak gider.">
          İşlemde
        </Baslik>
        {islemde.length === 0 ? (
          <Bos>İşlemde arıza yok.</Bos>
        ) : (
          <ul className="flex flex-col divide-y divide-cizgi">
            {islemde.map((a) =>
              satir(
                a,
                <>
                  <Dugme aria-pressed={a.ustaIzni} onClick={() => d.ustaIzni(a.id, !a.ustaIzni)}>
                    <HardHat aria-hidden="true" className="size-4" />
                    {a.ustaIzni ? "Usta iznini kaldır" : "Usta giriş izni ver"}
                  </Dugme>
                  <Dugme tur="ana" onClick={() => d.arizaCoz(a.id)}>
                    <CircleCheck aria-hidden="true" className="size-4" />
                    Çözüldü
                  </Dugme>
                </>
              )
            )}
          </ul>
        )}
      </Kart>
      <Kart>
        <Baslik alt="Geçmiş kayıtlar silinmez.">Çözülenler</Baslik>
        {cozulen.length === 0 ? <Bos>Kayıt yok.</Bos> : <ul className="flex flex-col divide-y divide-cizgi">{cozulen.map((a) => satir(a, null))}</ul>}
      </Kart>
      <KimGorur anahtar="arizaDaire" />
    </div>
  );
}

function Tasinma() {
  const d = useDepo();
  const dolular = d.veri.daireler.filter((x) => x.dolu);
  const [secim, setSecim] = useState(SAKIN_DAIRE);
  const hedef = dolular.find((x) => x.id === secim) ?? dolular[0];
  const oz = d.sonTasinma;
  return (
    <div className="flex flex-col gap-4">
      <Kart>
        <Baslik simge={<Truck className="size-5" />} alt="Borç taşınmayı engellemez; kalan alacak Para özeti'nde ayrı satırda izlenir.">
          Taşınma ve otomatik temizlik
        </Baslik>
        <div className="flex flex-col gap-3">
          <Alan etiket="Taşınan daire">
            {(id) => (
              <select id={id} className={GIRDI_SINIF} value={hedef?.id ?? ""} onChange={(e) => setSecim(e.target.value)}>
                {dolular.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.id}
                    {x.soyad ? ` · ${x.soyad} ailesi` : ""}
                  </option>
                ))}
              </select>
            )}
          </Alan>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-cizgi bg-yuzey2 p-3">
              <p className="mb-1 font-semibold">Silinir</p>
              <p className="text-soluk">Bekleyen ve geçmiş misafir kayıtları, açık arızalar, ilanlar, yoklama durumu, aile adı.</p>
            </div>
            <div className="rounded-xl border border-cizgi bg-yuzey2 p-3">
              <p className="mb-1 font-semibold">Korunur</p>
              <p className="text-soluk">Kapı, gider, çözülmüş arıza ve aidat olay kayıtları; makbuzlar.</p>
            </div>
          </div>
          <KimGorur anahtar="tasinma" />
          <Dugme tur="ana" className="self-start" disabled={!hedef} onClick={() => hedef && d.tasin(hedef.id)}>
            <Truck aria-hidden="true" className="size-4" />
            {hedef ? `${hedef.id} taşındı olarak işaretle` : "Dolu daire yok"}
          </Dugme>
        </div>
      </Kart>
      {oz ? (
        <Kart>
          <div className="mb-3 flex items-center gap-2 text-iyi">
            <Tik boyut={24} />
            <h3 className="font-display text-base font-semibold text-ink">{oz.daire} temizlik özeti</h3>
          </div>
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-soluk">Bekleyen / gelecek misafir</dt>
            <dd className="tabular font-semibold">{oz.bekleyenMisafir} silindi</dd>
            <dt className="text-soluk">Geçmiş misafir (ad, plaka)</dt>
            <dd className="tabular font-semibold">{oz.kisiselMisafir} silindi</dd>
            <dt className="text-soluk">Açık arıza</dt>
            <dd className="tabular font-semibold">{oz.acikAriza} silindi</dd>
            <dt className="text-soluk">Mahalle ilanı</dt>
            <dd className="tabular font-semibold">{oz.ilan} silindi</dd>
            <dt className="text-soluk">Yoklama durumu</dt>
            <dd className="tabular font-semibold">{oz.yoklama} silindi</dd>
            <dt className="border-t border-cizgi pt-1.5 text-soluk">Geçmiş olay kaydı</dt>
            <dd className="tabular border-t border-cizgi pt-1.5 font-semibold">{oz.korunanOlay} korundu</dd>
            <dt className="text-soluk">Çözülmüş arıza</dt>
            <dd className="tabular font-semibold">{oz.korunanAriza} korundu</dd>
            <dt className="text-soluk">Kalan alacak</dt>
            <dd className="tabular font-semibold">{para(oz.alacak)} ayrı satıra aktarıldı</dd>
          </dl>
          <p className="mt-3 text-sm text-soluk">
            Bina şu an <strong className="tabular text-ink">{dolular.length}</strong> dolu daire.
          </p>
        </Kart>
      ) : null}
      <Kart>
        <Baslik alt="Silinmeyen geçmiş kayıtlar.">Olay kayıtları</Baslik>
        <ul className="flex flex-col divide-y divide-cizgi text-sm">
          {d.veri.olaylar.slice(0, 8).map((o) => (
            <li key={o.id} className="flex justify-between gap-3 py-2">
              <span>{o.metin}</span>
              <span className="tabular shrink-0 text-soluk">{o.tarih}</span>
            </li>
          ))}
        </ul>
      </Kart>
    </div>
  );
}

export default function YoneticiEkrani({ sekme }: { sekme: string }) {
  if (sekme === "bakim") return <Bakim />;
  if (sekme === "yoklama") return <YoklamaPersonel yonetici />;
  if (sekme === "tasinma") return <Tasinma />;
  return <ParaOzeti />;
}
