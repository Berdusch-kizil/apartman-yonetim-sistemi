import type { Odak } from "@/lib/tipler";

export const BLOK_X = { A: -4.6, B: 4.6 } as const;
export const BLOK_G = 7;
export const BLOK_D = 4.5;
export const KAT_H = 1.25;
export const KAIDE = 0.3;
export const KAT_SAYISI = 6;
export const CATI_Y = KAIDE + KAT_SAYISI * KAT_H;

export function daireKonum(id: string): [number, number, number] {
  const blok = id[0] as "A" | "B";
  const no = Number(id.slice(1));
  const kat = Math.ceil(no / 2);
  const taraf = no % 2 === 1 ? 0 : 1;
  const x = BLOK_X[blok] + (taraf === 0 ? -BLOK_G / 4 : BLOK_G / 4);
  const y = KAIDE + (kat - 0.5) * KAT_H;
  return [x, y, 0];
}

const a7 = daireKonum("A7");

export const KAMERA: Record<Odak, { konum: [number, number, number]; hedef: [number, number, number] }> = {
  genel: { konum: [15, 10.5, 23], hedef: [0, 3.6, 2] },
  bariyer: { konum: [7.5, 3.6, 21.5], hedef: [0.6, 0.9, 14.2] },
  asansor: { konum: [3.8, 6.2, 9.5], hedef: [0, 4.4, 0] },
  A7: { konum: [a7[0] + 5.5, a7[1] + 2.6, 15.5], hedef: [a7[0] + 0.6, a7[1], BLOK_D / 2] }
};
