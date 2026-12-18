import type { SceneKind } from "@/data/awards";

const countdownUrl = new URL(
  "./audio/audiodollar-countdown-opener-loop-652174.mp3",
  import.meta.url,
).href;
const winnerUrl = new URL("./audio/tunetank-winner-awards-logo-484333.mp3", import.meta.url).href;
const cardUrl = new URL("./audio/berrydeep-hi-tech-logo-649759.mov", import.meta.url).href;
const portalUrl = new URL("./audio/alex_kizenkov-panned-reverbed-hit-642183.mov", import.meta.url).href;
const confettiUrl = new URL("./audio/freesound_community-whoppii-106193.mov", import.meta.url).href;
const trophyUrl = new URL("./audio/jonasblakewood-tension-moment-650003.mp3", import.meta.url).href;

type ClipName = "intro" | SceneKind | "finale";

export type ShowAudio = {
  unlock: () => void;
  tryIntro: () => Promise<boolean>;
  isOpenerOn: () => boolean;
  toggleMute: () => boolean;
  intro: () => Promise<boolean>;
  question: () => void;
  reveal: (scene: SceneKind) => void;
  finale: () => void;
};

export function createShowAudio(): ShowAudio {
  let muted = false;
  let openerOn = false;
  let clips: Record<ClipName, HTMLAudioElement> | null = null;
  let active: HTMLAudioElement | null = null;

  const load = () => {
    if (clips) return clips;
    const make = (src: string) => {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.volume = 0.9;
      return audio;
    };
    clips = {
      intro: make(countdownUrl),
      podium: make(winnerUrl),
      card: make(cardUrl),
      portal: make(portalUrl),
      confetti: make(confettiUrl),
      trophy: make(trophyUrl),
      finale: make(winnerUrl),
    };
    clips.intro.loop = true;
    return clips;
  };

  const stopOthers = (keep: HTMLAudioElement | null) => {
    const bank = load();
    (Object.values(bank) as HTMLAudioElement[]).forEach((audio) => {
      if (audio === keep) return;
      audio.pause();
      if (audio !== bank.intro) audio.currentTime = 0;
    });
  };

  const play = (name: ClipName, loop = false) => {
    if (typeof window === "undefined" || muted) return Promise.resolve(false);
    const audio = load()[name];
    audio.loop = loop;
    stopOthers(audio);
    audio.currentTime = 0;
    active = audio;
    return audio.play().then(
      () => {
        if (name === "intro") openerOn = true;
        return true;
      },
      () => false,
    );
  };

  return {
    unlock() {
      load();
    },
    tryIntro() {
      return play("intro", true);
    },
    isOpenerOn() {
      return openerOn;
    },
    toggleMute() {
      muted = !muted;
      const bank = load();
      if (muted) {
        (Object.values(bank) as HTMLAudioElement[]).forEach((audio) => audio.pause());
      } else if (active) {
        void active.play();
      }
      return muted;
    },
    intro() {
      return play("intro", true);
    },
    question() {
      openerOn = false;
      stopOthers(null);
      active = null;
    },
    reveal(scene) {
      openerOn = false;
      void play(scene);
    },
    finale() {
      openerOn = false;
      void play("finale");
    },
  };
}
