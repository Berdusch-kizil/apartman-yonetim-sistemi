"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Ariza, ArizaKapsam, GiderKategori, Gorunum, Ilan, Odak, Rol, Veri, YoklamaDurum } from "./tipler";
import { SAKIN_DAIRE, YOKLAMA_TOHUM, baslangicVerisi, bugun, simdi } from "./veri";

export type BildirimTur = "bilgi" | "basari" | "uyari";

export interface Bildirim {
  id: number;
  metin: string;
  tur: BildirimTur;
  geriAl: Veri | null;
}

export type Modal = "afis" | "fikirler" | null;

export interface TasinmaOzeti {
  daire: string;
  bekleyenMisafir: number;
  kisiselMisafir: number;
  acikAriza: number;
  ilan: number;
  yoklama: number;
  korunanOlay: number;
  korunanAriza: number;
  alacak: number;
}

export const SEKMELER: Record<Rol, { id: string; ad: string }[]> = {
  sakin: [
    { id: "misafir", ad: "Misafir" },
    { id: "ariza", ad: "Arıza" },
    { id: "aidat", ad: "Aidat" },
    { id: "gider", ad: "Giderler" },
    { id: "yoklama", ad: "Yoklama" },
    { id: "mahalle", ad: "Mahalle" }
  ],
  yonetici: [
    { id: "para", ad: "Para özeti" },
    { id: "bakim", ad: "Bakım" },
    { id: "yoklama", ad: "Yoklama" },
    { id: "tasinma", ad: "Taşınma" }
  ],
  guvenlik: [
    { id: "kapi", ad: "Kapı" },
    { id: "iceride", ad: "İçeridekiler" },
    { id: "usta", ad: "Bakım girişi" },
    { id: "yoklama", ad: "Yoklama" }
  ]
};

interface Arayuz {
  rol: Rol | null;
  sekme: string;
  tema: "gunduz" | "gece";
  buyukYazi: boolean;
  gorunum: Gorunum;
  webgl: boolean;
  azHareket: boolean;
  seciliDaire: string | null;
  uzerindeDaire: string | null;
  odak: Odak;
  katVurgu: boolean;
  teknik: boolean;
  seciliKat: number;
  sunumAcik: boolean;
  modal: Modal;
  sahne: number | null;
}

interface DepoDegeri {
  veri: Veri;
  ui: Arayuz;
  bildirimler: Bildirim[];
  sonTasinma: TasinmaOzeti | null;
  rolSec: (rol: Rol | null, sekme?: string) => void;
  sekmeSec: (sekme: string) => void;
  temaDegistir: () => void;
  buyukYaziDegistir: () => void;
  gorunumSec: (g: Gorunum) => void;
  daireSec: (id: string | null) => void;
  daireUzerinde: (id: string | null) => void;
  odakSec: (o: Odak) => void;
  katVurguDegistir: () => void;
  teknikDegistir: () => void;
  katSec: (k: number) => void;
  sunumDegistir: (acik?: boolean) => void;
  modalAc: (m: Modal) => void;
  sahneSec: (n: number) => void;
  bildir: (metin: string, tur?: BildirimTur) => void;
  bildirimKapat: (id: number) => void;
  geriAl: (id: number) => void;
  misafirEkle: (ad: string, plaka: string) => void;
  misafirIceriAl: (id: string) => void;
  misafirCikis: (id: string) => void;
  misafirIptal: (id: string) => void;
  arizaBildir: (a: { baslik: string; aciklama: string; kapsam: ArizaKapsam; daire: string | null; kaynak: Ariza["kaynak"] }) => void;
  arizaOnayla: (id: string) => void;
  arizaCoz: (id: string) => void;
  ustaIzni: (id: string, izin: boolean) => void;
  giderEkle: (g: { aciklama: string; tutar: number; kategori: GiderKategori; belge: string; arizaId: string | null; daireIci: boolean }) => void;
  aidatOde: (daire: string) => void;
  yoklamaBaslat: () => void;
  yoklamaBitir: () => void;
  yoklamaSakin: (durum: Exclude<YoklamaDurum, "bilinmiyor">) => void;
  kapidaGordum: (daire: string) => void;
  ilanEkle: (baslik: string, tur: Ilan["tur"]) => void;
  ilanSil: (id: string) => void;
  tasin: (daire: string) => void;
  sifirla: () => void;
}

