export type Rol = "sakin" | "yonetici" | "guvenlik";
export type Blok = "A" | "B";
export type Odak = "genel" | "bariyer" | "asansor" | "A7";
export type Gorunum = "3b" | "2b";

export interface Daire {
  id: string;
  blok: Blok;
  no: number;
  kat: number;
  taraf: 0 | 1;
  dolu: boolean;
  soyad: string | null;
}

export type MisafirDurum = "bekleniyor" | "iceride" | "cikti";

export interface Misafir {
  id: string;
  ad: string;
  plaka: string;
  daire: string;
  durum: MisafirDurum;
  saat: string;
}

export type ArizaDurum = "onay-bekliyor" | "onayli" | "cozuldu";
export type ArizaKapsam = "ortak" | "daire";

export interface Ariza {
  id: string;
  baslik: string;
  aciklama: string;
  kapsam: ArizaKapsam;
  daire: string | null;
  durum: ArizaDurum;
  kaynak: "afis" | "sakin" | "yonetici";
  ustaIzni: boolean;
  tarih: string;
}

export type GiderKategori = "Bakım" | "Temizlik" | "Enerji" | "Güvenlik" | "Peyzaj" | "Diğer";

export interface Gider {
  id: string;
  aciklama: string;
  tutar: number;
  kategori: GiderKategori;
  belge: string;
  arizaId: string | null;
  daireIci: boolean;
  tarih: string;
}

export type YoklamaDurum = "bilinmiyor" | "guvende" | "yardim";

export interface Ilan {
  id: string;
  daire: string;
  baslik: string;
  tur: "ilan" | "odunc";
  tarih: string;
}

export type OlayTur = "kapi" | "gider" | "ariza" | "aidat" | "tasinma";

export interface Olay {
  id: string;
  tur: OlayTur;
  metin: string;
  tarih: string;
}

export interface Makbuz {
  no: string;
  donem: string;
  tutar: number;
  tarih: string;
}

export interface Veri {
  daireler: Daire[];
  misafirler: Misafir[];
  arizalar: Ariza[];
  giderler: Gider[];
  yoklama: Record<string, YoklamaDurum>;
  yoklamaAcik: boolean;
  ilanlar: Ilan[];
  olaylar: Olay[];
  borclar: Record<string, number>;
  tahsilat: number;
  kasaDevir: number;
  tasinanAlacak: number;
  makbuzlar: Record<string, Makbuz[]>;
  bariyerAcik: boolean;
}
