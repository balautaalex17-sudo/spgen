"use client";

import { Environment, Html, Lightformer, MeshTransmissionMaterial, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ZONES, type ZoneKey } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

const MODEL = "/models/anatomy-male.glb";
const ACCENT = new THREE.Color("#f0532b");

export type AnatomyBadge = { zone: ZoneKey; label: string; detail?: string };

export type AnatomySceneProps = {
  /** "corp": the whole body with numbered zones. "genunchi": glass close-up of the right knee. */
  mode?: "corp" | "genunchi";
  selected?: ZoneKey | null;
  onPick?: (zone: ZoneKey) => void;
  badges?: AnatomyBadge[];
  /** Let the person turn the body by dragging. */
  rotate?: boolean;
  className?: string;
  /** Text of the knee callout. */
  callout?: { title: string; detail: string };
};

type GLTFNodes = Record<string, THREE.Object3D>;

function meshesOf(nodes: GLTFNodes, group: string): THREE.Mesh[] {
  const g = nodes[group];
  if (!g) return [];
  return g.children.filter((c): c is THREE.Mesh => (c as THREE.Mesh).isMesh);
}

/** The file has a group "skin" holding a mesh also named "skin" (the loader renames it "skin_1"). */
function skinMesh(nodes: GLTFNodes): THREE.Mesh | undefined {
  return meshesOf(nodes, "skin")[0];
}

function Part({ mesh, children, material, onClick, name }: { mesh: THREE.Mesh; children?: React.ReactNode; material?: THREE.Material; onClick?: () => void; name?: string }) {
  return (
    <mesh
      name={name ?? mesh.name}
      geometry={mesh.geometry}
      position={mesh.position}
      quaternion={mesh.quaternion}
      scale={mesh.scale}
      material={material}
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
    >
      {children}
    </mesh>
  );
}

const zoneOfMesh = (name: string): ZoneKey | null => ZONES.find((z) => z.meshes.includes(name))?.key ?? null;

// Shared by every body on the page (this module only loads in the browser).
const BODY_MATS = {
  skin: new THREE.MeshPhysicalMaterial({ color: "#f1ebe3", roughness: 0.55, transparent: true, opacity: 0.22, depthWrite: false }),
  bone: new THREE.MeshStandardMaterial({ color: "#e6dfd2", roughness: 0.7 }),
  muscle: new THREE.MeshStandardMaterial({ color: "#d8cdc1", roughness: 0.6, transparent: true, opacity: 0.55 }),
  glow: new THREE.MeshStandardMaterial({ color: "#f0532b", emissive: ACCENT, emissiveIntensity: 1.4, roughness: 0.6, toneMapped: false }),
};

