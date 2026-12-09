"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { createContext, useContext, useEffect, useMemo, useRef, type ComponentRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { Daire, Odak } from "@/lib/tipler";
import { BLOK_D, BLOK_G, BLOK_X, CATI_Y, KAIDE, KAMERA, KAT_H, KAT_SAYISI, daireKonum } from "./geometri";

export interface SahneProps {
  daireler: Daire[];
  rolVar: boolean;
  gece: boolean;
  azHareket: boolean;
  seciliDaire: string | null;
  uzerindeDaire: string | null;
  odak: Odak;
  odakSayac: number;
  katVurgu: boolean;
  teknik: boolean;
  seciliKat: number;
  bariyerAcik: boolean;
  ortakAriza: boolean;
  onDaireSec: (id: string) => void;
  onDaireUzerinde: (id: string | null) => void;
}

interface Gorunus {
  katVurgu: boolean;
  teknik: boolean;
  seciliKat: number;
  gece: boolean;
  az: boolean;
}

const Baglam = createContext<Gorunus>({ katVurgu: false, teknik: false, seciliKat: 4, gece: false, az: false });

const TAS = "#ebe5d9";
const TAS_KOYU = "#cfc6b6";
const ARDUVAZ = "#3b4652";
const METAL = "#8a939c";
const CAM = "#b9d3e3";
const PENCERE = "#2b3541";
const SICAK = new THREE.Color("#ffb257");

function hedefOpaklik(b: Gorunus, kat: number | undefined, opak: number, cam: boolean): number {
  let o = opak;
  if (b.teknik) o = cam ? Math.min(o, 0.05) : 0.06;
  if (b.katVurgu && kat !== undefined && kat !== b.seciliKat) o = b.teknik ? o * 0.5 : o * 0.14;
  return o;
}

function cizgiOpaklik(b: Gorunus, kat: number | undefined): number {
  if (!b.teknik) return 0;
  if (b.katVurgu && kat !== undefined && kat !== b.seciliKat) return 0.16;
  return 0.92;
}

interface HacimProps {
  boyut: [number, number, number];
  konum: [number, number, number];
  renk: string;
  kat?: number;
  opak?: number;
  cam?: boolean;
  puruz?: number;
  metal?: number;
  golge?: boolean;
  cizgi?: boolean;
  parlak?: number;
  parlakRenk?: THREE.Color | string;
}

function Hacim({ boyut, konum, renk, kat, opak = 1, cam = false, puruz = 0.88, metal = 0, golge = true, cizgi = true, parlak = 0, parlakRenk = "#000000" }: HacimProps) {
  const b = useContext(Baglam);
  const [g, y, d] = boyut;
  const geo = useMemo(() => new THREE.BoxGeometry(g, y, d), [g, y, d]);
  const kenar = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const cmat = useRef<THREE.LineBasicMaterial>(null);
  const emis = useMemo(() => new THREE.Color(parlakRenk), [parlakRenk]);

  useEffect(
    () => () => {
      geo.dispose();
      kenar.dispose();
    },
    [geo, kenar]
  );

  useFrame((_, dt) => {
    const h = hedefOpaklik(b, kat, opak, cam);
    const m = mat.current;
    if (m) {
      m.opacity = b.az ? h : THREE.MathUtils.damp(m.opacity, h, 7, dt);
      m.depthWrite = m.opacity > 0.6;
      m.visible = m.opacity > 0.008;
      m.emissive.lerp(emis, b.az ? 1 : 1 - Math.exp(-6 * dt));
      m.emissiveIntensity = b.az ? parlak : THREE.MathUtils.damp(m.emissiveIntensity, parlak, 3.2, dt);
    }
    const c = cmat.current;
    if (c) {
      const t = cizgiOpaklik(b, kat);
      c.opacity = b.az ? t : THREE.MathUtils.damp(c.opacity, t, 7, dt);
      c.visible = c.opacity > 0.01;
    }
  });

  return (
    <group position={konum}>
      <mesh geometry={geo} castShadow={golge && !cam} receiveShadow={!cam}>
        <meshStandardMaterial ref={mat} color={renk} roughness={cam ? 0.08 : puruz} metalness={cam ? 0.15 : metal} transparent opacity={opak} />
      </mesh>
      {cizgi ? (
        <lineSegments geometry={kenar}>
          <lineBasicMaterial ref={cmat} color={b.gece ? "#e2b86c" : "#1f3b54"} transparent opacity={0} />
        </lineSegments>
      ) : null}
    </group>
  );
}

