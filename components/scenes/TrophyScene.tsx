"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Dust } from "@/components/scenes/stageShared";

const CUP_POINTS = [
  new THREE.Vector2(0.02, 0),
  new THREE.Vector2(0.2, 0),
  new THREE.Vector2(0.28, 0.08),
  new THREE.Vector2(0.16, 0.16),
  new THREE.Vector2(0.24, 0.32),
  new THREE.Vector2(0.42, 0.58),
  new THREE.Vector2(0.48, 0.78),
  new THREE.Vector2(0.34, 0.88),
  new THREE.Vector2(0.1, 0.8),
];

function Gold({ color = "#f0c14d" }: { color?: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={1}
      roughness={0.2}
      clearcoat={0.75}
      clearcoatRoughness={0.16}
      emissive={color}
      emissiveIntensity={0.08}
    />
  );
}

function TrophyMesh({ accent }: { accent: string }) {
  return (
    <group>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.78, 0.86, 0.16, 48]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.46, 0.66, 0.16, 40]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.72, 24]} />
        <Gold />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <sphereGeometry args={[0.13, 28, 28]} />
        <Gold />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <latheGeometry args={[CUP_POINTS, 40]} />
        <Gold />
      </mesh>
      <mesh position={[-0.46, 1.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.26, 0.042, 12, 28, Math.PI]} />
        <Gold />
      </mesh>
      <mesh position={[0.46, 1.62, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.26, 0.042, 12, 28, Math.PI]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.15, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.85} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function TrophyScene({ revealed, accent }: { revealed: boolean; accent: string }) {
  const group = useRef<THREE.Group>(null);
  const scale = useRef(0.08);

  useFrame(({ clock }, delta) => {
    scale.current = THREE.MathUtils.damp(scale.current, revealed ? 1 : 0.16, revealed ? 2.5 : 1.4, delta);
    if (!group.current) return;
    group.current.scale.setScalar(scale.current);
    group.current.rotation.y += delta * (0.2 + scale.current * 0.25);
    group.current.position.y = -1.05 + Math.sin(clock.elapsedTime * 1.1) * 0.05;
  });

  return (
    <group>
      <Dust accent={accent} gather={revealed} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.22, 0]}>
        <circleGeometry args={[2.4, 48]} />
        <meshStandardMaterial color="#120f16" metalness={0.7} roughness={0.42} />
      </mesh>
      <group ref={group}>
        <TrophyMesh accent={accent} />
      </group>
    </group>
  );
}
