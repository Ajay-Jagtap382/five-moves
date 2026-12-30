import { useMemo, useState } from 'react';
import { PLACES } from '../art/Scene';
import { QUESTIONS, ROOMS, findQuestion } from '../hall';
import { openId, openRound, minutesOf } from '../hall/round';
import { TALKS } from '../hall/talks';
import { TalkView } from '../hall/report';
import type { Room } from '../hall/types';
import { findLevel } from '../levels';
import { hallId, useProgress } from '../progress/store';
import { go } from '../router';

/** The door of the interview hall: three rooms, and nobody tells you which question comes. */
export default function HallPage() {
  const { levels } = useProgress();
  const picture = useMemo(() => ({ __html: PLACES.hall() }), []);
  const [open] = useState(() => {
    const id = openId();
    const round = id ? openRound(id) : null;
    return round && round.phase !== 'report' ? findQuestion(round.id) : undefined;
  });
  const played = (id: string) => Object.values(levels[hallId(id)]?.checks ?? {});
  const counted = QUESTIONS.filter((q) => played(q.id).some((r) => r.alone)).length;

  /** A new question if there is one, otherwise the one that was played longest ago. */
  const draw = (room: Room) => {
    const all = QUESTIONS.filter((q) => q.room === room);
    const fresh = all.filter((q) => !played(q.id).length);
    const last = (id: string) => Math.max(...played(id).map((r) => r.at));
    const pick = fresh.length
      ? fresh[Math.floor(Math.random() * fresh.length)]
      : [...all].sort((a, b) => last(a.id) - last(b.id))[0];
    go(`/hall/${pick.id}`);
  };

  return (
    <main className="page hall">
      <header className="page-head">
        <a className="back" href="#/" aria-label="Back to the town">
          ✕
        </a>
        <h1>Interview hall</h1>
      </header>
      <div className="scene hall-art" aria-hidden="true">
        <div className="scene-art" dangerouslySetInnerHTML={picture} />
      </div>
      {counted >= 3 ? (
        <p>
          <b>{counted} rounds have counted.</b> Now practise with people: a friend, a colleague, a mock
          interview. The game can’t hear how you speak.
        </p>
      ) : (
        <p>
          You hear one sentence, and the rest is up to you. No hints. After the round you see one good answer.
          Three rounds that count, and you are ready to practise with people.
        </p>
      )}
      {open && (
        <button type="button" className="go" onClick={() => go(`/hall/${open.id}`)}>
          Go on with: {open.title}
        </button>
      )}
      {ROOMS.map((room) => {
        const all = QUESTIONS.filter((q) => q.room === room.id);
        const seen = all.filter((q) => played(q.id).length);
        const early = !levels[room.after]?.done;
        return (
          <section className="room" key={room.id}>
            <h2>{room.name}</h2>
            <p>
              {room.about}. {minutesOf(room.id)} minutes, with or without a clock.
              {early && ` Best after level ${room.after}, ${findLevel(room.after)?.title}.`}
            </p>
            <button type="button" className="go" onClick={() => draw(room.id)}>
              Give me a question
            </button>
            <details>
              <summary>
                {seen.length} of {all.length} played. Choose one yourself
              </summary>
              <ul className="levels">
                {all.map((q) => {
                  const rounds = played(q.id);
                  const good = rounds.some((r) => r.alone);
                  return (
                    <li key={q.id}>
                      <a href={`#/hall/${q.id}`}>
                        <i className={good ? 'mark done' : 'mark'} aria-hidden="true">
                          {good ? '✓' : rounds.length || ''}
                        </i>
                        <span>
                          <b>{q.title}</b>
                          <small>
                            {good
                              ? 'counted'
                              : rounds.length
                                ? `played ${rounds.length === 1 ? 'once' : `${rounds.length} times`}, not yet`
                                : 'new'}
                          </small>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </details>
          </section>
        );
      })}

      <h2>First listen to two</h2>
      <p>Two talks from start to end. Nobody says “Ask” or “Place” aloud. These names are only for you.</p>
      {TALKS.filter((t) => !findQuestion(t.id)).map((talk) => (
        <details key={talk.id}>
          <summary>{talk.title}</summary>
          <TalkView talk={talk} />
        </details>
      ))}

      <h2>What the hall can’t train</h2>
      <ul className="plain-list">
        <li>
          <b>Coding rounds.</b> Data structures and algorithms are a subject of their own. Solve some problems
          each week in an empty editor.
        </li>
        <li>
          <b>A real person.</b> Do a few mock interviews, with questions that neither of you has prepared.
        </li>
        <li>
          <b>Questions about you.</b> Write down five true stories: a conflict, a mistake, a hard choice,
          something you led, something you finished.
        </li>
        <li>
          <b>The company’s own way.</b> Ask the recruiter which rounds there are, how long, and in which
          editor.
        </li>
      </ul>
    </main>
  );
}