function Daire3B({
  daire,
  rolVar,
  gece,
  secili,
  uzerinde,
  onSec,
  onUzerinde
}: {
  daire: Daire;
  rolVar: boolean;
  gece: boolean;
  secili: boolean;
  uzerinde: boolean;
  onSec: (id: string) => void;
  onUzerinde: (id: string | null) => void;
}) {
  const [x, y] = daireKonum(daire.id);
  const mg = BLOK_G / 2 - 0.14;
  const altY = -KAT_H / 2;
  const isik = rolVar && gece && daire.dolu ? 1.35 : 0;
  const vurgu = secili ? 0.32 : uzerinde ? 0.18 : 0;
  const vurguRenk = gece ? "#e2b86c" : "#3b78a8";
  const olaylar = {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSec(daire.id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onUzerinde(daire.id);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      onUzerinde(null);
      document.body.style.cursor = "";
    }
  };
  return (
    <group position={[x, y, 0]} {...olaylar}>
      <Hacim boyut={[mg, KAT_H - 0.12, BLOK_D]} konum={[0, 0, 0]} renk={TAS} kat={daire.kat} parlak={vurgu} parlakRenk={vurguRenk} />
      <Hacim
        boyut={[mg * 0.8, KAT_H * 0.6, 0.06]}
        konum={[0, 0.06, BLOK_D / 2 + 0.03]}
        renk={PENCERE}
        kat={daire.kat}
        puruz={0.15}
        metal={0.4}
        parlak={isik}
        parlakRenk={SICAK}
      />
      <Hacim boyut={[0.05, KAT_H * 0.6, 0.08]} konum={[mg * 0.12, 0.06, BLOK_D / 2 + 0.07]} renk={ARDUVAZ} kat={daire.kat} cizgi={false} />
      <Hacim boyut={[mg * 0.9, 0.08, 0.75]} konum={[0, altY + 0.08, BLOK_D / 2 + 0.37]} renk={TAS_KOYU} kat={daire.kat} />
      <Hacim boyut={[mg * 0.9, 0.42, 0.03]} konum={[0, altY + 0.33, BLOK_D / 2 + 0.73]} renk={CAM} kat={daire.kat} cam opak={0.32} />
      <Hacim boyut={[mg * 0.9, 0.04, 0.06]} konum={[0, altY + 0.56, BLOK_D / 2 + 0.73]} renk={METAL} kat={daire.kat} metal={0.7} puruz={0.35} cizgi={false} />
    </group>
  );
}

function Blok({ blok }: { blok: "A" | "B" }) {
  const x = BLOK_X[blok];
  const bantlar = Array.from({ length: KAT_SAYISI + 1 }, (_, k) => k);
  return (
    <group>
      <Hacim boyut={[BLOK_G + 0.5, KAIDE, BLOK_D + 0.5]} konum={[x, KAIDE / 2, 0]} renk={TAS_KOYU} />
      {bantlar.map((k) => (
        <Hacim
          key={k}
          boyut={[BLOK_G + 0.16, 0.1, BLOK_D + 0.16]}
          konum={[x, KAIDE + k * KAT_H, 0]}
          renk={TAS_KOYU}
          kat={k === 0 ? 1 : k === KAT_SAYISI ? KAT_SAYISI : k}
          cizgi={false}
        />
      ))}
      <Hacim boyut={[0.16, KAT_SAYISI * KAT_H, BLOK_D + 0.12]} konum={[x, KAIDE + (KAT_SAYISI * KAT_H) / 2, 0]} renk={TAS_KOYU} cizgi={false} kat={7} />
      <Hacim boyut={[BLOK_G + 0.2, 0.38, BLOK_D + 0.2]} konum={[x, CATI_Y + 0.19, 0]} renk={TAS_KOYU} kat={7} />
      <Hacim boyut={[1.4, 0.5, 1.1]} konum={[x + 1.6, CATI_Y + 0.63, -0.6]} renk={METAL} kat={7} metal={0.5} puruz={0.5} />
    </group>
  );
}

