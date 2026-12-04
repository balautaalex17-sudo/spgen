"use client";

import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

const MODEL = "/models/anatomy-male.glb";

export type FigureMarker = {
  key: string;
  /** Model space: x is the person's left, y up (metres from the floor), z forward. */
  anchor: [number, number, number];
  count: number;
  label: string;
  icon: React.ReactNode;
  expanded?: boolean;
};

export type MuscleFigureSceneProps = {
  markers: FigureMarker[];
  /** 0 = whole body; each step moves the camera closer. */
  zoom?: number;
  /** Let the person turn the body by dragging. */
  rotate?: boolean;
  onPick?: (key: string) => void;
  /** Screen position (CSS px inside the canvas) of the expanded marker, for a connector drawn outside. */
  onExpandedMove?: (x: number, y: number) => void;
  className?: string;
};

type GLTFNodes = Record<string, THREE.Object3D>;

function meshesOf(nodes: GLTFNodes, group: string): THREE.Mesh[] {
  const g = nodes[group];
  if (!g) return [];
  return g.children.filter((c): c is THREE.Mesh => (c as THREE.Mesh).isMesh);
}

// Opaque anatomy-atlas colours: a few close reds so neighbouring muscles read apart, ivory bone.
const MUSCLE_REDS = ["#c4584a", "#cf6456", "#b94f43", "#d36d5d", "#c75e4f"].map(
  (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0 }),
);
const BONE = new THREE.MeshStandardMaterial({ color: "#efe6d4", roughness: 0.55 });
const TENDON = new THREE.MeshStandardMaterial({ color: "#f3ece2", roughness: 0.4 });

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function Mesh({ mesh, material }: { mesh: THREE.Mesh; material: THREE.Material }) {
  return <mesh geometry={mesh.geometry} position={mesh.position} quaternion={mesh.quaternion} scale={mesh.scale} material={material} />;
}

function Body() {
  const { nodes } = useGLTF(MODEL) as unknown as { nodes: GLTFNodes };
  const bones = useMemo(() => meshesOf(nodes, "skeleton"), [nodes]);
  const muscles = useMemo(() => meshesOf(nodes, "muscles"), [nodes]);
  return (
    <group>
      {bones.map((b) => (
        <Mesh key={b.name} mesh={b} material={BONE} />
      ))}
      {muscles.map((m) => (
        <Mesh key={m.name} mesh={m} material={/tendon|aponeur|retinac|fascia/i.test(m.name) ? TENDON : MUSCLE_REDS[hash(m.name) % MUSCLE_REDS.length]} />
      ))}
    </group>
  );
}

/**
 * Moves the DOM markers (rendered beside the canvas) to where their anchors project, every frame.
 * Plain DOM instead of drei's Html: no extra React roots to unmount while React is rendering.
 */
function Projector({
  markers,
  els,
  onExpandedMove,
}: Pick<MuscleFigureSceneProps, "markers" | "onExpandedMove"> & { els: React.RefObject<Map<string, HTMLElement>> }) {
  const { camera, size } = useThree();
  const last = useRef<[number, number]>([-1, -1]);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const m of markers) {
      const el = els.current.get(m.key);
      v.set(...m.anchor).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      if (el) {
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        el.style.visibility = v.z < 1 ? "visible" : "hidden";
      }
      if (m.expanded && onExpandedMove && (Math.abs(x - last.current[0]) > 0.5 || Math.abs(y - last.current[1]) > 0.5)) {
        last.current = [x, y];
        onExpandedMove(x, y);
      }
    }
  });
  return null;
}

function MarkerButtons({ markers, onPick, els }: Pick<MuscleFigureSceneProps, "markers" | "onPick"> & { els: React.RefObject<Map<string, HTMLElement>> }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {markers.map((m) => (
        <button
          key={m.key}
          ref={(el) => {
            if (el) els.current.set(m.key, el);
            else els.current.delete(m.key);
          }}
          type="button"
          onClick={() => onPick?.(m.key)}
          aria-label={`${m.label}: ${m.count}`}
          title={m.label}
          // Hidden until the first frame places it.
          style={{ visibility: "hidden" }}
          className={cn(
            "pointer-events-auto absolute top-0 left-0 grid place-items-center rounded-full text-white",
            m.expanded
              ? "z-[31] size-[66px] bg-[#272d2d] shadow-[0_0_0_6px_rgba(236,236,232,0.85)]"
              : "z-30 size-[48px] bg-[#8f9391]/70 backdrop-blur-[2px] shadow-[0_0_0_5px_rgba(236,236,232,0.35)]",
          )}
        >
          <span className={cn("grid place-items-center", m.expanded ? "[&_svg]:size-6" : "[&_svg]:size-[18px]")}>{m.icon}</span>
          <span className="absolute -top-1.5 -left-1.5 grid size-[24px] place-items-center rounded-full bg-[#f3ff47] text-[11px] font-bold text-[#1d2222] tnum">
            {m.count}
          </span>
        </button>
      ))}
    </div>
  );
}

// Framing: the whole body from head to feet fills the canvas height, as in an anatomy atlas.
const LOOK_Y = 0.785;
const BASE_DIST = 3.71;

function CameraRig({ zoom }: { zoom: number }) {
  const { camera } = useThree();
  useEffect(() => {
    const d = BASE_DIST * Math.pow(0.78, zoom);
    const y = LOOK_Y + zoom * 0.12;
    camera.position.set(0, y, d);
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
  }, [camera, zoom]);
  return null;
}

export function MuscleFigureScene({ markers, zoom = 0, rotate = false, onPick, onExpandedMove, className }: MuscleFigureSceneProps) {
  const els = useRef(new Map<string, HTMLElement>());
  return (
    <div className={cn("relative size-full", className)}>
      <Canvas
        dpr={[1, 2]}
        // The screen may sit in a scaled stage: measure layout size, not the transformed box.
        resize={{ offsetSize: true }}
        camera={{ fov: 30, near: 0.01, far: 20, position: [0, LOOK_Y, BASE_DIST] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.setClearColor(0x000000, 0);
        }}
      >
        <CameraRig zoom={zoom} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[1.5, 3, 4]} intensity={1.7} />
        <directionalLight position={[-3, 1.5, 1]} intensity={0.55} color="#fff1ea" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={1.8} position={[0, 3, 3]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={0.9} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
          <Lightformer form="rect" intensity={0.9} position={[4, 1, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <Body />
          <Projector markers={markers} els={els} onExpandedMove={onExpandedMove} />
        </Suspense>
        {rotate && <OrbitControls target={[0, LOOK_Y, 0]} autoRotate autoRotateSpeed={1.2} enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 2.4} maxPolarAngle={Math.PI / 1.8} />}
      </Canvas>
      <MarkerButtons markers={markers} onPick={onPick} els={els} />
    </div>
  );
}

useGLTF.preload(MODEL);
