"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import * as THREE from "three";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import { detect, loadLandmarker } from "@/lib/pose/landmarker";
import type { Frame } from "@/lib/pose/format";

// Internal check: render the anatomy model's skin as an opaque figure and run the real MediaPipe
// pose model on that image, to prove loading, detection and the 13-point mapping end to end.
const W = 480;
const H = 640;

function Figure({ onReady }: { onReady: (c: HTMLCanvasElement, info: string) => void }) {
  const { nodes } = useGLTF("/models/anatomy-male.glb") as unknown as { nodes: Record<string, THREE.Mesh> };
  const { gl, camera } = useThree();
  const skin = nodes.skin.children.find((c): c is THREE.Mesh => (c as THREE.Mesh).isMesh)!;
  useEffect(() => {
    skin.geometry.computeBoundingBox();
    const b = skin.geometry.boundingBox!;
    const info = `type=${skin.type} pos=${skin.position.toArray().map((v) => v.toFixed(2))} scale=${skin.scale.toArray().map((v) => v.toFixed(3))} box=${b.min.toArray().map((v) => v.toFixed(2))}..${b.max.toArray().map((v) => v.toFixed(2))}`;
    camera.position.set(0, 0.9, 3.4);
    camera.lookAt(0, 0.88, 0);
    const t = setTimeout(() => onReady(gl.domElement, info), 800);
    return () => clearTimeout(t);
  }, [camera, gl, onReady, skin]);
  return (
    <mesh geometry={skin.geometry} position={skin.position} quaternion={skin.quaternion} scale={skin.scale}>
      <meshStandardMaterial color="#c99a7d" roughness={0.8} />
    </mesh>
  );
}

export function PoseCheck() {
  const [frame, setFrame] = useState<Frame | null>(null);
  const [status, setStatus] = useState("se încarcă modelul 3D");
  const [info, setInfo] = useState("");
  const run = async (canvas: HTMLCanvasElement, meshInfo: string) => {
    setInfo(meshInfo);
    setStatus("se încarcă MediaPipe");
    const lm = await loadLandmarker();
    // detectForVideo accepts any image source; copy the WebGL canvas into a 2D canvas first.
    const c2 = document.createElement("canvas");
    c2.width = canvas.width;
    c2.height = canvas.height;
    c2.getContext("2d")!.drawImage(canvas, 0, 0);
    const f = detect(lm, c2 as unknown as HTMLVideoElement, performance.now());
    setFrame(f);
    setStatus(f ? "detectat" : "nicio persoană");
  };
  return (
    <div className="flex gap-6 p-6">
      <div className="relative" style={{ width: W, height: H }}>
        <Canvas gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ fov: 32 }} style={{ width: W, height: H, background: "#e9e4dc" }}>
          <color attach="background" args={["#e9e4dc"]} />
          <ambientLight intensity={0.9} />
          <directionalLight position={[1, 2, 3]} intensity={1.6} />
          <Figure onReady={run} />
        </Canvas>
        <div className="pointer-events-none absolute inset-0">{frame && <SkeletonCanvas frame={frame} aspect={W / H} tone="ink" />}</div>
      </div>
      <pre data-testid="result" data-status={status} className="text-[12px]">
        {status}
        {"\n"}
        {info}
        {"\n"}
        {frame ? JSON.stringify(frame.map((p) => [+p.x.toFixed(3), +p.y.toFixed(3), +p.v.toFixed(2)])) : ""}
      </pre>
    </div>
  );
}
