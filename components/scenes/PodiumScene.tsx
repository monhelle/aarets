"use client";

import { useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { Person } from "@/data/awards";
import { useRevealClock } from "@/components/scenes/stageShared";

const FLOOR = -1.25;

function heightFor(votes: number, top: number) {
  return 0.72 + (votes / top) * 1.05;
}

function Block({
  person,
  x,
  height,
  color,
  delay,
  revealed,
  elapsed,
  showWinner,
  isWinner,
}: {
  person: Person;
  x: number;
  height: number;
  color: string;
  delay: number;
  revealed: boolean;
  elapsed: RefObject<number>;
  showWinner: boolean;
  isWinner: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const [ready, setReady] = useState(false);

  useFrame(() => {
    const raw = revealed ? (elapsed.current - delay) / 0.62 : 0;
    const progress = THREE.MathUtils.clamp(raw, 0, 1);
    const eased = 1 - (1 - progress) ** 3;
    const yScale = 0.02 + eased * 0.98;
    if (group.current) {
      group.current.scale.y = yScale;
      group.current.position.y = FLOOR + (height * yScale) / 2;
    }
    const nextReady = progress > 0.86 && (!isWinner || showWinner);
    if (nextReady !== ready) setReady(nextReady);
  });

  return (
    <group ref={group} position={[x, FLOOR, 0]}>
      <mesh>
        <boxGeometry args={[1.45, height, 1.45]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.92}
          roughness={0.24}
          clearcoat={0.5}
          emissive={color}
          emissiveIntensity={0.12}
        />
      </mesh>
      {ready ? (
        <Html position={[0, -height * 0.12, 0.78]} center zIndexRange={[20, 0]}>
          <div className="step-label">
            <strong>{person.name}</strong>
            <span>{person.votes} stemmer</span>
          </div>
        </Html>
      ) : null}
    </group>
  );
}

export function PodiumScene({
  first,
  second,
  third,
  accent,
  revealed,
  showName,
}: {
  first: Person;
  second: Person;
  third: Person;
  accent: string;
  revealed: boolean;
  showName: boolean;
}) {
  const elapsed = useRevealClock(revealed);
  const top = Math.max(first.votes, second.votes, third.votes);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR - 0.01, 0]}>
        <circleGeometry args={[4.2, 64]} />
        <meshStandardMaterial color="#110e15" metalness={0.65} roughness={0.48} />
      </mesh>
      <spotLight position={[0, 6, 2]} angle={0.5} penumbra={0.6} intensity={20} color={accent} />
      <Block
        person={third}
        x={1.55}
        height={heightFor(third.votes, top)}
        color="#b86a3d"
        delay={0}
        revealed={revealed}
        elapsed={elapsed}
        showWinner={showName}
        isWinner={false}
      />
      <Block
        person={second}
        x={-1.55}
        height={heightFor(second.votes, top)}
        color="#d5dbe3"
        delay={0.38}
        revealed={revealed}
        elapsed={elapsed}
        showWinner={showName}
        isWinner={false}
      />
      <Block
        person={first}
        x={0}
        height={heightFor(first.votes, top)}
        color="#e7b84a"
        delay={0.78}
        revealed={revealed}
        elapsed={elapsed}
        showWinner={showName}
        isWinner
      />
    </group>
  );
}
