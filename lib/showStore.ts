import { useSyncExternalStore } from "react";
import {
  AWARDS,
  ENDING_TITLE,
  SHOW_TITLE,
  STUDENTS,
  TOTAL_VOTES,
  type Award,
  type Person,
  type SceneKind,
} from "@/data/awards";

export const STORAGE_KEY = "arets-2026-demo";

export type ShowDraft = {
  showTitle: string;
  endingTitle: string;
  totalVotes: number;
  students: string[];
  awards: Award[];
};

const DEFAULT_TITLE = SHOW_TITLE;
const DEFAULT_ENDING = ENDING_TITLE;
const SCENES = new Set<SceneKind>(["trophy", "podium", "portal", "card", "confetti"]);

function cloneAward(award: Award): Award {
  return {
    ...award,
    winners: award.winners.map((person) => ({ ...person })),
    podium: award.podium
      ? {
          second: { ...award.podium.second },
          third: { ...award.podium.third },
        }
      : undefined,
  };
}

export function studentsFrom(awards: Award[]) {
  const names = new Set<string>();
  for (const award of awards) {
    for (const person of award.winners) {
      if (person.name.trim()) names.add(person.name.trim());
    }
    if (award.podium) {
      if (award.podium.second.name.trim()) names.add(award.podium.second.name.trim());
      if (award.podium.third.name.trim()) names.add(award.podium.third.name.trim());
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, "nb"));
}

export function defaultDraft(): ShowDraft {
  const awards = AWARDS.map(cloneAward);
  return {
    showTitle: DEFAULT_TITLE,
    endingTitle: DEFAULT_ENDING,
    totalVotes: TOTAL_VOTES,
    students: [...new Set([...STUDENTS, ...studentsFrom(awards)])],
    awards,
  };
}

function person(value: unknown, fallback: Person): Person {
  if (!value || typeof value !== "object") return { ...fallback };
  const record = value as Partial<Person>;
  const name = typeof record.name === "string" ? record.name : fallback.name;
  const votes =
    typeof record.votes === "number" && Number.isFinite(record.votes)
      ? Math.max(0, Math.round(record.votes))
      : fallback.votes;
  return { name, votes };
}

function people(value: unknown, fallback: Person[]) {
  if (!Array.isArray(value) || value.length === 0) return fallback.map((item) => ({ ...item }));
  return value.map((item, index) => person(item, fallback[index] ?? { name: "", votes: 0 }));
}

export function mergeDraft(value: unknown): ShowDraft {
  const base = defaultDraft();
  if (!value || typeof value !== "object") return base;
  const data = value as Partial<ShowDraft>;
  const savedAwards: unknown[] = Array.isArray(data.awards) ? data.awards : [];

  return {
    showTitle: typeof data.showTitle === "string" ? data.showTitle : base.showTitle,
    endingTitle: typeof data.endingTitle === "string" ? data.endingTitle : base.endingTitle,
    totalVotes:
      typeof data.totalVotes === "number" && data.totalVotes > 0
        ? Math.round(data.totalVotes)
        : base.totalVotes,
    students: Array.isArray(data.students)
      ? [
          ...new Set(
            data.students
              .filter((name): name is string => typeof name === "string")
              .map((name) => name.trim())
              .filter(Boolean),
          ),
        ]
      : base.students,
    awards: awardsFrom(savedAwards, base.awards),
  };
}

function awardsFrom(saved: unknown[], base: Award[]) {
  if (saved.length === 0) return base;
  const next = saved
    .map((item, index) => sanitizeAward(item, index))
    .filter((item): item is Award => item !== null);
  return next.length > 0 ? next : base;
}

function sanitizeAward(value: unknown, index: number): Award | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<Award>;
  if (typeof record.id !== "string" || record.id.trim() === "") return null;
  const scene = SCENES.has(record.scene as SceneKind) ? (record.scene as SceneKind) : "card";
  const winners = people(record.winners, [{ name: "", votes: 0 }]);
  const accent =
    typeof record.accent === "string" && /^#[0-9a-fA-F]{3,8}$/.test(record.accent)
      ? record.accent
      : baseAccent(index);
  const award: Award = {
    id: record.id,
    title: typeof record.title === "string" ? record.title : "Nytt kort",
    question: typeof record.question === "string" ? record.question : "",
    scene,
    accent,
    winners,
  };
  if (scene === "podium") {
    award.podium = {
      second: person(record.podium?.second, { name: "", votes: 0 }),
      third: person(record.podium?.third, { name: "", votes: 0 }),
    };
  }
  return award;
}

function baseAccent(index: number) {
  return AWARDS[index % AWARDS.length]?.accent ?? "#e8c36a";
}

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedDraft: ShowDraft | null = null;
const serverDraft = defaultDraft();

function readRaw(): ShowDraft {
  if (typeof window === "undefined") return serverDraft;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (cachedDraft && raw === cachedRaw) return cachedDraft;
    cachedRaw = raw;
    cachedDraft = raw ? mergeDraft(JSON.parse(raw)) : defaultDraft();
    return cachedDraft;
  } catch {
    cachedRaw = null;
    cachedDraft = defaultDraft();
    return cachedDraft;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribeShow(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function loadDraft() {
  return readRaw();
}

export function saveDraft(draft: ShowDraft) {
  const next = {
    ...draft,
    students: [...new Set(draft.students.map((name) => name.trim()).filter(Boolean))],
  };
  const raw = JSON.stringify(next);
  localStorage.setItem(STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedDraft = next;
  emit();
  return next;
}

export function resetDraft() {
  localStorage.removeItem(STORAGE_KEY);
  cachedRaw = null;
  cachedDraft = defaultDraft();
  emit();
  return cachedDraft;
}

function serverShowSnapshot() {
  return serverDraft;
}

function subscribeReady() {
  return () => {};
}

export function useShowDraft() {
  return useSyncExternalStore(subscribeShow, readRaw, serverShowSnapshot);
}

export function useShowReady() {
  return useSyncExternalStore(subscribeReady, () => true, () => false);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    cachedRaw = undefined;
    cachedDraft = null;
    emit();
  });
}

export function splitShowTitle(title: string) {
  const trimmed = title.trim();
  const space = trimmed.lastIndexOf(" ");
  if (space <= 0) return { main: trimmed || DEFAULT_TITLE, accent: "" };
  return { main: trimmed.slice(0, space), accent: trimmed.slice(space + 1) };
}
