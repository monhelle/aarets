"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { initials, resultLine, type Award } from "@/data/awards";

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.1);
    float band = sin(vUv.y * 48.0 + vUv.x * 16.0 + uTime * 1.5 + fres * 6.0);
    float spark = smoothstep(0.86, 1.0, sin(vUv.x * 80.0 + uTime * 2.6) * sin(vUv.y * 64.0 - uTime));
    vec3 holo = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + vUv.x + vUv.y * 0.6 + uTime * 0.1 + fres));
    vec3 color = mix(uAccent * 0.45, holo, 0.62);
    color *= 0.16 + 0.34 * (0.5 + 0.5 * band);
    float center = smoothstep(0.72, 0.12, length(vUv - vec2(0.5)));
    color = mix(color, color * 0.28 + vec3(0.015), center * 0.82);
    color += spark * 0.28;
    color += fres * mix(uAccent, vec3(1.0), 0.35) * 0.7;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function CardScene({
  award,
  revealed,
  showName,
  totalVotes,
}: {
  award: Award;
  revealed: boolean;
  showName: boolean;
  totalVotes: number;
}) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);

  useEffect(() => {
    material.current?.uniforms.uAccent.value.set(award.accent);
  }, [award.accent]);

  useFrame((state, delta) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (!group.current) return;
    const edge = revealed ? 0.18 : Math.PI / 2;
    const pointerX = revealed ? state.pointer.x : 0;
    const pointerY = revealed ? state.pointer.y : 0;
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      edge + pointerX * 0.48,
      5,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -pointerY * 0.32 + 0.04,
      5,
      delta,
    );
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.85, 0]}>
        <ringGeometry args={[0.85, 1.05, 64]} />
        <meshBasicMaterial color={award.accent} transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <group ref={group} position={[0, 0.35, 0]} rotation={[0.04, Math.PI / 2, 0]}>
        <RoundedBox args={[1.7, 2.4, 0.32]} radius={0.08} smoothness={4}>
          <shaderMaterial
            ref={material}
            uniforms={{
              uTime: { value: 0 },
              uAccent: { value: new THREE.Color(award.accent) },
            }}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </RoundedBox>
        {showName ? (
          <Html center transform distanceFactor={3.1} position={[0, 0.05, 0.24]} zIndexRange={[20, 0]}>
            <div className="card-face">
              <p>{award.winners.map((person) => initials(person.name)).join(" · ")}</p>
              <span>{award.title}</span>
              <em>{resultLine(award, totalVotes)}</em>
            </div>
          </Html>
        ) : null}
      </group>
    </group>
  );
}
