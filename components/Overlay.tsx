"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { resultLine, type Award } from "@/data/awards";
import type { Beat } from "@/lib/beat";
import { splitShowTitle } from "@/lib/showStore";

function counter(index: number, total: number) {
  return `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export function Overlay({
  beat,
  showName,
  muted,
  openerOn,
  awards,
  totalVotes,
  showTitle,
  endingTitle,
  onDownload,
}: {
  beat: Beat;
  showName: boolean;
  muted: boolean;
  openerOn: boolean;
  awards: Award[];
  totalVotes: number;
  showTitle: string;
  endingTitle: string;
  onDownload: () => void;
}) {
  const award = beat.kind === "question" || beat.kind === "reveal" ? awards[beat.index] : null;
  const title = splitShowTitle(showTitle);
  const accent = award?.accent ?? "#e8c36a";
  const index = beat.kind === "question" || beat.kind === "reveal" ? beat.index : -1;

  return (
    <div className="overlay" style={{ "--accent": accent } as CSSProperties}>
      <div className="ticks" aria-hidden="true">
        {awards.map((item, itemIndex) => (
          <i
            key={item.id}
            className={itemIndex < index ? "done" : itemIndex === index ? "now" : undefined}
          />
        ))}
      </div>

      {beat.kind === "intro" ? (
        <section className="panel intro">
          <p className="eyebrow">IT-kullet</p>
          <h1>
            {title.main}
            {title.accent ? <span> {title.accent}</span> : null}
          </h1>
          <p className="lede">La oss se hvem som vant</p>
        </section>
      ) : null}

      {beat.kind === "question" && award ? (
        <section className="panel question">
          <p className="eyebrow">{counter(beat.index, awards.length)}</p>
          <h1 data-testid="question-title">{award.title}</h1>
          <p className="ask">{award.question}</p>
          <p className="count">{totalVotes} stemmer er talt</p>
        </section>
      ) : null}

      {beat.kind === "reveal" && award ? (
        <section
          className={`panel reveal ${award.scene === "confetti" ? "burst" : ""} ${award.scene === "card" ? "card-mode" : ""} ${award.scene === "podium" ? "podium-mode" : ""}`}
        >
          <p className="eyebrow">{award.title}</p>
          {showName ? (
            <div className="name-stack" aria-live="polite">
              {award.winners.map((person, personIndex) => (
                <h1 key={`${person.name}-${personIndex}`} data-testid="winner-name" className="winner">
                  {person.name}
                </h1>
              ))}
              <p className="count">{resultLine(award, totalVotes)}</p>
              {award.scene === "card" ? (
                <button type="button" className="download" onClick={onDownload}>
                  Last ned kort
                </button>
              ) : null}
            </div>
          ) : (
            <p className="hold">avslører</p>
          )}
        </section>
      ) : null}

      {beat.kind === "finale" ? (
        <section className="panel finale">
          <p className="eyebrow">{showTitle.trim() || "Årets 2026"}</p>
          <h1>{endingTitle.trim() || "Det var kvelden"}</h1>
          <ul className="finale-grid">
            {awards.map((item) => (
              <li key={item.id}>
                <span>{item.title}</span>
                <strong>{item.winners.map((person) => person.name).join(" & ")}</strong>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="hints">
        <p>
          <kbd>mellomrom</kbd>
          {beat.kind === "intro"
            ? openerOn
              ? " start"
              : " start lyd"
            : beat.kind === "question"
              ? " avslør"
              : beat.kind === "finale"
                ? " spill om igjen"
                : " neste"}
        </p>
        <p>
          <kbd>←</kbd> tilbake
        </p>
        <p>
          <kbd>F</kbd> fullskjerm
        </p>
        <p>
          <kbd>M</kbd> {muted ? "lyd av" : "lyd på"}
        </p>
        {beat.kind === "intro" ? (
          <p>
            <Link href="/admin">rediger</Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
