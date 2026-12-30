import { createContext, useContext } from 'react';
import { Stopped } from '../art/Stage';
import type { Stage } from '../art/Stage';
import type { Play } from './types';

/** What a step may use while it is on screen. */
export interface Desk {
  levelId: string;
  /** Draws the scene again from the start, and acts out a play on it. False when it was stopped. */
  act(play?: Play, pace?: number): Promise<boolean>;
  /** Goes on with the scene as it stands. */
  more(play: Play): Promise<boolean>;
  next(): void;
  usedHelp(): void;
}

export const DeskContext = createContext<Desk | null>(null);
export function useDesk(): Desk {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error('A step needs a desk');
  return desk;
}

/** Runs a play to its end. A play that was stopped is not an error. */
export async function run(stage: Stage, play: Play): Promise<boolean> {
  try {
    await play(stage);
    return true;
  } catch (error) {
    if (error instanceof Stopped) return false;
    throw error;
  }
}
