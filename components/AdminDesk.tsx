"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createAward, withScene, type Award, type Person, type SceneKind } from "@/data/awards";
import { resetDraft, saveDraft, useShowDraft, useShowReady, type ShowDraft } from "@/lib/showStore";
import styles from "@/components/AdminDesk.module.css";

const SCENE_LABEL = {
  trophy: "pokal",
  podium: "podium",
  portal: "portal",
  card: "kort",
  confetti: "konfetti",
} as const;

export function AdminDesk() {
  const ready = useShowReady();
  const draft = useShowDraft();
  const [studentName, setStudentName] = useState("");
  const [armedReset, setArmedReset] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);

  function commit(next: ShowDraft) {
    saveDraft(next);
    setArmedReset(false);
    setPendingRemove(null);
  }

  function removeAward(id: string) {
    if (pendingRemove !== id) {
      setPendingRemove(id);
      return;
    }
    commit({
      ...draft,
      awards: draft.awards.filter((item) => item.id !== id),
    });
  }

  function patchAward(id: string, update: (award: Award) => Award) {
    commit({
      ...draft,
      awards: draft.awards.map((award) => (award.id === id ? update(award) : award)),
    });
  }

  function patchWinner(id: string, index: number, person: Person) {
    patchAward(id, (award) => ({
      ...award,
      winners: award.winners.map((winner, winnerIndex) => (winnerIndex === index ? person : winner)),
    }));
  }

  function rememberStudent(name: string) {
    const trimmed = name.trim();
    if (!trimmed || draft.students.includes(trimmed)) return;
    commit({ ...draft, students: [...draft.students, trimmed] });
  }

  function addStudent(event: FormEvent) {
    event.preventDefault();
    rememberStudent(studentName);
    setStudentName("");
  }

  if (!ready) return <main className={styles.desk} />;

  return (
    <main className={styles.desk}>
      <header className={styles.top}>
        <div>
          <p className={styles.kicker}>Før kåringen</p>
          <h1>Juster showet</h1>
          <p className={styles.note}>
            Utgangspunktet ligger i data/show.json. Det du endrer her lagres i nettleseren og brukes i showet.
          </p>
        </div>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/">
            Til showet
          </Link>
          <button
            type="button"
            className={styles.quiet}
            onClick={() => {
              if (!armedReset) {
                setArmedReset(true);
                return;
              }
              resetDraft();
              setArmedReset(false);
            }}
          >
            {armedReset ? "Klikk igjen for å tilbakestille" : "Tilbakestill"}
          </button>
        </div>
      </header>

      <section className={styles.panel}>
        <h2>Titler</h2>
        <label>
          Tittel
          <input
            value={draft.showTitle}
            onChange={(event) => commit({ ...draft, showTitle: event.target.value })}
            placeholder="Årets 2026"
          />
        </label>
        <label>
          Avslutningstittel
          <input
            value={draft.endingTitle}
            onChange={(event) => commit({ ...draft, endingTitle: event.target.value })}
            placeholder="Det var kvelden"
          />
        </label>
        <label>
          Antall stemmer
          <input
            type="number"
            min={1}
            value={draft.totalVotes}
            onChange={(event) =>
              commit({
                ...draft,
                totalVotes: Math.max(1, Number(event.target.value) || 1),
              })
            }
          />
        </label>
      </section>

      <section className={styles.panel}>
        <h2>Elever</h2>
        <ul className={styles.roster}>
          {draft.students.map((name) => (
            <li key={name}>
              {name}
              <button
                type="button"
                aria-label={`Fjern ${name}`}
                onClick={() =>
                  commit({ ...draft, students: draft.students.filter((student) => student !== name) })
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <form className={styles.add} onSubmit={addStudent}>
          <input
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Nytt elevnavn"
            aria-label="Nytt elevnavn"
          />
          <button type="submit">Legg til</button>
        </form>
      </section>

      <datalist id="elevnavn">
        {draft.students.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {draft.awards.map((award, index) => (
        <section className={styles.panel} key={award.id}>
          <div className={styles.awardHead}>
            <h2>
              {String(index + 1).padStart(2, "0")} {award.title.trim() || "Uten tittel"}
            </h2>
            <div className={styles.awardTools}>
              <span>{SCENE_LABEL[award.scene]}</span>
              <button type="button" className={styles.remove} onClick={() => removeAward(award.id)}>
                {pendingRemove === award.id ? "Bekreft sletting" : "Fjern kort"}
              </button>
            </div>
          </div>
          <label>
            Tittel
            <input
              value={award.title}
              onChange={(event) => patchAward(award.id, (current) => ({ ...current, title: event.target.value }))}
            />
          </label>
          <label>
            Spørsmål
            <textarea
              rows={2}
              value={award.question}
              onChange={(event) =>
                patchAward(award.id, (current) => ({ ...current, question: event.target.value }))
              }
            />
          </label>
          <label>
            Type
            <select
              value={award.scene}
              onChange={(event) =>
                patchAward(award.id, (current) => withScene(current, event.target.value as SceneKind))
              }
            >
              <option value="card">kort</option>
              <option value="trophy">pokal</option>
              <option value="podium">podium</option>
              <option value="portal">portal</option>
              <option value="confetti">konfetti</option>
            </select>
          </label>
          {award.winners.map((winner, winnerIndex) => (
            <PersonFields
              key={`${award.id}-winner-${winnerIndex}`}
              label={award.podium ? "Gull" : award.winners.length > 1 ? `Vinner ${winnerIndex + 1}` : "Vinner"}
              person={winner}
              onChange={(person) => patchWinner(award.id, winnerIndex, person)}
              onBlurName={rememberStudent}
              onRemove={
                !award.podium && award.winners.length > 1
                  ? () =>
                      patchAward(award.id, (current) => ({
                        ...current,
                        winners: current.winners.filter((_, itemIndex) => itemIndex !== winnerIndex),
                      }))
                  : undefined
              }
            />
          ))}
          {award.podium ? (
            <>
              <PersonFields
                label="Sølv"
                person={award.podium.second}
                onChange={(person) =>
                  patchAward(award.id, (current) => ({
                    ...current,
                    podium: current.podium
                      ? { ...current.podium, second: person }
                      : current.podium,
                  }))
                }
                onBlurName={rememberStudent}
              />
              <PersonFields
                label="Bronse"
                person={award.podium.third}
                onChange={(person) =>
                  patchAward(award.id, (current) => ({
                    ...current,
                    podium: current.podium ? { ...current.podium, third: person } : current.podium,
                  }))
                }
                onBlurName={rememberStudent}
              />
            </>
          ) : (
            <button
              type="button"
              className={styles.quiet}
              onClick={() =>
                patchAward(award.id, (current) => ({
                  ...current,
                  winners: [...current.winners, { name: "", votes: 0 }],
                }))
              }
            >
              Legg til delt vinner
            </button>
          )}
        </section>
      ))}
      <button
        type="button"
        className={`${styles.primary} ${styles.addCard}`}
        onClick={() =>
          commit({
            ...draft,
            awards: [...draft.awards, createAward(draft.awards.length)],
          })
        }
      >
        Nytt kort
      </button>
    </main>
  );
}

function PersonFields({
  label,
  person,
  onChange,
  onBlurName,
  onRemove,
}: {
  label: string;
  person: Person;
  onChange: (person: Person) => void;
  onBlurName: (name: string) => void;
  onRemove?: () => void;
}) {
  return (
    <div className={styles.person}>
      <label>
        {label}
        <input
          value={person.name}
          list="elevnavn"
          onChange={(event) => onChange({ ...person, name: event.target.value })}
          onBlur={(event) => onBlurName(event.target.value)}
        />
      </label>
      <label>
        Stemmer
        <input
          type="number"
          min={0}
          value={person.votes}
          onChange={(event) => onChange({ ...person, votes: Math.max(0, Number(event.target.value) || 0) })}
        />
      </label>
      {onRemove ? (
        <button type="button" className={styles.quiet} onClick={onRemove}>
          Fjern
        </button>
      ) : null}
    </div>
  );
}