function Cekirdek({ ortakAriza, az }: { ortakAriza: boolean; az: boolean }) {
  const yuk = CATI_Y + 0.7;
  const kabin = useRef<THREE.Group>(null);
  const nabiz = useRef<THREE.Mesh>(null);
  const nabizMat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    if (kabin.current) {
      const hedef = az ? KAIDE + 0.6 : KAIDE + 0.6 + ((Math.sin(t * 0.35) + 1) / 2) * (KAT_SAYISI - 1) * KAT_H;
      kabin.current.position.y = THREE.MathUtils.damp(kabin.current.position.y, hedef, 4, dt);
    }
    if (nabiz.current && nabizMat.current) {
      if (!ortakAriza) {
        nabizMat.current.opacity = THREE.MathUtils.damp(nabizMat.current.opacity, 0, 5, dt);
      } else if (az) {
        nabizMat.current.opacity = 0.22;
        nabiz.current.scale.setScalar(1);
      } else {
        const p = (t % 2.4) / 2.4;
        nabizMat.current.opacity = 0.32 * (1 - p);
        nabiz.current.scale.set(1 + p * 0.35, 1 + p * 0.04, 1 + p * 0.35);
      }
      nabiz.current.visible = nabizMat.current.opacity > 0.01;
    }
  });
  const katlar = Array.from({ length: KAT_SAYISI }, (_, i) => i + 1);
  return (
    <group>
      <Hacim boyut={[1.8, yuk, 2.3]} konum={[0, yuk / 2, 0.2]} renk="#9cc3dc" cam opak={0.4} />
      {[-0.88, 0.88].flatMap((px) =>
        [-0.93, 1.33].map((pz) => <Hacim key={`${px}${pz}`} boyut={[0.07, yuk, 0.07]} konum={[px, yuk / 2, pz]} renk={ARDUVAZ} metal={0.6} puruz={0.4} cizgi={false} />)
      )}
      {katlar.map((k) => (
        <Hacim key={k} boyut={[2.3, 0.08, 1.4]} konum={[0, KAIDE + (k - 1) * KAT_H + 0.04, -0.4]} renk={TAS_KOYU} kat={k} cizgi={false} />
      ))}
      <group ref={kabin} position={[0, KAIDE + 0.6, 0.2]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 1.0, 1.3]} />
          <meshStandardMaterial color="#d8d2c6" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>
      <mesh ref={nabiz} position={[0, yuk / 2, 0.2]}>
        <boxGeometry args={[1.95, yuk + 0.1, 2.45]} />
        <meshBasicMaterial ref={nabizMat} color="#f0a43a" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Agac({ konum, olcek = 1 }: { konum: [number, number, number]; olcek?: number }) {
  return (
    <group position={konum} scale={olcek}>
      <mesh castShadow position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.09, 0.13, 1.2, 8]} />
        <meshStandardMaterial color="#6b5440" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 1.65, 0]}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#5f7a4e" roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow position={[0.25, 2.25, 0.1]}>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#6e8a5a" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function Cali({ konum }: { konum: [number, number, number] }) {
  return (
    <mesh castShadow position={konum} scale={[1, 0.65, 1]}>
      <icosahedronGeometry args={[0.38, 1]} />
      <meshStandardMaterial color="#728c5d" roughness={0.95} flatShading />
    </mesh>
  );
}

function Aydinlatma({ konum, gece, az }: { konum: [number, number, number]; gece: boolean; az: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    if (mat.current) {
      const h = gece ? 3 : 0.05;
      mat.current.emissiveIntensity = az ? h : THREE.MathUtils.damp(mat.current.emissiveIntensity, h, 2.5, dt);
    }
  });
  return (
    <group position={konum}>
      <mesh castShadow position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.6, 10]} />
        <meshStandardMaterial color={ARDUVAZ} metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.63, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.08, 10]} />
        <meshStandardMaterial ref={mat} color="#3a3128" emissive="#ffb257" emissiveIntensity={0} />
      </mesh>
    </group>
  );
}