function Body({ selected, onPick, badges }: Pick<AnatomySceneProps, "selected" | "onPick" | "badges">) {
  const { nodes } = useGLTF(MODEL) as unknown as { nodes: GLTFNodes };
  const skin = skinMesh(nodes);
  const bones = useMemo(() => meshesOf(nodes, "skeleton"), [nodes]);
  const muscles = useMemo(() => meshesOf(nodes, "muscles"), [nodes]);
  const mats = BODY_MATS;
  const selectedMeshes = new Set(selected ? ZONES.find((z) => z.key === selected)?.meshes : []);
  useFrame(({ clock }) => {
    BODY_MATS.glow.emissiveIntensity = 1.3 + Math.sin(clock.elapsedTime * 2.4) * 0.45;
  });

  return (
    <group>
      {skin?.isMesh && <Part mesh={skin} material={mats.skin} />}
      {bones.map((b) => (
        <Part key={b.name} mesh={b} material={mats.bone} />
      ))}
      {muscles.map((m) => {
        const z = zoneOfMesh(m.name);
        return <Part key={m.name} mesh={m} material={selectedMeshes.has(m.name) ? mats.glow : mats.muscle} onClick={z && onPick ? () => onPick(z) : undefined} />;
      })}
      {badges?.map((b, i) => {
        const z = ZONES.find((x) => x.key === b.zone)!;
        const on = selected === b.zone;
        return (
          <Html key={b.zone} position={z.anchor} center zIndexRange={[30, 0]}>
            <button
              type="button"
              onClick={() => onPick?.(b.zone)}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap rounded-full border py-1 pr-3 pl-1 text-[13px] font-semibold shadow-sm transition-colors",
                on ? "border-brand bg-brand text-white" : "border-hair bg-white/95 text-ink hover:border-ink/30",
              )}
            >
              <span className={cn("grid size-6 place-items-center rounded-full text-[12px] tnum", on ? "bg-white text-brand" : "bg-ink text-white")}>{i + 1}</span>
              {b.label}
              {b.detail && <span className={cn("font-medium", on ? "text-white/85" : "text-ink-2")}>{b.detail}</span>}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

/** Rough position of the ACL inside the right knee, drawn as a marker (the model has no ligaments). */
const ACL_POS: [number, number, number] = [-0.072, 0.452, -0.022];

function Knee({ callout }: Pick<AnatomySceneProps, "callout">) {
  const { nodes } = useGLTF(MODEL) as unknown as { nodes: GLTFNodes };
  const skin = skinMesh(nodes);
  const bones = useMemo(() => meshesOf(nodes, "skeleton"), [nodes]);
  const quad = nodes.quadriceps_r as THREE.Mesh | undefined;
  const ham = nodes.hamstrings_r as THREE.Mesh | undefined;
  const lig = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (lig.current) lig.current.emissiveIntensity = 3.2 + Math.sin(clock.elapsedTime * 2.2) * 1.2;
  });
  return (
    <group>
      {skin?.isMesh && (
        <Part mesh={skin}>
          <MeshTransmissionMaterial
            color="#fbf8f4"
            transmission={1}
            thickness={0.04}
            roughness={0.16}
            ior={1.12}
            chromaticAberration={0.02}
            anisotropicBlur={0.1}
            clearcoat={1}
            clearcoatRoughness={0.2}
            samples={6}
            resolution={768}
          />
        </Part>
      )}
      {bones.map((b) => (
        <Part key={b.name} mesh={b}>
          <meshStandardMaterial color="#efe8dc" roughness={0.45} />
        </Part>
      ))}
      {quad && (
        <Part mesh={quad}>
          <meshStandardMaterial color="#f0532b" transparent opacity={0.28} roughness={0.5} depthWrite={false} />
        </Part>
      )}
      {ham && (
        <Part mesh={ham}>
          <meshStandardMaterial color="#f6a184" transparent opacity={0.18} roughness={0.5} depthWrite={false} />
        </Part>
      )}
      <mesh position={ACL_POS} rotation={[0.55, 0, -0.35]}>
        <capsuleGeometry args={[0.0055, 0.03, 6, 12]} />
        <meshStandardMaterial ref={lig} color="#ff6a3d" emissive={ACCENT} emissiveIntensity={3} toneMapped={false} />
      </mesh>
      {callout && (
        <Html position={[ACL_POS[0] - 0.005, ACL_POS[1] + 0.005, ACL_POS[2] + 0.06]} zIndexRange={[30, 0]}>
          <div className="pointer-events-none flex -translate-y-1/2 items-center" style={{ transform: "translate(0, -50%)" }}>
            <span className="h-px w-10 bg-ink/60" />
            <span className="size-1.5 -ml-10 rounded-full bg-ink" />
            <div className="ml-8 w-48 rounded-2xl border border-hair bg-white/95 px-4 py-3 shadow-[0_10px_30px_-12px_rgba(26,24,20,0.25)] backdrop-blur">
              <div className="text-[13px] font-bold leading-snug text-ink">{callout.title}</div>
              <div className="mt-1 text-[12px] leading-snug text-ink-2">{callout.detail}</div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 4]} intensity={1.6} />
      <directionalLight position={[-3, 1, -2]} intensity={0.6} color="#ffd9c8" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 3, 2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} color="#ffe4d6" />
        <Lightformer form="rect" intensity={1} position={[4, 0.5, -1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="circle" intensity={0.8} position={[0, -2, 3]} scale={2} color="#f0532b" />
      </Environment>
    </>
  );
}

function CameraRig({ mode }: { mode: "corp" | "genunchi" }) {
  const { camera } = useThree();
  useEffect(() => {
    if (mode === "genunchi") {
      camera.position.set(-0.32, 0.6, 0.78);
      camera.lookAt(-0.035, 0.46, 0);
    } else {
      camera.position.set(0, 0.93, 3.7);
      camera.lookAt(0, 0.88, 0);
    }
    camera.updateProjectionMatrix();
  }, [camera, mode]);
  return null;
}

/** Slow drift on the knee close-up so the glass reads as glass. */
function KneeDrift() {
  const { camera } = useThree();
  useFrame(({ clock }) => {
    const a = Math.sin(clock.elapsedTime * 0.25) * 0.12;
    camera.position.set(-0.32 + a * 0.6, 0.6 + Math.sin(clock.elapsedTime * 0.2) * 0.015, 0.78 - a * 0.25);
    camera.lookAt(-0.035, 0.46, 0);
  });
  return null;
}

export function AnatomyScene({ mode = "corp", selected = null, onPick, badges, rotate = false, className, callout }: AnatomySceneProps) {
  return (
    <div className={cn("relative size-full", className)}>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: mode === "genunchi" ? 32 : 30, near: 0.01, far: 20, position: [0, 0.93, 3.7] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.setClearColor(0x000000, 0);
        }}
      >
        <CameraRig mode={mode} />
        {mode === "genunchi" && <color attach="background" args={["#ece6de"]} />}
        <Lights />
        <Suspense fallback={null}>
          {mode === "genunchi" ? <Knee callout={callout} /> : <Body selected={selected} onPick={onPick} badges={badges} />}
        </Suspense>
        {mode === "genunchi" && <KneeDrift />}
        {rotate && mode === "corp" && <OrbitControls target={[0, 0.88, 0]} enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 2.6} maxPolarAngle={Math.PI / 1.7} />}
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={mode === "genunchi" ? 1.1 : 0.6} luminanceThreshold={1} luminanceSmoothing={0.2} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL);
