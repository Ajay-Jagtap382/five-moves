import { useMemo, useState } from 'react';
import { town } from '../art/scenes';
import { LEVELS, STAGES } from '../levels';
import { nextCheck } from '../progress/model';
import type { LevelProgress } from '../progress/model';
import { progress, useProgress } from '../progress/store';
import { go } from '../router';

const mark = (l: LevelProgress | undefined) => {
  if (!l?.done) return l?.step ? { sign: '', text: 'started' } : { sign: '', text: '' };
  const alone = Object.values(l.checks).filter((c) => c.alone).length;
  if (alone >= 3) return { sign: '★', text: 'you can count on it' };
  if (alone) return { sign: '✓', text: `alone ${alone} of 3 times` };
  return { sign: '✓', text: l.help ? 'done, with an answer' : 'done' };
};

/** The way home: what to do now, and the whole road. */
export function TownPage() {
  const { levels } = useProgress();
  const [now] = useState(() => Date.now());
  const picture = useMemo(() => ({ __html: town() }), []);

  const due = LEVELS.filter((l) => {
    const check = nextCheck(levels[l.id]);
    return check && check.due <= now;
  });
  const next = LEVELS.find((l) => !levels[l.id]?.done);
  const done = LEVELS.filter((l) => levels[l.id]?.done).length;
  const first = !Object.keys(levels).length;
  const soon = LEVELS.map((l) => nextCheck(levels[l.id])?.due ?? 0)
    .filter((d) => d > now)
    .sort((a, b) => a - b)[0];

  return (
    <main className="town">
      <header className="town-head">
        <h1>Five Moves</h1>
        <nav>
          <a href="#/java">Java</a>
          <a href="#/you">You</a>
        </nav>
      </header>
      <div className="town-art" data-built={done > 0} dangerouslySetInnerHTML={picture} aria-hidden="true" />
      <section className="now">
        {first ? (
          <>
            <h2>Learn to think through any design question</h2>
            <p>
              Before you start, take ten minutes and a sheet of paper: “Design the locker counter at a railway
              station.” Keep the sheet. After this stage you will see how far you came.
            </p>
            <button type="button" className="go" onClick={() => go(`/play/${LEVELS[0].id}`)}>
              Start with the tea stall
            </button>
            <a className="quiet" href="#/java">
              First, one page: Java for people who know TypeScript
            </a>
          </>
        ) : due.length ? (
          <>
            <h2>{due.length === 1 ? 'One old client is back' : `${due.length} old clients are back`}</h2>
            <p>Two minutes each, and nobody helps. This is what makes it stay.</p>
            <button type="button" className="go" onClick={() => go(`/check/${due[0].id}`)}>
              {due[0].twin.title.replace(/[“”]/g, '').replace(/\.$/, '')}
            </button>
            {next && (
              <a className="quiet" href={`#/play/${next.id}`}>
                Or go on with {next.title}
              </a>
            )}
          </>
        ) : next ? (
          <>
            <h2>
              {next.id} {next.title}
            </h2>
            <p>
              {next.fresh}. About {next.minutes} minutes.
            </p>
            <button type="button" className="go" onClick={() => go(`/play/${next.id}`)}>
              {levels[next.id]?.step ? 'Go on where you stopped' : 'Play'}
            </button>
          </>
        ) : (
          <>
            <h2>Stage 1 is done</h2>
            <p>
              {soon
                ? `Your next check is on ${new Date(soon).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}.`
                : 'You know all of it, on three different days.'}{' '}
              Stage 2 is being built.
            </p>
          </>
        )}
      </section>
      <section>
        <h2 className="stage-name">1. First steps</h2>
        <ol className="levels">
          {LEVELS.map((l) => {
            const m = mark(levels[l.id]);
            const isDue = due.includes(l);
            return (
              <li key={l.id}>
                <a href={`#/play/${l.id}`} className={l === next ? 'next' : ''}>
                  <i className={levels[l.id]?.done ? 'mark done' : 'mark'} aria-hidden="true">
                    {m.sign || l.id.split('.')[1]}
                  </i>
                  <span>
                    <b>{l.title}</b>
                    <small>{m.text ? `${l.fresh}, ${m.text}` : l.fresh}</small>
                  </span>
                </a>
                {isDue && (
                  <a className="due" href={`#/check/${l.id}`}>
                    Check
                  </a>
                )}
              </li>
            );
          })}
        </ol>
        <h2 className="stage-name">Then</h2>
        <ol className="stages" start={2}>
          {STAGES.slice(1).map((s) => (
            <li key={s.number}>
              <b>
                {s.number}. {s.name}
              </b>
              <small>{s.about}</small>
            </li>
          ))}
        </ol>
      </section>
      {!progress.isSaved() && (
        <p className="warn">
          This browser doesn’t let the game save. Your progress will be gone when you close it.
        </p>
      )}
    </main>
  );
}
