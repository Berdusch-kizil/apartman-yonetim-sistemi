"use client";

import { motion } from "motion/react";
import type { Daire } from "@/lib/tipler";

interface Props {
  daireler: Daire[];
  rolVar: boolean;
  gece: boolean;
  seciliDaire: string | null;
  uzerindeDaire: string | null;
  katVurgu: boolean;
  teknik: boolean;
  seciliKat: number;
  bariyerAcik: boolean;
  ortakAriza: boolean;
  onDaireSec: (id: string) => void;
  onDaireUzerinde: (id: string | null) => void;
}

const UST = 96;
const KAT = 50;
const ZEMIN = UST + KAT * 6;
const BLOK = { A: 70, B: 450 } as const;
const BLOK_G = 280;
const MOD_G = 132;

export default function Cephe2B(p: Props) {
  const g = p.gece;
  const r = {
    gok1: g ? "#0d1119" : "#eef2f5",
    gok2: g ? "#1a2130" : "#f6f3ec",
    zemin: g ? "#182016" : "#cdd6bc",
    tas: g ? "#3a3f46" : "#ece6da",
    tasKoyu: g ? "#2c3036" : "#d2c9b8",
    cizgi: g ? "#e2b86c" : "#1f3b54",
    hat: g ? "#555c66" : "#b8ae9c",
    pencere: g ? "#1c232d" : "#33404d",
    sicak: "#ffb257",
    cam: g ? "rgba(150,190,220,0.18)" : "rgba(160,200,225,0.45)",
    yol: g ? "#2a2c2e" : "#ddd6c8",
    agac: g ? "#2d3d28" : "#6f8a5c",
    vurgu: g ? "#e2b86c" : "#2f6c9c",
    metin: g ? "#f3eee5" : "#17202a"
  };
  const t = p.teknik;
  const dolgu = (renk: string) => (t ? "transparent" : renk);
  const katOpak = (kat: number) => (p.katVurgu && kat !== p.seciliKat ? 0.16 : 1);

  const birim = (d: Daire) => {
    const bx = BLOK[d.blok] + 8 + d.taraf * (MOD_G + 8);
    const by = UST + (6 - d.kat) * KAT;
    const isik = p.rolVar && g && d.dolu;
    const secili = p.seciliDaire === d.id;
    const uzerinde = p.uzerindeDaire === d.id;
    return (
      <g
        key={d.id}
        style={{ cursor: "pointer", opacity: katOpak(d.kat), transition: "opacity .35s ease" }}
        onClick={() => p.onDaireSec(d.id)}
        onMouseEnter={() => p.onDaireUzerinde(d.id)}
        onMouseLeave={() => p.onDaireUzerinde(null)}
      >
        <rect x={bx} y={by + 3} width={MOD_G} height={KAT - 6} fill={dolgu(uzerinde ? (g ? "#464c55" : "#f6f1e7") : r.tas)} stroke={t ? r.cizgi : r.hat} strokeWidth={t ? 1 : 0.6} />
        <rect
          x={bx + 12}
          y={by + 9}
          width={MOD_G - 24}
          height={KAT - 26}
          fill={t ? "transparent" : isik ? r.sicak : r.pencere}
          stroke={t ? r.cizgi : "none"}
          strokeWidth={0.8}
          style={{ transition: "fill .9s ease" }}
        />
        {isik && !t ? <rect x={bx + 12} y={by + 9} width={MOD_G - 24} height={KAT - 26} fill="url(#sicakParilti)" opacity={0.7} /> : null}
        <line x1={bx + MOD_G / 2 + 10} x2={bx + MOD_G / 2 + 10} y1={by + 9} y2={by + KAT - 17} stroke={t ? r.cizgi : r.hat} strokeWidth={1.4} />
        <rect x={bx + 6} y={by + KAT - 16} width={MOD_G - 12} height={11} fill={t ? "transparent" : r.cam} stroke={t ? r.cizgi : r.hat} strokeWidth={0.8} />
        <line x1={bx + 6} x2={bx + MOD_G - 6} y1={by + KAT - 16} y2={by + KAT - 16} stroke={t ? r.cizgi : g ? "#9aa3ad" : "#7d8790"} strokeWidth={1.6} />
        <rect x={bx + 2} y={by + KAT - 5} width={MOD_G - 4} height={3} fill={dolgu(r.tasKoyu)} stroke={t ? r.cizgi : "none"} strokeWidth={0.6} />
        <text x={bx + 18} y={by + 23} fontSize={11} fontWeight={700} fill={isik && !t ? "#2a1a05" : t ? r.cizgi : g ? "#f3eee5" : "#f8f5ef"}>
          {d.id}
        </text>
        {secili ? <rect x={bx - 2} y={by + 1} width={MOD_G + 4} height={KAT - 2} fill="none" stroke={r.vurgu} strokeWidth={3} rx={3} /> : null}
      </g>
    );
  };

  const blokCiz = (b: "A" | "B") => {
    const x = BLOK[b];
    return (
      <g key={b}>
        <rect x={x - 6} y={ZEMIN - 2} width={BLOK_G + 12} height={10} fill={dolgu(r.tasKoyu)} stroke={t ? r.cizgi : "none"} />
        <rect x={x} y={UST} width={BLOK_G} height={KAT * 6} fill={dolgu(r.tasKoyu)} stroke={t ? r.cizgi : "none"} strokeWidth={0.8} opacity={p.katVurgu ? 0.4 : 1} />
        <rect x={x - 4} y={UST - 14} width={BLOK_G + 8} height={14} fill={dolgu(r.tasKoyu)} stroke={t ? r.cizgi : r.hat} strokeWidth={0.8} opacity={katOpak(7)} />
        <rect x={x + BLOK_G - 80} y={UST - 28} width={48} height={14} fill={dolgu(g ? "#4a525c" : "#9aa1a8")} stroke={t ? r.cizgi : "none"} opacity={katOpak(7)} />
        <text x={x + 8} y={UST - 20} fontSize={11} fontWeight={700} fill={t ? r.cizgi : r.metin} opacity={0.85}>
          {b} Blok
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 820 520" className="h-full w-full" role="img" aria-label="Koru Rezidans 2B mimari cephe: A Blok ve B Blok, ortada cam asansör çekirdeği, önde giriş bariyeri ve güvenlik kulübesi.">
      <defs>
        <linearGradient id="gok" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={r.gok1} />
          <stop offset="100%" stopColor={r.gok2} />
        </linearGradient>
        <radialGradient id="sicakParilti" cx="50%" cy="60%" r="70%">
          <stop offset="0%" stopColor="#fff1c9" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#ffb257" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="camDolgu" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={g ? "rgba(140,180,210,0.15)" : "rgba(170,205,228,0.55)"} />
          <stop offset="50%" stopColor={g ? "rgba(200,225,245,0.25)" : "rgba(230,242,250,0.75)"} />
          <stop offset="100%" stopColor={g ? "rgba(140,180,210,0.15)" : "rgba(170,205,228,0.55)"} />
        </linearGradient>
        <pattern id="izgara" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke={r.cizgi} strokeOpacity={0.12} strokeWidth={0.6} />
        </pattern>
      </defs>
      <rect width="820" height="520" fill={t ? (g ? "#0d1119" : "#f4f1ea") : "url(#gok)"} />
      {t ? <rect width="820" height="520" fill="url(#izgara)" /> : null}
      {g && !t ? (
        <g fill="#f3eee5" opacity={0.6}>
          <circle cx="120" cy="40" r="1" />
          <circle cx="300" cy="22" r="1.2" />
          <circle cx="520" cy="48" r="0.9" />
          <circle cx="700" cy="30" r="1.1" />
          <circle cx="760" cy="70" r="14" fill="#efe6cf" opacity={0.85} />
        </g>
      ) : null}
      <rect x="0" y={ZEMIN + 8} width="820" height={520 - ZEMIN} fill={dolgu(r.zemin)} stroke={t ? r.cizgi : "none"} />
      <path d={`M380 ${ZEMIN + 8} L440 ${ZEMIN + 8} L470 520 L350 520 Z`} fill={dolgu(r.yol)} stroke={t ? r.cizgi : "none"} />
      <rect x="20" y={ZEMIN + 8} width="780" height="14" fill={dolgu(r.yol)} stroke={t ? r.cizgi : "none"} />
      {blokCiz("A")}
      {blokCiz("B")}
      <g>
        {p.ortakAriza ? (
          <rect className="nabiz" x={364} y={UST - 26} width={72} height={KAT * 6 + 34} rx={6} fill="none" stroke="#f0a43a" strokeWidth={4} />
        ) : null}
        <rect x={366} y={UST - 24} width={68} height={KAT * 6 + 32} fill={t ? "transparent" : "url(#camDolgu)"} stroke={t ? r.cizgi : g ? "#7d8a96" : "#5f6f7d"} strokeWidth={1.4} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={366} x2={434} y1={UST + i * KAT} y2={UST + i * KAT} stroke={t ? r.cizgi : r.hat} strokeWidth={0.8} opacity={0.8} />
        ))}
        <rect x={384} y={UST + 3 * KAT + 8} width={32} height={36} rx={2} fill={dolgu(g ? "#8b8f96" : "#d8d2c6")} stroke={t ? r.cizgi : r.hat} />
        {p.ortakAriza ? (
          <g>
            <circle cx={400} cy={UST - 40} r={11} fill="#f0a43a" />
            <text x={400} y={UST - 36} fontSize={13} fontWeight={800} textAnchor="middle" fill="#1b1306">
              !
            </text>
          </g>
        ) : null}
      </g>
      {(["A", "B"] as const).flatMap((b) => p.daireler.filter((d) => d.blok === b).map(birim))}
      {[
        [40, 0.9],
        [345, 0.7],
        [470, 0.7],
        [780, 0.95]
      ].map(([x, s]) => (
        <g key={x} transform={`translate(${x} ${ZEMIN + 8}) scale(${s})`}>
          <rect x={-3} y={-34} width={6} height={34} fill={dolgu(g ? "#3b2f24" : "#6b5440")} stroke={t ? r.cizgi : "none"} />
          <circle cx={0} cy={-48} r={22} fill={dolgu(r.agac)} stroke={t ? r.cizgi : "none"} />
          <circle cx={10} cy={-62} r={13} fill={dolgu(g ? "#35482f" : "#7e9a69")} stroke={t ? r.cizgi : "none"} />
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx={90 + i * 50 + (i > 6 ? 40 : 0)} cy={ZEMIN + 26} rx={14} ry={8} fill={dolgu(r.agac)} stroke={t ? r.cizgi : "none"} />
      ))}
      {[396, 424].map((x) => (
        <g key={x}>
          <rect x={x} y={ZEMIN + 40} width={3} height={14} fill={dolgu(g ? "#555" : "#3b4652")} />
          <circle cx={x + 1.5} cy={ZEMIN + 39} r={3.5} fill={g ? "#ffb257" : "#cfc6b6"} />
          {g && !t ? <circle cx={x + 1.5} cy={ZEMIN + 44} r={18} fill="#ffb257" opacity={0.18} /> : null}
        </g>
      ))}
      <g transform={`translate(520 ${ZEMIN + 60})`}>
        <rect x={0} y={-40} width={74} height={40} fill={dolgu(r.tas)} stroke={t ? r.cizgi : r.hat} />
        <rect x={10} y={-32} width={54} height={18} fill={t ? "transparent" : g ? "#ffc27a" : r.pencere} stroke={t ? r.cizgi : "none"} opacity={g ? 0.9 : 1} />
        <rect x={-6} y={-48} width={86} height={8} fill={dolgu(g ? "#4a525c" : "#3b4652")} stroke={t ? r.cizgi : "none"} />
        <text x={37} y={-52} fontSize={9} fontWeight={700} textAnchor="middle" fill={t ? r.cizgi : r.metin}>
          Güvenlik
        </text>
      </g>
      <g transform={`translate(492 ${ZEMIN + 58})`}>
        <rect x={-5} y={-26} width={10} height={26} fill={dolgu(g ? "#8b8f96" : "#d9d3c7")} stroke={t ? r.cizgi : r.hat} />
        <g transform="translate(0 -20)">
          <motion.g
            initial={false}
            animate={{ rotate: p.bariyerAcik ? 78 : 0 }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
            style={{ originX: 1, originY: 0.5 }}
          >
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={-(i + 1) * 18} y={-3} width={18} height={6} fill={t ? "transparent" : i % 2 === 0 ? "#c2362c" : "#f4f1ea"} stroke={t ? r.cizgi : "#9a8f80"} strokeWidth={0.5} />
            ))}
          </motion.g>
        </g>
      </g>
    </svg>
  );
}
