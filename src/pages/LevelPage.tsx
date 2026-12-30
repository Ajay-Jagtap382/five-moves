import { useCallback, useState } from 'react';
import { StepView } from '../engine/StepView';
import { Foot } from '../engine/ui';
import type { Level } from '../engine/types';
import { LEVELS } from '../levels';
import { progress } from '../progress/store';
import { go } from '../router';
import { Table } from './Table';
import { opening } from '../engine/judge';

/** Plays a level from step to step, and remembers where you are. */
export function LevelPage({ level }: { level: Level }) {
  const saved = progress.get().levels[level.id];
  const [at, setAt] = useState(() => Math.min(saved?.step ?? 0, level.steps.length - 1));
  const [helped, setHelped] = useState(false);
  const last = level.steps.length;

  const next = useCallback(() => {
    const step = at + 1;
    setAt(step);
    if (step >= last) progress.finish(level.id);
    else progress.atStep(level.id, step);
  }, [at, last, level.id]);
  const help = useCallback(() => {
    setHelped(true);
    progress.usedHelp(level.id);
  }, [level.id]);

  const step = level.steps[at];
  const following = LEVELS[LEVELS.indexOf(level) + 1];
  return (
    <Table
      levelId={level.id}
      title={level.title}
      place={step?.type === 'design' && step.design.place ? step.design.place : level.place}
      stepKey={`${level.id}/${at}`}
      move={step?.move}
      far={at / last}
      setup={step?.setup ?? (step?.type === 'design' ? opening(step.design) : undefined)}
      onNext={next}
      onHelp={help}
    >
      {step ? (
        <StepView key={at} step={step} />
      ) : (
        <>
          <h2>{level.title}: done</h2>
          <p>
            {helped
              ? 'You saw a good answer on the way, and built it again yourself. That is how it should be.'
              : 'You found it without opening an answer.'}
          </p>
          <p>
            <b>Tomorrow, two minutes:</b>{' '}
            {level.twin.title[0] === '“'
              ? level.twin.title
              : level.twin.title[0].toLowerCase() + level.twin.title.slice(1)}
            . If you manage that alone, you have really learned it.
          </p>
          <Foot
            label={following ? `Next: ${following.title}` : 'Back to the town'}
            onClick={() => go(following ? `/play/${following.id}` : '/')}
          >
            {following && (
              <a className="quiet" href="#/">
                Enough for today
              </a>
            )}
          </Foot>
        </>
      )}
    </Table>
  );
}
