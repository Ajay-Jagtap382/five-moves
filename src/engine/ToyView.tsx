// Two toys: choose the quality of a film piece by piece, and open a gate for a crowd.
import { useState } from 'react';
import { useDesk } from './play';
import { QUALITY, evening, fetchPiece, startTrip, type Evening, type Quality } from './toys';
import type { FilmStep, GateStep } from './types';
import { Foot, Hint, Quiet, Result, Text } from './ui';

const round = (n: number) => Math.round(n * 10) / 10;

export function FilmView({ step }: { step: FilmStep }) {
  const desk = useDesk();
  const [trip, setTrip] = useState(startTrip);
  const [chosen, setChosen] = useState<Quality[]>([]);
  const [fails, setFails] = useState(0);
  const over = trip.stopped || chosen.length === step.signals.length;
  const ok = over && !trip.stopped && trip.points >= step.points && trip.changes <= step.changes;

  const take = (quality: Quality) => {
    const next = fetchPiece(trip, quality, step.signals[chosen.length], chosen.at(-1));
    setTrip(next);
    setChosen([...chosen, quality]);
  };
  const again = () => {
    setFails(fails + 1);
    setTrip(startTrip);
    setChosen([]);
  };
  const show = async () => {
    desk.usedHelp();
    let next = startTrip;
    setTrip(next);
    setChosen([]);
    for (const [i, quality] of step.way.entries()) {
      if (!(await desk.more((s) => s.wait(500)))) return;
      next = fetchPiece(next, quality, step.signals[i], step.way[i - 1]);
      setTrip(next);
      setChosen(step.way.slice(0, i + 1));
    }
  };
  const says = trip.stopped
    ? `The film stopped. Piece ${chosen.length} took ${round(trip.took)} seconds, and less was saved.`
    : trip.points < step.points
      ? `It never stopped, but the picture was poor: ${trip.points} points, and you need ${step.points}.`
      : trip.changes > step.changes
        ? `The picture jumped ${trip.changes} times. At most ${step.changes}.`
        : step.done;
  return (
    <div className="toy">
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <p className="saved" role="status">
        <b>{round(trip.tank)}</b> seconds of film are saved
      </p>
      <div className="tank" aria-hidden="true">
        <i style={{ width: `${(trip.tank / 16) * 100}%` }} />
      </div>
      <ol className="trip">
        {step.signals.map((signal, i) => (
          <li
            key={i}
            className={i < chosen.length ? chosen[i] : i === chosen.length && !over ? 'next' : ''}
            aria-label={
              i < chosen.length ? `Piece ${i + 1}: ${QUALITY[chosen[i]].name}` : `Piece ${i + 1}, signal ${i < chosen.length + 2 ? signal : 'not known yet'}` // prettier-ignore
            }
          >
            <i style={{ height: `${i < chosen.length + 2 || over ? signal * 5 : 0}px` }} />
            <b>{i < chosen.length + 2 || over ? signal : '?'}</b>
          </li>
        ))}
      </ol>
      {!over && (
        <div className="qualities">
          {(Object.keys(QUALITY) as Quality[]).map((q) => (
            <button key={q} type="button" className="option" onClick={() => take(q)}>
              <span>
                {QUALITY[q].name}
                <small>{round((4 * QUALITY[q].weight) / step.signals[chosen.length])} s to fetch</small>
              </span>
            </button>
          ))}
        </div>
      )}
      <p className="small">
        {trip.points} of {step.points} points, {trip.changes} of {step.changes} changes
      </p>
      {over && (
        <Result ok={ok}>
          <Text>{says}</Text>
        </Result>
      )}
      {over && !ok && fails > 0 && (
        <Hint>
          <Text>{step.hint}</Text>
        </Hint>
      )}
      {ok ? (
        <Foot label="Go on" onClick={desk.next} />
      ) : (
        <Foot
          label={over ? 'Take the trip again' : `Piece ${chosen.length + 1} of 10`}
          disabled={!over}
          onClick={again}
        >
          {fails > 1 && over && <Quiet onClick={() => void show()}>Show me one way</Quiet>}
        </Foot>
      )}
    </div>
  );
}

export function GateView({ step }: { step: GateStep }) {
  const desk = useDesk();
  const [rate, setRate] = useState(60);
  const [end, setEnd] = useState<Evening | null>(null);
  const [fails, setFails] = useState(0);
  const ok = end !== null && !end.back && !end.empty;
  return (
    <div className="toy">
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <label className="gate">
        <span>
          <b>{rate}</b> people a second
        </span>
        <input
          type="range"
          min={5}
          max={100}
          value={rate}
          onChange={(e) => {
            setRate(Number(e.target.value));
            setEnd(null);
          }}
        />
      </label>
      {end && (
        <>
          <dl className="shared">
            <div>
              <dt>Sold</dt>
              <dd>{end.sold} of 500</dd>
            </div>
            <div>
              <dt>Lost at the bank</dt>
              <dd>{end.back}</dd>
            </div>
          </dl>
          <Result ok={ok}>
            <Text>{ok ? step.done : end.back ? step.fast : step.slow}</Text>
          </Result>
        </>
      )}
      {end && !ok && fails > 1 && (
        <Hint>
          <Text>{step.hint}</Text>
        </Hint>
      )}
      <Foot
        label={ok ? 'Go on' : 'Open the gate for a minute'}
        disabled={Boolean(end) && !ok}
        onClick={() => {
          if (ok) return desk.next();
          const next = evening(rate);
          if (next.back || next.empty) setFails(fails + 1);
          setEnd(next);
        }}
      />
    </div>
  );
}