function Bariyer({ acik, az }: { acik: boolean; az: boolean }) {
  const kol = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!kol.current) return;
    const h = acik ? Math.PI * 0.46 : 0;
    kol.current.rotation.z = az ? h : THREE.MathUtils.damp(kol.current.rotation.z, h, 3.2, dt);
  });
  const seritler = Array.from({ length: 6 }, (_, i) => i);
  return (
    <group position={[1.4, 0, 14.3]}>
      <mesh castShadow position={[0, 0.5, 0]}>
        <boxGeometry args={[0.3, 1.0, 0.3]} />
        <meshStandardMaterial color="#d9d3c7" roughness={0.6} />
      </mesh>
      <group ref={kol} position={[0, 0.85, 0]}>
        {seritler.map((i) => (
          <mesh key={i} castShadow position={[-0.22 - i * 0.45, 0, 0]}>
            <boxGeometry args={[0.45, 0.09, 0.07]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#c2362c" : "#f4f1ea"} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Kulube({ gece, az }: { gece: boolean; az: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    if (mat.current) {
      const h = gece ? 1.2 : 0;
      mat.current.emissiveIntensity = az ? h : THREE.MathUtils.damp(mat.current.emissiveIntensity, h, 2.5, dt);
    }
  });
  return (
    <group position={[3.4, 0, 14.8]}>
      <mesh castShadow receiveShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[2.0, 0.12, 1.8]} />
        <meshStandardMaterial color={TAS_KOYU} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
        <boxGeometry args={[1.5, 1.2, 1.3]} />
        <meshStandardMaterial color={TAS} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.85, 0.66]}>
        <boxGeometry args={[1.2, 0.6, 0.03]} />
        <meshStandardMaterial ref={mat} color={PENCERE} emissive="#ffc27a" emissiveIntensity={0} metalness={0.3} roughness={0.15} />
      </mesh>
      <mesh position={[-0.76, 0.85, 0]}>
        <boxGeometry args={[0.03, 0.6, 0.9]} />
        <meshStandardMaterial color={PENCERE} metalness={0.3} roughness={0.15} />
      </mesh>
      <mesh castShadow position={[0, 1.4, 0.1]}>
        <boxGeometry args={[2.0, 0.12, 1.8]} />
        <meshStandardMaterial color={ARDUVAZ} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Avlu({ gece, az }: { gece: boolean; az: boolean }) {
  const zemin = useRef<THREE.MeshStandardMaterial>(null);
  const hedefZemin = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    if (!zemin.current) return;
    hedefZemin.set(gece ? "#1d261c" : "#c5cfb3");
    zemin.current.color.lerp(hedefZemin, az ? 1 : 1 - Math.exp(-2.5 * dt));
  });
  const agaclar: [number, number, number, number][] = [
    [-9.6, 0, 7, 1.1],
    [-6.6, 0, 10, 0.9],
    [-3.6, 0, 12.4, 0.8],
    [5.8, 0, 10.2, 0.95],
    [8.8, 0, 7.2, 1.1],
    [-11.2, 0, 0.8, 1.2],
    [11.3, 0, 0.4, 1.2],
    [-10.4, 0, -4.6, 1],
    [10.6, 0, -4.8, 1],
    [-7, 0, 15.5, 0.85],
    [9.8, 0, 13.6, 0.85]
  ];
  const calilar: [number, number, number][] = [];
  for (let x = -7.8; x <= -1.8; x += 1.0) calilar.push([x, 0.2, BLOK_D / 2 + 3.7]);
  for (let x = 1.8; x <= 7.8; x += 1.0) calilar.push([x, 0.2, BLOK_D / 2 + 3.7]);
  const lambalar: [number, number, number][] = [
    [-1.25, 0, 6.2],
    [1.25, 0, 8.4],
    [-1.25, 0, 10.6],
    [1.25, 0, 12.6],
    [-5, 0, BLOK_D / 2 + 2.9],
    [5, 0, BLOK_D / 2 + 2.9]
  ];
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[42, 64]} />
        <meshStandardMaterial ref={zemin} color="#c5cfb3" roughness={1} />
      </mesh>
      <mesh receiveShadow position={[0, 0.015, BLOK_D / 2 + 1.9]}>
        <boxGeometry args={[19, 0.03, 2.6]} />
        <meshStandardMaterial color="#d7d0c2" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 10.2]}>
        <boxGeometry args={[1.9, 0.04, 11.2]} />
        <meshStandardMaterial color="#d7d0c2" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 0.012, 15.5]}>
        <boxGeometry args={[9, 0.025, 3]} />
        <meshStandardMaterial color="#9b9a95" roughness={0.95} />
      </mesh>
      {agaclar.map(([x, y, z, s]) => (
        <Agac key={`${x}${z}`} konum={[x, y, z]} olcek={s} />
      ))}
      {calilar.map((k) => (
        <Cali key={`${k[0]}`} konum={k} />
      ))}
      {lambalar.map((k) => (
        <Aydinlatma key={`${k[0]}${k[2]}`} konum={k} gece={gece} az={az} />
      ))}
    </group>
  );
}

