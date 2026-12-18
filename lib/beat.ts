export type Beat =
  | { kind: "intro" }
  | { kind: "question"; index: number }
  | { kind: "reveal"; index: number }
  | { kind: "finale" };

export function stepForward(beat: Beat, count: number): Beat {
  if (count <= 0) return beat.kind === "finale" ? { kind: "intro" } : { kind: "finale" };
  if (beat.kind === "intro") return { kind: "question", index: 0 };
  if (beat.kind === "question") return { kind: "reveal", index: beat.index };
  if (beat.kind === "reveal") {
    return beat.index >= count - 1
      ? { kind: "finale" }
      : { kind: "question", index: beat.index + 1 };
  }
  return { kind: "intro" };
}

export function stepBack(beat: Beat, count: number): Beat {
  if (beat.kind === "intro") return beat;
  if (count <= 0) return { kind: "intro" };
  if (beat.kind === "finale") return { kind: "reveal", index: count - 1 };
  if (beat.kind === "reveal") return { kind: "question", index: beat.index };
  if (beat.index === 0) return { kind: "intro" };
  return { kind: "reveal", index: beat.index - 1 };
}
