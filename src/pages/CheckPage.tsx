import { useCallback, useState } from 'react';
import { DesignView } from '../engine/DesignView';
import { Foot } from '../engine/ui';
import type { Level } from '../engine/types';
import { checkDesign } from '../levels';
import { CHECK_AFTER, nextCheck } from '../progress/model';
import { progress } from '../progress/store';
import { go } from '../router';
import { Table } from './Table';
import { opening } from '../engine/judge';

/** A few minutes on a later day: the same idea in another story, and nobody helps. */
export function CheckPage({ level }: { level: Level }) {
  const [number] = useState(() => nextCheck(progress.get().levels[level.id])?.number ?? 0);
  const [open, setOpen] = useState(true);
  const [alone, setAlone] = useState<boolean | null>(null);
  const design = checkDesign(level, number);
  const nothing = useCallback(() => {}, []);
  const done = (result: boolean) => {
    // Only a finished level is checked. Anyone may still try it before.
    if (progress.get().levels[level.id]?.done)
      progress.check(level.id, number, { at: Date.now(), alone: result });
    setAlone(result);
  };
  const after = CHECK_AFTER[number + 1];
  return (
    <Table
      levelId={level.id}
      title="On your own"
      place={design.place ?? level.place}
      stepKey={`check/${level.id}/${open}/${alone}`}
      move={open || alone !== null ? undefined : 'Place'}
      far={alone !== null ? 1 : open ? 0 : 0.4}
      setup={opening(design)}
      onNext={nothing}
      onHelp={nothing}
    >
      {alone !== null ? (
        <>
          <h2>{alone ? 'Alone, and at the first test' : 'Good that we checked'}</h2>
          <p>
            {alone
              ? after
                ? `It comes back once more in ${after} days. What you still know then, you keep.`
                : 'Three times alone, on three different days. You can count on this one.'
              : 'It comes back tomorrow. Forgetting a bit and finding it again is how it stays.'}
          </p>
          <Foot label="Back to the town" onClick={() => go('/')} />
        </>
      ) : open ? (
        <>
          <h2>{design.title}</h2>
          <p>{design.lead}</p>
          <p>
            <b>Think first.</b> Say aloud where each thing goes, and why. Then build it. It counts as “alone”
            if it holds at the first test.
          </p>
          <Foot label="I have an idea" onClick={() => setOpen(false)} />
        </>
      ) : (
        <DesignView design={design} onDone={done} doneLabel="Done" />
      )}
    </Table>
  );
}
