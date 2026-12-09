import type { Daire, Rol, Veri, YoklamaDurum } from "./tipler";

export const SITE_ADI = "Koru Rezidans";
export const AIDAT = 1850;
export const SAKIN_DAIRE = "A7";
export const YONETICI_DAIRE = "A12";

export const ROLLER: Record<Rol, { ad: string; alt: string; aciklama: string }> = {
  sakin: { ad: "Sakin", alt: "A Blok 7, Kaya ailesi", aciklama: "Misafir, arıza, aidat, yoklama ve mahalle" },
  yonetici: { ad: "Yönetici", alt: "Sevgi Arslan, A Blok 12", aciklama: "Para özeti, bakım, yoklama ve taşınma" },
  guvenlik: { ad: "Güvenlik", alt: "Giriş kapısı nöbeti", aciklama: "Kapı araması, içeridekiler ve usta girişi" }
};

export const GORUNURLUK = {
  misafir: {
    baslik: "Misafir kaydı",
    kim: "Bu daire ve Güvenlik görür. Yönetici ve komşular görmez."
  },
  arizaDaire: {
    baslik: "Daire içi arıza",
    kim: "Yalnız bu daire ve Yönetici görür. Güvenlik yalnız usta giriş iznini görür."
  },
  arizaOrtak: {
    baslik: "Ortak alan arızası",
    kim: "Önce yalnız Yönetici görür. Onaylanınca tüm sakinler görür, Güvenlik yalnız başlığı görür."
  },
  gider: {
    baslik: "Gider",
    kim: "Tüm sakinler tutarı ve açıklamayı görür; belge yalnız Yönetici'dedir. Daire içi giderde daire numarası kimseye gösterilmez."
  },
  aidat: {
    baslik: "Aidat",
    kim: "Kendi borcunuzu yalnız siz görürsünüz. Yönetici yalnız toplamları görür."
  },
  yoklama: {
    baslik: "Deprem yoklaması",
    kim: "Sakin kendi durumunu ve bina toplamını görür. Daire listesi yalnız Yönetici ve Güvenlik'tedir."
  },
  ilan: {
    baslik: "Mahalle ilanı",
    kim: "Tüm sakinler görür. Güvenlik görmez."
  },
  tasinma: {
    baslik: "Taşınma",
    kim: "Yalnız Yönetici başlatır. Geçmiş kayıtlar korunur, kişisel kayıtlar silinir."
  }
} as const;

export type GorunurlukAnahtar = keyof typeof GORUNURLUK;

const SOYADLAR: Record<string, string> = {
  A1: "Yıldız", A2: "Şahin", A3: "Çelik", A4: "Aydın", A5: "Öztürk", A6: "Doğan",
  A7: "Kaya", A8: "Koç", A10: "Kurt", A11: "Özkan", A12: "Arslan",
  B1: "Polat", B2: "Erdem", B3: "Güneş", B5: "Aksoy", B6: "Demir", B7: "Bulut",
  B8: "Tekin", B9: "Uçar", B10: "Kılıç", B11: "Ateş", B12: "Sarı"
};

export const BOS_BASLANGIC = ["A9", "B4"];

function daireleriUret(): Daire[] {
  const liste: Daire[] = [];
  (["A", "B"] as const).forEach((blok) => {
    for (let no = 1; no <= 12; no++) {
      const id = `${blok}${no}`;
      const dolu = !BOS_BASLANGIC.includes(id);
      liste.push({
        id,
        blok,
        no,
        kat: Math.ceil(no / 2),
        taraf: no % 2 === 1 ? 0 : 1,
        dolu,
        soyad: dolu ? SOYADLAR[id] ?? null : null
      });
    }
  });
  return liste;
}

