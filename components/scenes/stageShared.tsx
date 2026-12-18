"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { createRng } from "@/lib/rng";

const lookAt = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();

export function StageLights({ accent }: { accent: string }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <spotLight
        position={[4.2, 7.5, 5]}
        angle={0.6}
        penumbra={0.8}
        intensity={50}
        color="#fff6e8"
      />
      <spotLight
        position={[-5, 4.2, 3]}
        angle={0.7}
        penumbra={1}
        intensity={24}
        color={accent}
      />
      <pointLight position={[0, 1.4, 3.2]} intensity={10} color={accent} distance={14} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.4} color="#fff8ee" position={[0, 4.2, -2]} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={3.2} color={accent} position={[-4, 1.2, 3]} scale={[3, 4, 1]} />
        <Lightformer form="circle" intensity={1.8} color="#ffffff" position={[3.4, 2.2, 4]} scale={[2.4, 2.4, 1]} />
      </Environment>
    </>
  );
}

export function Stars() {
  const positions = useMemo(() => {
    const values = new Float32Array(200 * 3);
    const random = createRng(11);
    for (let index = 0; index < 200; index += 1) {
      values[index * 3] = (random() - 0.5) * 28;
      values[index * 3 + 1] = (random() - 0.35) * 16;
      values[index * 3 + 2] = -6 - random() * 12;
    }
    return values;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#fff4d4"
        size={0.028}
        transparent
        opacity={0.55}
        depthWrite={false}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}

export function Dust({
  accent,
  gather,
  count = 260,
}: {
  accent: string;
  gather: boolean;
  count?: number;
}) {
  const points = useRef<THREE.Points>(null);
  const progress = useRef(0);
  const origins = useMemo(() => {
    const values = new Float32Array(count * 3);
    const random = createRng(100 + count);
    for (let index = 0; index < count; index += 1) {
      const radius = 1.8 + random() * 5.2;
      const theta = random() * Math.PI * 2;
      values[index * 3] = Math.cos(theta) * radius;
      values[index * 3 + 1] = (random() - 0.45) * 4.4;
      values[index * 3 + 2] = Math.sin(theta) * radius * 0.72;
    }
    return values;
  }, [count]);

  const colors = useMemo(() => {
    const values = new Float32Array(count * 3);
    const accentColor = new THREE.Color(accent);
    const gold = new THREE.Color("#f3d48a");
    for (let index = 0; index < count; index += 1) {
      const color = index % 3 === 0 ? accentColor : gold;
      values[index * 3] = color.r;
      values[index * 3 + 1] = color.g;
      values[index * 3 + 2] = color.b;
    }
    return values;
  }, [accent, count]);

  const initial = useMemo(() => origins.slice(), [origins]);

  useFrame(({ clock }, delta) => {
    progress.current = THREE.MathUtils.damp(
      progress.current,
      gather ? 1 : 0,
      gather ? 1.7 : 1.2,
      delta,
    );
    const attribute = points.current?.geometry.getAttribute("position") as
      | THREE.BufferAttribute
      | undefined;
    if (!attribute) return;
    const time = clock.elapsedTime;
    const amount = progress.current;
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + time * 0.22;
      const ring = 0.85 + (index % 5) * 0.14;
      const drift = Math.sin(time * 0.65 + index) * 0.2 * (1 - amount);
      attribute.setXYZ(
        index,
        THREE.MathUtils.lerp(origins[index * 3], Math.cos(angle) * ring, amount) + drift,
        THREE.MathUtils.lerp(
          origins[index * 3 + 1],
          0.35 + ((index * 13) % 18) / 18 * 1.9,
          amount,
        ) + Math.sin(time * 0.8 + index * 0.2) * 0.06,
        THREE.MathUtils.lerp(origins[index * 3 + 2], Math.sin(angle) * ring, amount),
      );
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[initial, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.048}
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

export function RevealFlash({ revealed, accent }: { revealed: boolean; accent: string }) {
  const light = useRef<THREE.PointLight>(null);
  const elapsed = useRef(0);
  const wasRevealed = useRef(false);

  useFrame((_, delta) => {
    if (!light.current) return;
    if (revealed && !wasRevealed.current) elapsed.current = 0;
    wasRevealed.current = revealed;
    elapsed.current = revealed ? elapsed.current + delta : 0;
    light.current.intensity = revealed ? Math.exp(-elapsed.current * 2.1) * 46 : 0;
  });

  return <pointLight ref={light} position={[0, 1.1, 2.4]} color={accent} intensity={0} />;
}

export function CameraRig({
  scene,
  revealed,
}: {
  scene: "ambient" | "trophy" | "podium" | "portal" | "card" | "confetti";
  revealed: boolean;
}) {
  const elapsed = useRef(0);
  const signature = useRef("");

  useFrame((state, delta) => {
    const nextSignature = `${scene}:${revealed}`;
    if (signature.current !== nextSignature) {
      signature.current = nextSignature;
      elapsed.current = 0;
    }
    elapsed.current += delta;
    const time = elapsed.current;
    const camera = state.camera;

    if (scene === "portal" && revealed) {
      const progress = Math.min(time / 1.8, 1);
      const eased = progress * progress * (3 - 2 * progress);
      const z = THREE.MathUtils.lerp(8.2, -3.6, eased);
      camera.position.set(Math.sin(eased * Math.PI) * 0.28, 0.12, z);
      const lookingBack = eased > 0.72;
      lookAt.set(0, 0, lookingBack ? 0 : z - 4);
      camera.lookAt(lookAt);
      return;
    }

    if (scene === "trophy" && revealed) {
      const angle = time * 0.32;
      cameraTarget.set(Math.sin(angle) * 4.5, 1.45, Math.cos(angle) * 4.5);
      camera.position.lerp(cameraTarget, 1 - Math.exp(-delta * 4.5));
      lookAt.set(0, 0.85, 0);
      camera.lookAt(lookAt);
      return;
    }

    if (scene === "trophy") cameraTarget.set(0.3, 1.2, 6.6);
    else if (scene === "podium" && revealed) {
      const lift = Math.min(time / 1.8, 1);
      cameraTarget.set(0.15, 0.55 + lift * 0.35, 8.8 - lift * 0.3);
    } else if (scene === "podium") cameraTarget.set(0, 0.7, 8.8);
    else if (scene === "card") cameraTarget.set(0, 0.05, revealed ? 4.35 : 5.5);
    else if (scene === "confetti" && revealed) cameraTarget.set(Math.sin(time * 0.18) * 0.35, 0.35, 6.1);
    else if (scene === "confetti") cameraTarget.set(0, 0.2, 8);
    else if (scene === "portal") cameraTarget.set(0, 0.25, 8.2);
    else cameraTarget.set(0, 0.35, 9.2);

    camera.position.lerp(cameraTarget, 1 - Math.exp(-delta * 2.6));
    const lookY = scene === "podium" ? -0.55 : scene === "trophy" ? 0.8 : scene === "card" ? 0.35 : 0;
    lookAt.set(0, lookY, 0);
    camera.lookAt(lookAt);
  });

  return null;
}

export function useRevealClock(revealed: boolean) {
  const elapsed = useRef(0);
  const wasRevealed = useRef(false);

  useFrame((_, delta) => {
    if (revealed && !wasRevealed.current) elapsed.current = 0;
    wasRevealed.current = revealed;
    elapsed.current = revealed ? elapsed.current + delta : 0;
  });

  return elapsed;
}