const DepoBaglam = createContext<DepoDegeri | null>(null);

let sayac = 1;
function yeniId(on: string): string {
  sayac += 1;
  return `${on}${Date.now().toString(36)}${sayac}`;
}

const ilkArayuz: Arayuz = {
  rol: null,
  sekme: "",
  tema: "gunduz",
  buyukYazi: false,
  gorunum: "3b",
  webgl: true,
  azHareket: false,
  seciliDaire: null,
  uzerindeDaire: null,
  odak: "genel",
  katVurgu: false,
  teknik: false,
  seciliKat: 4,
  sunumAcik: false,
  modal: null,
  sahne: null
};

function webglDestekli(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function DepoSaglayici({ children }: { children: ReactNode }) {
  const [veri, setVeri] = useState<Veri>(baslangicVerisi);
  const [ui, setUi] = useState<Arayuz>(ilkArayuz);
  const [bildirimler, setBildirimler] = useState<Bildirim[]>([]);
  const [sonTasinma, setSonTasinma] = useState<TasinmaOzeti | null>(null);
  const veriRef = useRef(veri);
  veriRef.current = veri;
  const bildirimSayac = useRef(0);

  useEffect(() => {
    const webgl = webglDestekli();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const karanlik = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setUi((u) => ({
      ...u,
      webgl,
      azHareket: mq.matches,
      gorunum: webgl && !mq.matches ? "3b" : "2b",
      tema: karanlik ? "gece" : "gunduz"
    }));
    const dinle = (e: MediaQueryListEvent) => setUi((u) => ({ ...u, azHareket: e.matches, gorunum: e.matches ? "2b" : u.gorunum }));
    mq.addEventListener("change", dinle);
    return () => mq.removeEventListener("change", dinle);
  }, []);

  useEffect(() => {
    const kok = document.documentElement;
    kok.classList.toggle("dark", ui.tema === "gece");
    kok.classList.toggle("buyuk-yazi", ui.buyukYazi);
    kok.style.colorScheme = ui.tema === "gece" ? "dark" : "light";
  }, [ui.tema, ui.buyukYazi]);

  const bildirimKapat = useCallback((id: number) => {
    setBildirimler((b) => b.filter((x) => x.id !== id));
  }, []);

  const bildirimEkle = useCallback(
    (metin: string, tur: BildirimTur, geriAl: Veri | null) => {
      bildirimSayac.current += 1;
      const id = bildirimSayac.current;
      setBildirimler((b) => [...b.slice(-3), { id, metin, tur, geriAl }]);
      if (!geriAl) {
        window.setTimeout(() => bildirimKapat(id), 9000);
      }
    },
    [bildirimKapat]
  );

  const bildir = useCallback((metin: string, tur: BildirimTur = "bilgi") => bildirimEkle(metin, tur, null), [bildirimEkle]);

  const islem = useCallback(
    (fn: (v: Veri) => Veri, metin?: string, geriAlinir = false, tur: BildirimTur = "basari") => {
      const onceki = veriRef.current;
      const sonraki = fn(onceki);
      veriRef.current = sonraki;
      setVeri(sonraki);
      if (metin) bildirimEkle(metin, tur, geriAlinir ? onceki : null);
    },
    []
  );

  const bildirimlerRef = useRef(bildirimler);
  bildirimlerRef.current = bildirimler;

  const geriAl = useCallback(
    (id: number) => {
      const hedef = bildirimlerRef.current.find((x) => x.id === id);
      if (hedef?.geriAl) {
        const eski = hedef.geriAl;
        veriRef.current = eski;
        setVeri(eski);
        if (eski.daireler.find((d) => d.id === SAKIN_DAIRE)?.dolu) setSonTasinma(null);
      }
      setBildirimler((liste) => liste.filter((x) => x.id < id));
      bildirimEkle("İşlem geri alındı.", "bilgi", null);
    },
    [bildirimEkle]
  );

  const rolSec = useCallback((rol: Rol | null, sekme?: string) => {
    setUi((u) => ({
      ...u,
      rol,
      sekme: rol ? sekme ?? SEKMELER[rol][0].id : "",
      odak: rol === "guvenlik" ? "bariyer" : rol === "yonetici" ? "asansor" : rol === "sakin" ? "A7" : "genel",
      seciliDaire: rol === "sakin" ? SAKIN_DAIRE : rol ? u.seciliDaire : null,
      seciliKat: rol === "sakin" ? 4 : u.seciliKat,
      sahne: null
    }));
  }, []);

  const sahneSec = useCallback((n: number) => {
    const tanim: Record<number, { rol: Rol; sekme: string; odak: Odak; modal: Modal; daire: string | null }> = {
      1: { rol: "sakin", sekme: "misafir", odak: "bariyer", modal: null, daire: SAKIN_DAIRE },
      2: { rol: "yonetici", sekme: "bakim", odak: "asansor", modal: "afis", daire: null },
      3: { rol: "sakin", sekme: "yoklama", odak: "genel", modal: null, daire: SAKIN_DAIRE },
      4: { rol: "yonetici", sekme: "tasinma", odak: "A7", modal: null, daire: SAKIN_DAIRE }
    };
    const t = tanim[n];
    if (!t) return;
    if (n === 3 && !veriRef.current.yoklamaAcik) {
      const v = veriRef.current;
      const yoklama: Record<string, YoklamaDurum> = {};
      v.daireler.forEach((d) => {
        if (d.dolu) yoklama[d.id] = YOKLAMA_TOHUM[d.id] ?? "bilinmiyor";
      });
      const sonraki = { ...v, yoklama, yoklamaAcik: true };
      veriRef.current = sonraki;
      setVeri(sonraki);
    }
    setUi((u) => ({
      ...u,
      rol: t.rol,
      sekme: t.sekme,
      odak: t.odak,
      modal: t.modal,
      seciliDaire: t.daire,
      seciliKat: t.daire ? 4 : u.seciliKat,
      sahne: n
    }));
  }, []);

  const deger = useMemo<DepoDegeri>(() => {
    const guncelle = (p: Partial<Arayuz>) => setUi((u) => ({ ...u, ...p }));
    return {
      veri,
      ui,
      bildirimler,
      sonTasinma,
      rolSec,
      sahneSec,
      sekmeSec: (sekme) => guncelle({ sekme }),
      temaDegistir: () => setUi((u) => ({ ...u, tema: u.tema === "gece" ? "gunduz" : "gece" })),
      buyukYaziDegistir: () => setUi((u) => ({ ...u, buyukYazi: !u.buyukYazi })),
      gorunumSec: (gorunum) => setUi((u) => ({ ...u, gorunum: gorunum === "3b" && !u.webgl ? "2b" : gorunum })),
      daireSec: (id) =>
        setUi((u) => {
          if (!id) return { ...u, seciliDaire: null };
          const no = Number(id.slice(1));
          return { ...u, seciliDaire: id, seciliKat: Math.ceil(no / 2) };
        }),
      daireUzerinde: (id) => setUi((u) => (u.uzerindeDaire === id ? u : { ...u, uzerindeDaire: id })),
      odakSec: (odak) => guncelle({ odak }),
      katVurguDegistir: () => setUi((u) => ({ ...u, katVurgu: !u.katVurgu })),
      teknikDegistir: () => setUi((u) => ({ ...u, teknik: !u.teknik })),
      katSec: (seciliKat) => guncelle({ seciliKat }),
      sunumDegistir: (acik) => setUi((u) => ({ ...u, sunumAcik: acik ?? !u.sunumAcik })),
      modalAc: (modal) => guncelle({ modal }),
      bildir,
      bildirimKapat,
      geriAl,
      misafirEkle: (ad, plaka) =>
        islem(
          (v) => ({
            ...v,
            misafirler: [{ id: yeniId("m"), ad, plaka: plaka.toLocaleUpperCase("tr-TR"), daire: SAKIN_DAIRE, durum: "bekleniyor", saat: simdi() }, ...v.misafirler]
          }),
          "Misafir kaydedildi. Kapıda Güvenlik adınızla eşleştirecek."
        ),
      misafirIceriAl: (id) => {
        const m = veriRef.current.misafirler.find((x) => x.id === id);
        if (!m) return;
        islem(
          (v) => ({
            ...v,
            bariyerAcik: true,
            misafirler: v.misafirler.map((x) => (x.id === id ? { ...x, durum: "iceride", saat: simdi() } : x)),
            olaylar: [{ id: yeniId("o"), tur: "kapi", metin: `${m.daire} için misafir girişi yapıldı.`, tarih: `${bugun()} ${simdi()}` }, ...v.olaylar]
          }),
          `${m.ad} içeri alındı (${m.daire}). Bariyer açıldı.`,
          true
        );
        window.setTimeout(() => {
          const v = veriRef.current;
          if (v.bariyerAcik) {
            const s = { ...v, bariyerAcik: false };
            veriRef.current = s;
            setVeri(s);
          }
        }, 4500);
      },
      misafirCikis: (id) =>
        islem(
          (v) => ({ ...v, misafirler: v.misafirler.map((x) => (x.id === id ? { ...x, durum: "cikti", saat: simdi() } : x)) }),
          "Çıkış kaydedildi.",
          true
        ),
      misafirIptal: (id) =>
        islem((v) => ({ ...v, misafirler: v.misafirler.filter((x) => x.id !== id) }), "Misafir kaydı silindi.", true),
      arizaBildir: (a) =>
        islem(
          (v) => ({
            ...v,
            arizalar: [{ id: yeniId("r"), ...a, durum: "onay-bekliyor", ustaIzni: false, tarih: bugun() }, ...v.arizalar]
          }),
          a.kapsam === "ortak" ? "Bildiriminiz alındı. Yönetici onaylayınca binada görünecek." : "Arıza kaydedildi. Yalnız siz ve Yönetici görürsünüz."
        ),
      arizaOnayla: (id) =>
        islem(
          (v) => ({ ...v, arizalar: v.arizalar.map((x) => (x.id === id ? { ...x, durum: "onayli" } : x)) }),
          "Arıza onaylandı.",
          true
        ),
      arizaCoz: (id) => {
        const r = veriRef.current.arizalar.find((x) => x.id === id);
        islem(
          (v) => ({
            ...v,
            arizalar: v.arizalar.map((x) => (x.id === id ? { ...x, durum: "cozuldu", ustaIzni: false } : x)),
            olaylar: [
              { id: yeniId("o"), tur: "ariza", metin: r?.kapsam === "ortak" ? `${r.baslik} arızası çözüldü.` : "Bir daire içi arıza çözüldü.", tarih: bugun() },
              ...v.olaylar
            ]
          }),
          "Arıza çözüldü olarak işaretlendi.",
          true
        );
      },
      ustaIzni: (id, izin) =>
        islem(
          (v) => ({ ...v, arizalar: v.arizalar.map((x) => (x.id === id ? { ...x, ustaIzni: izin } : x)) }),
          izin ? "Usta giriş izni Güvenlik'e iletildi." : "Usta giriş izni kaldırıldı."
        ),
      giderEkle: (g) =>
        islem(
          (v) => ({
            ...v,
            giderler: [{ id: yeniId("g"), ...g, tarih: bugun() }, ...v.giderler],
            olaylar: [{ id: yeniId("o"), tur: "gider", metin: g.daireIci ? "Daire içi onarım gideri eklendi." : `${g.aciklama} gideri eklendi.`, tarih: bugun() }, ...v.olaylar]
          }),
          "Gider belgesiyle birlikte kaydedildi.",
          true
        ),
      aidatOde: (daire) => {
        const borc = veriRef.current.borclar[daire] ?? 0;
        if (borc <= 0) return;
        islem(
          (v) => {
            const borclar = { ...v.borclar };
            delete borclar[daire];
            const makbuz = { no: `KR-2026-12${String(Math.floor(Math.random() * 90) + 10)}`, donem: "Aralık 2026", tutar: borc, tarih: bugun() };
            return {
              ...v,
              borclar,
              tahsilat: v.tahsilat + borc,
              makbuzlar: { ...v.makbuzlar, [daire]: [makbuz, ...(v.makbuzlar[daire] ?? [])] },
              olaylar: [{ id: yeniId("o"), tur: "aidat", metin: "Bir aidat ödemesi alındı.", tarih: bugun() }, ...v.olaylar]
            };
          },
          "Ödeme alındı (demo). Makbuz oluşturuldu.",
          true
        );
      },
      yoklamaBaslat: () =>
        islem(
          (v) => {
            const yoklama: Record<string, YoklamaDurum> = {};
            v.daireler.forEach((d) => {
              if (d.dolu) yoklama[d.id] = "bilinmiyor";
            });
            return { ...v, yoklama, yoklamaAcik: true };
          },
          "Yoklama başlatıldı. Sakinlere bildirim gitti.",
          false,
          "bilgi"
        ),
      yoklamaBitir: () => islem((v) => ({ ...v, yoklamaAcik: false }), "Yoklama kapatıldı.", true, "bilgi"),
      yoklamaSakin: (durum) => {
        const simdiki = veriRef.current.yoklama[SAKIN_DAIRE];
        if (simdiki === "yardim" && durum === "guvende") {
          bildirimEkle("Yardım isteğiniz yalnız Güvenlik veya Yönetici sizi kapıda görünce kapanır.", "uyari", null);
          return;
        }
        islem(
          (v) => ({ ...v, yoklama: { ...v.yoklama, [SAKIN_DAIRE]: durum } }),
          durum === "guvende" ? "Durumunuz: Güvendeyim." : "Yardım isteğiniz iletildi. Güvenlik ve Yönetici görüyor.",
          false,
          durum === "guvende" ? "basari" : "uyari"
        );
      },
      kapidaGordum: (daire) =>
        islem(
          (v) => ({ ...v, yoklama: { ...v.yoklama, [daire]: "guvende" } }),
          `${daire}: Kapıda görüldü, güvende.`,
          true
        ),
      ilanEkle: (baslik, tur) =>
        islem(
          (v) => ({ ...v, ilanlar: [{ id: yeniId("i"), daire: SAKIN_DAIRE, baslik, tur, tarih: bugun() }, ...v.ilanlar] }),
          "İlan yayımlandı."
        ),
      ilanSil: (id) => islem((v) => ({ ...v, ilanlar: v.ilanlar.filter((x) => x.id !== id) }), "İlan kaldırıldı.", true),
      tasin: (daire) => {
        const v0 = veriRef.current;
        const kendi = v0.misafirler.filter((m) => m.daire === daire);
        const ozet: TasinmaOzeti = {
          daire,
          bekleyenMisafir: kendi.filter((m) => m.durum !== "cikti").length,
          kisiselMisafir: kendi.filter((m) => m.durum === "cikti").length,
          acikAriza: v0.arizalar.filter((r) => r.daire === daire && r.durum !== "cozuldu").length,
          ilan: v0.ilanlar.filter((i) => i.daire === daire).length,
          yoklama: v0.yoklama[daire] ? 1 : 0,
          korunanOlay: v0.olaylar.length,
          korunanAriza: v0.arizalar.filter((r) => r.daire === daire && r.durum === "cozuldu").length,
          alacak: v0.borclar[daire] ?? 0
        };
        islem(
          (v) => {
            const borclar = { ...v.borclar };
            delete borclar[daire];
            const yoklama = { ...v.yoklama };
            delete yoklama[daire];
            return {
              ...v,
              daireler: v.daireler.map((d) => (d.id === daire ? { ...d, dolu: false, soyad: null } : d)),
              misafirler: v.misafirler.filter((m) => m.daire !== daire),
              arizalar: v.arizalar.filter((r) => !(r.daire === daire && r.durum !== "cozuldu")),
              ilanlar: v.ilanlar.filter((i) => i.daire !== daire),
              yoklama,
              borclar,
              tasinanAlacak: v.tasinanAlacak + (v.borclar[daire] ?? 0),
              olaylar: [{ id: yeniId("o"), tur: "tasinma", metin: `${daire} taşındı; kişisel kayıtlar temizlendi.`, tarih: bugun() }, ...v.olaylar]
            };
          },
          `${daire} taşındı. ${ozet.bekleyenMisafir + ozet.kisiselMisafir + ozet.acikAriza + ozet.ilan + ozet.yoklama} kişisel kayıt silindi, geçmiş kayıtlar korundu.`,
          true
        );
        setSonTasinma(ozet);
        setUi((u) => ({ ...u, odak: "A7" }));
      },
      sifirla: () => {
        const v = baslangicVerisi();
        veriRef.current = v;
        setVeri(v);
        setSonTasinma(null);
        setBildirimler([]);
        setUi((u) => ({ ...u, rol: null, sekme: "", odak: "genel", seciliDaire: null, sahne: null, modal: null }));
      }
    };
  }, [veri, ui, bildirimler, sonTasinma, rolSec, sahneSec, bildir, bildirimKapat, geriAl, islem, bildirimEkle]);

  return <DepoBaglam.Provider value={deger}>{children}</DepoBaglam.Provider>;
}

export function useDepo(): DepoDegeri {
  const d = useContext(DepoBaglam);
  if (!d) throw new Error("DepoSaglayici eksik");
  return d;
}