export function baslangicVerisi(): Veri {
  const daireler = daireleriUret();
  const yoklama: Record<string, YoklamaDurum> = {};
  daireler.forEach((d) => {
    if (d.dolu) yoklama[d.id] = "bilinmiyor";
  });
  return {
    daireler,
    misafirler: [
      { id: "m1", ad: "Elif Demir", plaka: "06 EDM 42", daire: "B6", durum: "iceride", saat: "13:20" },
      { id: "m2", ad: "Can Erdem", plaka: "34 KRN 815", daire: "B2", durum: "bekleniyor", saat: "15:00" },
      { id: "m3", ad: "Selin Koç", plaka: "43 SK 210", daire: "A8", durum: "cikti", saat: "10:05" }
    ],
    arizalar: [
      {
        id: "r1",
        baslik: "Otopark aydınlatması yanmıyor",
        aciklama: "Kuzey otopark girişindeki iki armatür.",
        kapsam: "ortak",
        daire: null,
        durum: "cozuldu",
        kaynak: "afis",
        ustaIzni: false,
        tarih: "28.11.2026"
      },
      {
        id: "r2",
        baslik: "Mutfak lavabosu sızdırıyor",
        aciklama: "Lavabo altındaki bağlantıdan damlama var.",
        kapsam: "daire",
        daire: "A7",
        durum: "onayli",
        kaynak: "sakin",
        ustaIzni: true,
        tarih: "06.12.2026"
      },
      {
        id: "r3",
        baslik: "Balkon kapısı menteşesi",
        aciklama: "Kapı kapanırken sürtüyor.",
        kapsam: "daire",
        daire: "B5",
        durum: "cozuldu",
        kaynak: "sakin",
        ustaIzni: false,
        tarih: "30.11.2026"
      }
    ],
    giderler: [
      { id: "g1", aciklama: "Asansör periyodik bakımı", tutar: 4200, kategori: "Bakım", belge: "fatura-asansor-kasim.pdf", arizaId: null, daireIci: false, tarih: "02.12.2026" },
      { id: "g2", aciklama: "Ortak alan temizliği (aralık)", tutar: 6500, kategori: "Temizlik", belge: "temizlik-sozlesme-aralik.pdf", arizaId: null, daireIci: false, tarih: "01.12.2026" },
      { id: "g3", aciklama: "Ortak alan elektriği", tutar: 3180.4, kategori: "Enerji", belge: "elektrik-kasim.pdf", arizaId: null, daireIci: false, tarih: "04.12.2026" },
      { id: "g4", aciklama: "Otopark armatür değişimi", tutar: 960.75, kategori: "Bakım", belge: "armatur-fis.jpg", arizaId: "r1", daireIci: false, tarih: "29.11.2026" },
      { id: "g5", aciklama: "Bahçe budaması", tutar: 1750, kategori: "Peyzaj", belge: "peyzaj-fatura.pdf", arizaId: null, daireIci: false, tarih: "26.11.2026" }
    ],
    yoklama,
    yoklamaAcik: false,
    ilanlar: [
      { id: "i1", daire: "A7", baslik: "Darbeli matkap ödünç verilir", tur: "odunc", tarih: "05.12.2026" },
      { id: "i2", daire: "B3", baslik: "Çocuk bisikleti (16 jant) satılık", tur: "ilan", tarih: "03.12.2026" },
      { id: "i3", daire: "A5", baslik: "Katlanır merdiven ödünç verilir", tur: "odunc", tarih: "01.12.2026" },
      { id: "i4", daire: "B10", baslik: "Cumartesi bahçe kahvaltısı, herkes davetli", tur: "ilan", tarih: "07.12.2026" }
    ],
    olaylar: [
      { id: "o1", tur: "kapi", metin: "B6 için misafir girişi yapıldı.", tarih: "09.12.2026 13:20" },
      { id: "o2", tur: "ariza", metin: "Otopark aydınlatması arızası çözüldü.", tarih: "29.11.2026" },
      { id: "o3", tur: "aidat", metin: "Kasım aidatları kapatıldı.", tarih: "30.11.2026" },
      { id: "o4", tur: "gider", metin: "Asansör periyodik bakımı gideri eklendi.", tarih: "02.12.2026" }
    ],
    borclar: { A7: 1850, A3: 1850, B2: 3700, B9: 1850, B11: 1850 },
    tahsilat: 18 * AIDAT,
    kasaDevir: 84250,
    tasinanAlacak: 0,
    makbuzlar: {
      A7: [
        { no: "KR-2026-1107", donem: "Kasım 2026", tutar: AIDAT, tarih: "07.11.2026" },
        { no: "KR-2026-1006", donem: "Ekim 2026", tutar: AIDAT, tarih: "06.10.2026" }
      ]
    },
    bariyerAcik: false
  };
}

export const YOKLAMA_TOHUM: Record<string, YoklamaDurum> = {
  A1: "guvende", A2: "guvende", A4: "guvende", A5: "guvende", A8: "guvende", A11: "guvende",
  B1: "guvende", B3: "guvende", B5: "guvende", B6: "guvende", B10: "guvende", B12: "guvende",
  B8: "yardim"
};

export const GELECEK_FIKIRLER = [
  {
    baslik: "KVKK Kurul kararı notu — 18.02.2026 (2026/348)",
    metin: "Karar metni okunacak; görünürlük tablosundaki her satır bu karara göre tek tek gözden geçirilecek."
  },
  {
    baslik: "KVKK Kurul kararı notu — 29.04.2026 (2026/921)",
    metin: "Karar metni okunacak; misafir ve plaka kayıtlarının saklama süresi ile otomatik silme kuralı buna göre belirlenecek."
  },
  {
    baslik: "Site tanıtım sayfası",
    metin: "Dışarıdan yalnız genel bilgi; sakin, borç ve boş daire bilgisi giriş sonrası."
  },
  {
    baslik: "Bilerek yapılmayanlar",
    metin: "Açık borç listesi, yüz veya parmak izi, kimlik fotokopisi ve başkası adına giriş (taklit) modu bu üründe yer almaz."
  }
];

export function para(tutar: number): string {
  return new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(tutar) + " TL";
}

export function paraKisa(tutar: number): string {
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(tutar) + " TL";
}

export function simdi(): string {
  const d = new Date();
  return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

export function bugun(): string {
  return new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function plakaNormal(p: string): string {
  return p.toLocaleUpperCase("tr-TR").replace(/\s+/g, "");
}
