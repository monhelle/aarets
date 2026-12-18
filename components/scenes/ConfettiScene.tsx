"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createRng } from "@/lib/rng";

const COUNT = 460;
const POWDER = 640;
const HINT = 42;

type Bit = {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  spin: THREE.Vector3;
  scale: THREE.Vector3;
};

function partyColor(accent: string, index: number) {
  const palette = [accent, "#ffd166", "#ff4d6d", "#7cf0ff", "#ffffff", "#c9a6ff", "#7dffb3", "#ff8a3d"];
  return new THREE.Color(palette[index % palette.length]);
}

function driftingBit(): Bit {
  const angle = Math.random() * Math.PI * 2;
  const radius = 4.2 + Math.random() * 2.2;
  return {
    position: new THREE.Vector3(Math.cos(angle) * radius, (Math.random() - 0.5) * 3.2, -1.5 - Math.random() * 2),
    velocity: new THREE.Vector3((Math.random() - 0.5) * 0.15, 0.12 + Math.random() * 0.2, 0),
    rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
    spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5),
    scale: new THREE.Vector3(0.08 + Math.random() * 0.1, 0.12 + Math.random() * 0.16, 0.016),
  };
}

function burstBit(index: number): Bit {
  const angle = Math.random() * Math.PI * 2;
  const speed = 2.2 + Math.random() * 6.5;
  const ribbon = index % 11 === 0;
  return {
    position: new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.2) * 0.3, (Math.random() - 0.5) * 0.3),
    velocity: new THREE.Vector3(Math.cos(angle) * speed, 2.2 + Math.random() * 5.5, Math.sin(angle) * speed * 0.65),
    rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
    spin: new THREE.Vector3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5),
    scale: ribbon
      ? new THREE.Vector3(0.045, 0.62 + Math.random() * 0.35, 0.012)
      : new THREE.Vector3(0.09 + Math.random() * 0.12, 0.12 + Math.random() * 0.16, 0.02),
  };
}

