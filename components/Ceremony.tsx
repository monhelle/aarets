"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { nameDelay } from "@/data/awards";
import { createShowAudio } from "@/lib/audio";
import { stepBack, stepForward, type Beat } from "@/lib/beat";
import { downloadCard } from "@/lib/downloadCard";
import { useShowDraft, useShowReady } from "@/lib/showStore";
import { Overlay } from "@/components/Overlay";

const Stage = dynamic(() => import("@/components/Stage").then((mod) => mod.Stage), {
  ssr: false,
});

export function Ceremony() {
  const ready = useShowReady();
  const draft = useShowDraft();
  const [beat, setBeat] = useState<Beat>({ kind: "intro" });
  const [generation, setGeneration] = useState(0);
  const [shownGeneration, setShownGeneration] = useState(-1);
  const [muted, setMuted] = useState(false);
  const [openerOn, setOpenerOn] = useState(false);
  const [audio] = useState(createShowAudio);
  const beatRef = useRef(beat);
  const generationRef = useRef(0);
  const showName = beat.kind === "reveal" && shownGeneration === generation;

  useEffect(() => {
    void audio.tryIntro().then((playing) => {
      if (playing) setOpenerOn(true);
    });
  }, [audio]);

  const awards = draft.awards;

  const go = useCallback(
    (next: Beat) => {
      beatRef.current = next;
      generationRef.current += 1;
      setBeat(next);
      setGeneration(generationRef.current);
      if (next.kind === "reveal" && awards[next.index]) audio.reveal(awards[next.index].scene);
      else if (next.kind === "finale") audio.finale();
      else if (next.kind === "intro") {
        void audio.intro().then((playing) => setOpenerOn(playing));
      } else {
        setOpenerOn(false);
        audio.question();
      }
    },
    [audio, awards],
  );

  useEffect(() => {
    if (beat.kind !== "reveal" || !awards[beat.index]) return;
    const delay = nameDelay(awards[beat.index].scene);
    const timeout = window.setTimeout(() => setShownGeneration(generation), delay);
    return () => window.clearTimeout(timeout);
  }, [awards, beat, generation]);

  const forward = useCallback(() => {
    go(stepForward(beatRef.current, awards.length));
  }, [awards.length, go]);

  const back = useCallback(() => {
    const next = stepBack(beatRef.current, awards.length);
    if (next === beatRef.current) return;
    go(next);
  }, [awards.length, go]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("button")) return;

      if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        audio.unlock();
        if (beatRef.current.kind === "intro" && !audio.isOpenerOn()) {
          void audio.intro().then((playing) => setOpenerOn(playing));
          return;
        }
        forward();
      } else if (event.code === "ArrowLeft" || event.code === "Backspace") {
        event.preventDefault();
        audio.unlock();
        back();
      } else if (event.code === "KeyF") {
        if (!document.fullscreenElement) void document.documentElement.requestFullscreen();
        else void document.exitFullscreen();
      } else if (event.code === "KeyM") {
        setMuted(audio.toggleMute());
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [audio, back, forward]);

  const award = beat.kind === "question" || beat.kind === "reveal" ? awards[beat.index] : null;

  if (!ready) return <main className="show" />;

  return (
    <main className="show">
      <Stage beat={beat} showName={showName} awards={awards} totalVotes={draft.totalVotes} />
      <div className="vignette" />
      <Overlay
        beat={beat}
        showName={showName}
        muted={muted}
        openerOn={openerOn}
        awards={awards}
        totalVotes={draft.totalVotes}
        showTitle={draft.showTitle}
        endingTitle={draft.endingTitle}
        onDownload={() => {
          if (award?.scene === "card") downloadCard(award, draft.totalVotes);
        }}
      />
    </main>
  );
}
