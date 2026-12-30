// The screen on which everything is played: the picture, and the sheet with the step on it.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Scene } from '../art/Scene';
import type { Place } from '../art/Scene';
import type { Stage } from '../art/Stage';
import { DeskContext, run } from '../engine/play';
import type { Desk } from '../engine/play';
import { MOVES } from '../engine/types';
import type { Move, Play } from '../engine/types';
import { JavaDrawer } from './JavaPage';

interface Props {
  levelId: string;
  title: string;
  place: Place;
  /** Changes with every step. */
  stepKey: string;
  move?: Move;
  /** How far we are, from 0 to 1. */
  far: number;
  setup?: Play;
  onNext: () => void;
  onHelp: () => void;
  /** Where the cross leads to. */
  home?: string;
  /** Stands in the corner instead of the Java button. */
  corner?: ReactNode;
  children: ReactNode;
}

export function Table(props: Props) {
  const {
    levelId,
    title,
    place,
    stepKey,
    move,
    far,
    setup,
    onNext,
    onHelp,
    home = '#/',
    corner,
    children,
  } = props;
  const [take, setTake] = useState(0);
  const [java, setJava] = useState(false);
  const stage = useRef<Stage | null>(null);
  const waiting = useRef<((stage: Stage) => void)[]>([]);
  const sheet = useRef<HTMLDivElement>(null);

  const onReady = useCallback((next: Stage) => {
    stage.current = next;
    waiting.current.splice(0).forEach((tell) => tell(next));
  }, []);

  const desk = useMemo<Desk>(() => {
    const fresh = () =>
      new Promise<Stage>((resolve) => {
        waiting.current.push(resolve);
        setTake((n) => n + 1);
      });
    return {
      levelId,
      next: onNext,
      usedHelp: onHelp,
      async act(play, pace = 1) {
        const next = await fresh();
        next.pace = pace;
        return play ? run(next, play) : true;
      },
      more: async (play) => (stage.current ? run(stage.current, play) : false),
    };
  }, [levelId, onNext, onHelp]);

  // A new step starts with a fresh picture and at the top of the sheet.
  const open = useRef(setup);
  useEffect(() => {
    open.current = setup;
  });
  useEffect(() => {
    void desk.act(open.current);
    sheet.current?.scrollTo(0, 0);
    sheet.current?.focus({ preventScroll: true });
  }, [stepKey, desk]);

  return (
    <DeskContext.Provider value={desk}>
      <main className="table" data-place={place}>
        <header className="top">
          <a className="back" href={home} aria-label="Leave">
            ✕
          </a>
          {move ? (
            <ol className="moves" aria-label="The five moves">
              {MOVES.map((m, i) => (
                <li key={m} className={m === move ? 'on' : i < MOVES.indexOf(move) ? 'done' : ''}>
                  {m}
                </li>
              ))}
            </ol>
          ) : (
            <b className="top-title">{title}</b>
          )}
          {corner ?? (
            <button type="button" className="java-button" onClick={() => setJava(true)}>
              Java
            </button>
          )}
          <i className="far" style={{ width: `${far * 100}%` }} />
        </header>
        <Scene place={place} take={take} onReady={onReady} />
        <div className="sheet" ref={sheet} tabIndex={-1}>
          <div className="step" key={stepKey}>
            {children}
          </div>
        </div>
      </main>
      {java && <JavaDrawer onClose={() => setJava(false)} />}
    </DeskContext.Provider>
  );
}