function Powder({ accent, revealed }: { accent: string; revealed: boolean }) {
  const points = useRef<THREE.Points>(null);
  const velocities = useRef(new Float32Array(POWDER * 3));
  const live = useRef<Float32Array | null>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(POWDER * 3);
    for (let index = 0; index < POWDER; index += 1) {
      values[index * 3 + 1] = -8;
    }
    return values;
  }, []);
  const colors = useMemo(() => {
    const values = new Float32Array(POWDER * 3);
    for (let index = 0; index < POWDER; index += 1) {
      const color = partyColor(accent, index);
      values[index * 3] = color.r;
      values[index * 3 + 1] = color.g;
      values[index * 3 + 2] = color.b;
    }
    return values;
  }, [accent]);
  const wasRevealed = useRef(false);

  useFrame((_, delta) => {
    const attribute = points.current?.geometry.getAttribute("position") as
      | THREE.BufferAttribute
      | undefined;
    if (!attribute) return;
    if (!live.current) live.current = new Float32Array(attribute.array);
    const current = live.current;
    if (revealed && !wasRevealed.current) {
      const velocity = velocities.current;
      for (let index = 0; index < POWDER; index += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.4 + Math.random() * 6;
        velocity[index * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        velocity[index * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
        velocity[index * 3 + 2] = Math.cos(phi) * speed;
        current[index * 3] = (Math.random() - 0.5) * 0.2;
        current[index * 3 + 1] = (Math.random() - 0.5) * 0.2;
        current[index * 3 + 2] = (Math.random() - 0.5) * 0.2;
      }
    }
    wasRevealed.current = revealed;
    if (!revealed) return;
    const velocity = velocities.current;
    for (let index = 0; index < POWDER; index += 1) {
      velocity[index * 3 + 1] -= delta * 0.55;
      current[index * 3] += velocity[index * 3] * delta;
      current[index * 3 + 1] += velocity[index * 3 + 1] * delta;
      current[index * 3 + 2] += velocity[index * 3 + 2] * delta;
      attribute.setXYZ(index, current[index * 3], current[index * 3 + 1], current[index * 3 + 2]);
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={revealed ? 0.95 : 0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}

function Fireworks({ revealed, accent }: { revealed: boolean; accent: string }) {
  const points = useRef<THREE.Points>(null);
  const count = 180;
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const origins = useMemo(() => {
    const values = [
      new THREE.Vector3(-2.2, 1.4, -1),
      new THREE.Vector3(2.4, 1.8, -0.4),
      new THREE.Vector3(0.2, 2.3, -1.4),
    ];
    return values;
  }, []);
  const dirs = useMemo(() => {
    const values = new Float32Array(count * 3);
    const random = createRng(41);
    for (let index = 0; index < count; index += 1) {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      values[index * 3] = Math.sin(phi) * Math.cos(theta);
      values[index * 3 + 1] = Math.sin(phi) * Math.sin(theta);
      values[index * 3 + 2] = Math.cos(phi);
    }
    return values;
  }, [count]);
  const elapsed = useRef(0);
  const was = useRef(false);

  useFrame((_, delta) => {
    if (revealed && !was.current) elapsed.current = 0;
    was.current = revealed;
    if (!revealed) return;
    elapsed.current += delta;
    const attribute = points.current?.geometry.getAttribute("position") as
      | THREE.BufferAttribute
      | undefined;
    if (!attribute) return;
    const bursts = [0.35, 0.95, 1.45];
    for (let index = 0; index < count; index += 1) {
      const burst = bursts[index % bursts.length];
      const age = elapsed.current - burst;
      const origin = origins[index % origins.length];
      if (age < 0) {
        attribute.setXYZ(index, origin.x, origin.y, origin.z);
        continue;
      }
      const radius = Math.min(age, 1.3) * (1.1 + (index % 5) * 0.18);
      attribute.setXYZ(
        index,
        origin.x + dirs[index * 3] * radius,
        origin.y + dirs[index * 3 + 1] * radius,
        origin.z + dirs[index * 3 + 2] * radius,
      );
    }
    attribute.needsUpdate = true;
    const material = points.current?.material as THREE.PointsMaterial;
    material.opacity = elapsed.current > 2.6 ? Math.max(0, 1 - (elapsed.current - 2.6)) : 1;
    material.color.set(accent);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={accent}
        size={0.06}
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}

export function ConfettiScene({ accent, revealed }: { accent: string; revealed: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bits = useRef<Bit[] | null>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.12, roughness: 0.42 }),
    [],
  );
  const wasRevealed = useRef(false);

  useEffect(() => {
    if (!mesh.current) return;
    for (let index = 0; index < COUNT; index += 1) {
      mesh.current.setColorAt(index, partyColor(accent, index));
    }
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [accent]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    if (!bits.current) bits.current = Array.from({ length: COUNT }, () => driftingBit());
    const pieces = bits.current;
    if (revealed && !wasRevealed.current) {
      for (let index = 0; index < COUNT; index += 1) {
        const next = burstBit(index);
        pieces[index].position.copy(next.position);
        pieces[index].velocity.copy(next.velocity);
        pieces[index].spin.copy(next.spin);
        pieces[index].scale.copy(next.scale);
      }
    }
    if (!revealed && wasRevealed.current) {
      for (let index = 0; index < COUNT; index += 1) {
        const next = driftingBit();
        pieces[index].position.copy(next.position);
        pieces[index].velocity.copy(next.velocity);
        pieces[index].spin.copy(next.spin);
        pieces[index].scale.copy(next.scale);
      }
    }
    wasRevealed.current = revealed;

    for (let index = 0; index < COUNT; index += 1) {
      const bit = pieces[index];
      if (!revealed && index >= HINT) {
        dummy.position.set(0, -20, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(index, dummy.matrix);
        continue;
      }
      if (revealed) bit.velocity.y -= delta * 2.4;
      bit.position.addScaledVector(bit.velocity, delta);
      if (revealed && bit.position.y < -3.4) {
        bit.position.set((Math.random() - 0.5) * 6, 3.6 + Math.random() * 1.5, (Math.random() - 0.5) * 3);
        bit.velocity.set((Math.random() - 0.5) * 1.2, -1.4 - Math.random(), (Math.random() - 0.5) * 0.6);
      }
      if (!revealed && bit.position.y > 4) bit.position.y = -3;
      bit.rotation.x += bit.spin.x * delta;
      bit.rotation.y += bit.spin.y * delta;
      bit.rotation.z += bit.spin.z * delta;
      dummy.position.copy(bit.position);
      dummy.rotation.copy(bit.rotation);
      dummy.scale.copy(bit.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(index, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <Powder accent={accent} revealed={revealed} />
      <Fireworks accent={accent} revealed={revealed} />
      <instancedMesh ref={mesh} args={[geometry, material, COUNT]} />
    </group>
  );
}
