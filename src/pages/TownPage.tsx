import { useMemo, useState } from 'react';
import { town } from '../art/scenes';
import { LEVELS, STAGES } from '../levels';
import { nextCheck } from '../progress/model';
import type { LevelProgress } from '../progress/model';
import type { Level } from '../engine/types';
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
  const stageOf = (l: Level) => Number(l.id.split('.')[0]);
  const built = STAGES.filter((s) => LEVELS.some((l) => stageOf(l) === s.number && levels[l.id]?.done));
  const ready = STAGES.filter((s) => LEVELS.some((l) => stageOf(l) === s.number));
  const here = next ? stageOf(next) : ready[ready.length - 1].number;
  /** The first level of a new stage, not opened yet: a good moment to look back. */
  const newStage = next && here > 1 && next.id.endsWith('.1') && !levels[next.id]?.step;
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
      <div
        className="town-art"
        data-built={built.map((s) => s.number).join(' ')}
        dangerouslySetInnerHTML={picture}
        aria-hidden="true"
      />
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
        ) : newStage ? (
          <>
            <h2>Stage {here - 1} is done</h2>
            <p>
              {here === 2
                ? 'Now ten minutes on paper again, with a new problem: “Design a stand that rents out bicycles.” Put it next to your first sheet. Can you see what you do now that you didn’t do then?'
                : 'Take a day off, or go straight on. Your old clients come back for a check either way.'}
            </p>
            <button type="button" className="go" onClick={() => go(`/play/${next.id}`)}>
              Stage {here}: {next.title}
            </button>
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
            <h2>The interview hall is open</h2>
            <p>
              {soon
                ? `Your next check is on ${new Date(soon).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}.`
                : 'You know all of it, on three different days.'}{' '}
              Until then: any question, with a clock, and nobody helps.
            </p>
            <button type="button" className="go" onClick={() => go('/hall')}>
              Go in
            </button>
          </>
        )}
      </section>
      <section>
        {ready.map((s) => (
          <details key={s.number} className="stage" open={s.number === here}>
            <summary>
              {s.number}. {s.name}
              <small>
                {LEVELS.filter((l) => stageOf(l) === s.number && levels[l.id]?.done).length} of{' '}
                {LEVELS.filter((l) => stageOf(l) === s.number).length}
              </small>
            </summary>
            <ol className="levels">
              {LEVELS.filter((l) => stageOf(l) === s.number).map((l) => {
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
          </details>
        ))}
        <a className="hall-door" href="#/hall">
          <b>Interview hall</b>
          <small>
            22 questions, three rooms, one interviewer. From stage 3 on for classes, after stage 6 for big
            systems
          </small>
        </a>
      </section>
      {!progress.isSaved() && (
        <p className="warn">
          This browser doesn’t let the game save. Your progress will be gone when you close it.
        </p>
      )}
    </main>
  );
}