function Isiklar({ gece, az }: { gece: boolean; az: boolean }) {
  const { scene } = useThree();
  const gunes = useRef<THREE.DirectionalLight>(null);
  const ortam = useRef<THREE.AmbientLight>(null);
  const yari = useRef<THREE.HemisphereLight>(null);
  const yol = useRef<THREE.Group>(null);
  const renk = useMemo(() => ({ arka: new THREE.Color(), hedef: new THREE.Color(), gunes: new THREE.Color() }), []);
  useEffect(() => {
    scene.background = new THREE.Color(gece ? "#0d1119" : "#e9eef2");
    scene.fog = new THREE.Fog(gece ? "#0d1119" : "#e9eef2", 38, 90);
    return () => {
      scene.background = null;
      scene.fog = null;
    };
  }, [scene]);
  useFrame((_, dt) => {
    const k = az ? 1 : 1 - Math.exp(-2.2 * dt);
    renk.hedef.set(gece ? "#0d1119" : "#e9eef2");
    if (scene.background instanceof THREE.Color) scene.background.lerp(renk.hedef, k);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.lerp(renk.hedef, k);
    const d = (a: number, b: number) => (az ? b : THREE.MathUtils.damp(a, b, 2.2, dt));
    if (gunes.current) {
      gunes.current.intensity = d(gunes.current.intensity, gece ? 0.45 : 2.4);
      renk.gunes.set(gece ? "#9fb5d9" : "#fff3df");
      gunes.current.color.lerp(renk.gunes, k);
      const hx = gece ? -12 : 13;
      const hy = gece ? 15 : 19;
      gunes.current.position.x = d(gunes.current.position.x, hx);
      gunes.current.position.y = d(gunes.current.position.y, hy);
    }
    if (ortam.current) ortam.current.intensity = d(ortam.current.intensity, gece ? 0.18 : 0.55);
    if (yari.current) yari.current.intensity = d(yari.current.intensity, gece ? 0.22 : 0.75);
    if (yol.current) {
      yol.current.children.forEach((c) => {
        const l = c as THREE.PointLight;
        l.intensity = d(l.intensity, gece ? 4.5 : 0);
      });
    }
  });
  return (
    <>
      <ambientLight ref={ortam} intensity={0.55} />
      <hemisphereLight ref={yari} args={["#eef3f7", "#b8ab94", 0.75]} />
      <directionalLight
        ref={gunes}
        position={[13, 19, 12]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
      />
      <group ref={yol}>
        {[
          [0, 1.4, 7.3],
          [0, 1.4, 11.6],
          [-5, 1.4, BLOK_D / 2 + 3],
          [5, 1.4, BLOK_D / 2 + 3]
        ].map((p) => (
          <pointLight key={`${p[0]}${p[2]}`} position={p as [number, number, number]} color="#ffb257" intensity={0} distance={7} decay={1.6} />
        ))}
      </group>
    </>
  );
}

type KontrolRef = ComponentRef<typeof OrbitControls>;

function KameraYonetici({ odak, odakSayac, az, kontrol }: { odak: Odak; odakSayac: number; az: boolean; kontrol: RefObject<KontrolRef | null> }) {
  const { camera } = useThree();
  const ucus = useRef(true);
  const v1 = useRef(new THREE.Vector3());
  const v2 = useRef(new THREE.Vector3());
  const hk = useMemo(() => new THREE.Vector3(), []);
  const hh = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    ucus.current = true;
    v1.current.set(0, 0, 0);
    v2.current.set(0, 0, 0);
    if (az && kontrol.current) {
      const k = KAMERA[odak];
      camera.position.set(...k.konum);
      kontrol.current.target.set(...k.hedef);
      kontrol.current.update();
      ucus.current = false;
    }
  }, [odak, odakSayac, az, camera, kontrol]);

  useEffect(() => {
    const c = kontrol.current;
    if (!c) return;
    const dur = () => {
      ucus.current = false;
    };
    c.addEventListener("start", dur);
    return () => c.removeEventListener("start", dur);
  });

  useFrame((_, dt) => {
    const c = kontrol.current;
    if (!ucus.current || !c) return;
    const h = Math.min(dt, 1 / 30);
    const k = KAMERA[odak];
    hk.set(...k.konum);
    hh.set(...k.hedef);
    const yay = 15;
    const sonum = 7.6;
    tmp.copy(hk).sub(camera.position).multiplyScalar(yay * h);
    v1.current.add(tmp).multiplyScalar(Math.exp(-sonum * h));
    camera.position.addScaledVector(v1.current, h);
    tmp.copy(hh).sub(c.target).multiplyScalar(yay * h);
    v2.current.add(tmp).multiplyScalar(Math.exp(-sonum * h));
    c.target.addScaledVector(v2.current, h);
    c.update();
    if (camera.position.distanceTo(hk) < 0.01 && c.target.distanceTo(hh) < 0.01 && v1.current.length() < 0.01) ucus.current = false;
  });
  return null;
}

