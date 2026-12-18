"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createRng } from "@/lib/rng";

function Rings({ accent, revealed }: { accent: string; revealed: boolean }) {
  const group = useRef<THREE.Group>(null);
  const radii = [1.05, 1.5, 2.0, 2.55, 3.15];

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.z += delta * (revealed ? 0.55 : 0.12);
  });

  return (
    <group ref={group}>
      {radii.map((radius, index) => (
        <mesh key={radius} rotation={[0, 0, index * 0.18]}>
          <torusGeometry args={[radius, 0.012 + index * 0.004, 12, 140]} />
          <meshBasicMaterial
            color={index % 2 === 0 ? "#f6e2b2" : accent}
            toneMapped={false}
            transparent
            opacity={revealed ? 1 : 0.45}
          />
        </mesh>
      ))}
    </group>
  );
}

function PortalDust({ accent, revealed }: { accent: string; revealed: boolean }) {
  const points = useRef<THREE.Points>(null);
  const count = 420;
  const origins = useMemo(() => {
    const values = new Float32Array(count * 3);
    const random = createRng(23);
    for (let index = 0; index < count; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 0.4 + random() * 3.1;
      values[index * 3] = Math.cos(angle) * radius;
      values[index * 3 + 1] = Math.sin(angle) * radius;
      values[index * 3 + 2] = (random() - 0.5) * 1.4;
    }
    return values;
  }, []);
  const colors = useMemo(() => {
    const values = new Float32Array(count * 3);
    const accentColor = new THREE.Color(accent);
    const warm = new THREE.Color("#f6e2b2");
    for (let index = 0; index < count; index += 1) {
      const color = index % 2 === 0 ? accentColor : warm;
      values[index * 3] = color.r;
      values[index * 3 + 1] = color.g;
      values[index * 3 + 2] = color.b;
    }
    return values;
  }, [accent]);
  const rush = useRef(0);

  useFrame(({ clock }, delta) => {
    rush.current = THREE.MathUtils.damp(rush.current, revealed ? 1 : 0, 1.4, delta);
    const attribute = points.current?.geometry.getAttribute("position") as
      | THREE.BufferAttribute
      | undefined;
    if (!attribute) return;
    const time = clock.elapsedTime;
    for (let index = 0; index < count; index += 1) {
      const spin = time * (0.15 + rush.current * 0.8) + index;
      const x = origins[index * 3];
      const y = origins[index * 3 + 1];
      const pulled = 1 - rush.current * 0.45;
      attribute.setXYZ(
        index,
        x * pulled * Math.cos(spin * 0.02) - y * Math.sin(spin * 0.01) * rush.current,
        y * pulled,
        origins[index * 3 + 2] - rush.current * ((index % 9) * 0.35),
      );
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[origins.slice(), 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        vertexColors
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}

export function PortalScene({ accent, revealed }: { accent: string; revealed: boolean }) {
  const core = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!core.current) return;
    const pulse = 0.25 + Math.sin(clock.elapsedTime * 2.2) * 0.08;
    core.current.opacity = revealed ? 0.28 : pulse;
  });

  return (
    <group>
      <PortalDust accent={accent} revealed={revealed} />
      <mesh>
        <circleGeometry args={[0.92, 64]} />
        <meshBasicMaterial
          ref={core}
          color={accent}
          transparent
          opacity={0.3}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Rings accent={accent} revealed={revealed} />
    </group>
  );
}
