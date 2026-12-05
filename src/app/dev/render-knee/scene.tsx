"use client";

import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

const BONE = new THREE.MeshStandardMaterial({ color: "#eee3cf", roughness: 0.5 });

/** One close-up per body zone: camera position and the point it looks at (model space, metres). */
export const BONE_VIEWS = {
  genunchi: { position: [-0.2, 0.5, 0.52], target: [-0.075, 0.44, 0] },
  umar: { position: [-0.42, 1.42, 0.62], target: [-0.17, 1.38, 0] },
  // The lumbar spine from behind (the arms hide it from the side), lit from the camera's side.
  spate: { position: [0.22, 1.08, -0.72], target: [0, 1.0, -0.06], backLight: true },
  // The left ankle from the same front-side angle as the knee (Pacienți cards, 2026-12-05).
  glezna: { position: [-0.215, 0.13, 0.54], target: [-0.09, 0.07, 0.02] },
} as const;
export type BoneView = keyof typeof BONE_VIEWS;

function Bones({ view }: { view: BoneView }) {
  const { nodes } = useGLTF("/models/anatomy-male.glb") as unknown as { nodes: Record<string, THREE.Object3D> };
  const bones = useMemo(() => nodes.skeleton.children.filter((c): c is THREE.Mesh => (c as THREE.Mesh).isMesh), [nodes]);
  const { camera } = useThree();
  useEffect(() => {
    const v = BONE_VIEWS[view];
    camera.position.set(v.position[0], v.position[1], v.position[2]);
    camera.lookAt(v.target[0], v.target[1], v.target[2]);
    camera.updateProjectionMatrix();
  }, [camera, view]);
  return (
    <group>
      {bones.map((b) => (
        <mesh key={b.name} geometry={b.geometry} position={b.position} quaternion={b.quaternion} scale={b.scale} material={BONE} />
      ))}
    </group>
  );
}

export function BoneRender({ view }: { view: BoneView }) {
  return (
    <div data-testid={view} style={{ width: 244, height: 430 }}>
      <Canvas camera={{ fov: 30, near: 0.01, far: 10 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[-1, 2, 2]} intensity={2} />
        <directionalLight position={[2, 0.5, -1]} intensity={0.6} color="#fff2e2" />
        {"backLight" in BONE_VIEWS[view] && <directionalLight position={[1, 2, -2]} intensity={2} />}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={1.4} position={[0, 2, 2]} scale={[4, 2, 1]} />
        </Environment>
        <Bones view={view} />
      </Canvas>
    </div>
  );
}