function Ipucu({ id, daireler, rolVar }: { id: string | null; daireler: Daire[]; rolVar: boolean }) {
  if (!id) return null;
  const d = daireler.find((x) => x.id === id);
  if (!d) return null;
  const [x, y] = daireKonum(id);
  return (
    <Html position={[x, y + 0.8, BLOK_D / 2 + 0.8]} center pointerEvents="none" zIndexRange={[20, 0]}>
      <div className="pointer-events-none whitespace-nowrap rounded-lg border border-cizgi bg-yuzey px-2.5 py-1.5 text-xs font-semibold text-ink shadow-kart">
        {d.id}
        {rolVar ? <span className="font-normal text-soluk"> · {d.dolu ? `${d.soyad ?? "Dolu"}` : "Boş"}</span> : null}
      </div>
    </Html>
  );
}

function Sahne(p: SahneProps & { kontrol: RefObject<KontrolRef | null> }) {
  const gorunus = useMemo<Gorunus>(
    () => ({ katVurgu: p.katVurgu, teknik: p.teknik, seciliKat: p.seciliKat, gece: p.gece, az: p.azHareket }),
    [p.katVurgu, p.teknik, p.seciliKat, p.gece, p.azHareket]
  );
  return (
    <Baglam.Provider value={gorunus}>
      <Isiklar gece={p.gece} az={p.azHareket} />
      <Avlu gece={p.gece} az={p.azHareket} />
      <Blok blok="A" />
      <Blok blok="B" />
      <Cekirdek ortakAriza={p.ortakAriza} az={p.azHareket} />
      {p.daireler.map((d) => (
        <Daire3B
          key={d.id}
          daire={d}
          rolVar={p.rolVar}
          gece={p.gece}
          secili={p.seciliDaire === d.id}
          uzerinde={p.uzerindeDaire === d.id}
          onSec={p.onDaireSec}
          onUzerinde={p.onDaireUzerinde}
        />
      ))}
      <Kulube gece={p.gece} az={p.azHareket} />
      <Bariyer acik={p.bariyerAcik} az={p.azHareket} />
      <Ipucu id={p.uzerindeDaire} daireler={p.daireler} rolVar={p.rolVar} />
      <KameraYonetici odak={p.odak} odakSayac={p.odakSayac} az={p.azHareket} kontrol={p.kontrol} />
    </Baglam.Provider>
  );
}

export default function Sahne3B(p: SahneProps): ReactNode {
  const kontrol = useRef<KontrolRef>(null);
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 2]}
      camera={{ position: KAMERA.genel.konum, fov: 36, near: 0.5, far: 200 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => p.onDaireUzerinde(null)}
      aria-hidden="true"
    >
      <Sahne {...p} kontrol={kontrol} />
      <OrbitControls
        ref={kontrol}
        makeDefault
        target={KAMERA.genel.hedef}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={46}
        maxPolarAngle={Math.PI / 2.08}
        enablePan
      />
    </Canvas>
  );
}
