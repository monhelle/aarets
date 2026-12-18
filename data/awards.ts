import showFile from "./show.json";

export type Person = {
  name: string;
  votes: number;
};

export type SceneKind = "trophy" | "podium" | "portal" | "card" | "confetti";

export type Award = {
  id: string;
  title: string;
  question: string;
  scene: SceneKind;
  accent: string;
  winners: Person[];
  podium?: {
    second: Person;
    third: Person;
  };
};

export const SCENES: SceneKind[] = ["card", "trophy", "podium", "portal", "confetti"];

export const ACCENTS = [
  "#ff4d6d",
  "#7cf0ff",
  "#ff5ad1",
  "#ffb703",
  "#ff6b2c",
  "#7dffb3",
  "#8ab4ff",
  "#e7ff6a",
  "#e2c15a",
  "#3dffc5",
  "#ff4fd8",
  "#6aa8ff",
  "#ff7a45",
  "#f2d48a",
  "#ff5a3c",
  "#b388ff",
  "#5ce1ff",
];

const show = showFile as {
  showTitle: string;
  endingTitle: string;
  totalVotes: number;
  students: string[];
  awards: Award[];
};

export const TOTAL_VOTES = show.totalVotes;
export const SHOW_TITLE = show.showTitle;
export const ENDING_TITLE = show.endingTitle;
export const STUDENTS = show.students;
export const AWARDS = show.awards;

export function createAward(index: number): Award {
  return {
    id: `kort-${Date.now().toString(36)}`,
    title: "Nytt kort",
    question: "",
    scene: "card",
    accent: ACCENTS[index % ACCENTS.length],
    winners: [{ name: "", votes: 0 }],
  };
}

export function withScene(award: Award, scene: SceneKind): Award {
  if (scene === "podium") {
    return {
      ...award,
      scene,
      podium: award.podium ?? {
        second: { name: "", votes: 0 },
        third: { name: "", votes: 0 },
      },
    };
  }
  return { ...award, scene, podium: undefined };
}

export function initials(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function resultLine(award: Award, totalVotes = TOTAL_VOTES) {
  const votes = award.winners[0]?.votes ?? 0;
  if (award.winners.length > 1) {
    return `delt seier · ${votes} stemmer hver`;
  }
  return `${votes} av ${totalVotes} stemmer`;
}

export function nameDelay(scene: SceneKind) {
  if (scene === "confetti") return 520;
  if (scene === "portal") return 1400;
  if (scene === "podium") return 1200;
  if (scene === "card") return 980;
  return 1000;
}
