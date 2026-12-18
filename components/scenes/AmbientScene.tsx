"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Dust } from "@/components/scenes/stageShared";

export function AmbientScene({ accent, quiet }: { accent: string; quiet: boolean }) {
  const rings = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!rings.current) return;
    rings.current.rotation.z += delta * (quiet ? 0.05 : 0.12);
    rings.current.rotation.y += delta * 0.08;
  });

  return (
    <group>
      <Dust accent={accent} gather={false} count={quiet ? 120 : 220} />
      <group ref={rings}>
        {[1.4, 2.1, 2.8].map((radius, index) => (
          <mesh key={radius} rotation={[0.4, 0, index * 0.3]}>
            <torusGeometry args={[radius, 0.012, 12, 96]} />
            <meshBasicMaterial
              color={index === 1 ? accent : "#f3d48a"}
              transparent
              opacity={quiet ? 0.25 : 0.7}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
