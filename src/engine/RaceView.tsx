import { useState } from 'react';
import { useDesk } from './play';
import type { RaceStep } from './types';
import { Foot, Hint, Java, Quiet, Result, Text } from './ui';

interface State {
  /** The next line of each worker. */
  at: [number, number];
  waits: [boolean, boolean];
  now: RaceStep['shared'];
  end: { ok: boolean; says: string } | null;
}

const start = (step: RaceStep): State => ({ at: [0, 0], waits: [false, false], now: step.shared, end: null });

/** Lets one worker run one line. */
export function goOn(step: RaceStep, state: State, w: number): State {
  const lines = step.workers.map((x) => x.lines.length);
  if (state.end || state.at[w] >= lines[w]) return state;
  const at: State['at'] = [...state.at];
  const waits: State['waits'] = [...state.waits];
  const result = step.run(w, at[w], state.now);
  let now = state.now;
  if (result) {
    now = result.now;
    at[w] = result.skip ? lines[w] : at[w] + 1;
    waits[w] = false;
    // Something has changed, so the other one may try again.
    waits[1 - w] = false;
  } else waits[w] = true;
  const stopped = (i: number) => at[i] >= lines[i] || waits[i];
  const done = at[0] >= lines[0] && at[1] >= lines[1];
  return { at, waits, now, end: stopped(0) && stopped(1) ? step.end(now, !done) : null };
}
export const raceStart = start;

/** Two workers, and you decide who goes next. */
export function RaceView({ step }: { step: RaceStep }) {
  const desk = useDesk();
  const [state, setState] = useState(() => start(step));
  const [tries, setTries] = useState(0);
  const [showing, setShowing] = useState(false);

  const again = () => {
    setTries(tries + 1);
    setState(start(step));
  };
  const show = async () => {
    desk.usedHelp();
    setShowing(true);
    let next = start(step);
    setState(next);
    for (const w of step.way) {
      if (!(await desk.more((s) => s.wait(800)))) return;
      next = goOn(step, next, w);
      setState(next);
    }
    setShowing(false);
  };
  const { end } = state;
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <dl className="shared">
        {Object.entries(state.now).map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="workers">
        {step.workers.map((worker, w) => {
          const out = state.at[w] >= worker.lines.length;
          return (
            <section key={worker.name} aria-label={worker.name}>
              <b>{worker.name}</b>
              <ol>
                {worker.lines.map((line, i) => (
                  <li key={i} className={i < state.at[w] ? 'past' : i === state.at[w] ? 'next' : ''}>
                    <Java code={line} />
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="option"
                disabled={out || Boolean(end) || showing}
                onClick={() => setState(goOn(step, state, w))}
              >
                <span>{out ? 'Finished' : state.waits[w] ? 'Waits' : 'Run a line'}</span>
              </button>
            </section>
          );
        })}
      </div>
      {end && (
        <Result ok={end.ok}>
          <Text>{end.says}</Text>
        </Result>
      )}
      {end && !end.ok && tries > 0 && (
        <Hint>
          <Text>{step.hint}</Text>
        </Hint>
      )}
      {end?.ok ? (
        <Foot label="Go on" onClick={desk.next} />
      ) : (
        <Foot label={end ? 'Try another order' : 'You decide who goes next'} disabled={!end} onClick={again}>
          {tries > 1 && !showing && <Quiet onClick={() => void show()}>Show me one way</Quiet>}
        </Foot>
      )}
    </>
  );
}
