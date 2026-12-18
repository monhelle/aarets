"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import type { Award } from "@/data/awards";
import type { Beat } from "@/lib/beat";
import { AmbientScene } from "@/components/scenes/AmbientScene";
import { CardScene } from "@/components/scenes/CardScene";
import { ConfettiScene } from "@/components/scenes/ConfettiScene";
import { PodiumScene } from "@/components/scenes/PodiumScene";
import { PortalScene } from "@/components/scenes/PortalScene";
import { CameraRig, RevealFlash, StageLights, Stars } from "@/components/scenes/stageShared";
import { TrophyScene } from "@/components/scenes/TrophyScene";

export function Stage({
  beat,
  showName,
  awards,
  totalVotes,
}: {
  beat: Beat;
  showName: boolean;
  awards: Award[];
  totalVotes: number;
}) {
  const award = beat.kind === "question" || beat.kind === "reveal" ? awards[beat.index] : null;
  const revealed = beat.kind === "reveal";
  const scene = award?.scene ?? "ambient";
  const accent = award?.accent ?? "#e8c36a";
  const quiet = beat.kind === "finale";

  return (
    <Canvas
      className="stage"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.4, 8.4], fov: 38, near: 0.1, far: 40 }}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#07060a"]} />
      <fog attach="fog" args={["#07060a", 9, 22]} />
      <Suspense fallback={null}>
        <StageLights accent={accent} />
        <Stars />
        <RevealFlash revealed={revealed} accent={accent} />
        <CameraRig scene={scene} revealed={revealed} />
        {scene === "ambient" ? <AmbientScene accent={accent} quiet={quiet} /> : null}
        {scene === "trophy" ? <TrophyScene key={award?.id} revealed={revealed} accent={accent} /> : null}
        {scene === "podium" && award?.podium ? (
          <PodiumScene
            key={award.id}
            first={award.winners[0]}
            second={award.podium.second}
            third={award.podium.third}
            accent={accent}
            revealed={revealed}
            showName={showName}
          />
        ) : null}
        {scene === "portal" ? <PortalScene key={award?.id} accent={accent} revealed={revealed} /> : null}
        {scene === "card" && award ? (
          <CardScene
            key={award.id}
            award={award}
            revealed={revealed}
            showName={showName}
            totalVotes={totalVotes}
          />
        ) : null}
        {scene === "confetti" ? <ConfettiScene key={award?.id} accent={accent} revealed={revealed} /> : null}
        <EffectComposer multisampling={4}>
          <Bloom
            intensity={quiet ? 0.35 : 0.85}
            luminanceThreshold={0.28}
            luminanceSmoothing={0.28}
            mipmapBlur
          />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
