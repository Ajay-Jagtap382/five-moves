import type { Design, Level } from '../engine/types';
import { teaStall } from './stage1/1-tea-stall';
import { busyMorning } from './stage1/2-busy-morning';
import { gymDesk } from './stage1/3-gym-desk';
import { bookshop } from './stage1/4-bookshop';
import { payments } from './stage1/5-payments';
import { liftClient } from './stage1/6-lift-client';
import { gymOnPaper } from './stage1/7-gym-on-paper';
import { secondCounter } from './stage1/8-second-counter';
import { shoeCounter } from './stage1/9-shoe-counter';

export const LEVELS: Level[] = [
  teaStall,
  busyMorning,
  gymDesk,
  bookshop,
  payments,
  liftClient,
  gymOnPaper,
  secondCounter,
  shoeCounter,
];
export const findLevel = (id: string) => LEVELS.find((l) => l.id === id);

/** The board of a level that is asked again later. */
const mainDesign = (level: Level): Design => {
  const step = level.steps.find((s) => s.type === 'design');
  return step?.type === 'design' ? step.design : level.twin;
};

/** What a check shows: the twin tomorrow, its second story after three days, the level itself after seven. */
export function checkDesign(level: Level, number: number): Design {
  const main = mainDesign(level);
  if (number === 0) return level.twin;
  if (number === 1) return main.again && main.again !== level.twin ? main.again : level.twin;
  return main;
}

/** The whole road. Only stage 1 can be played so far. */
export const STAGES = [
  { number: 1, name: 'First steps', about: 'Small problems become classes', levels: 9 },
  { number: 2, name: 'Whole problems', about: 'Snake and ladder, parking lot, library, lift', levels: 12 },
  {
    number: 3,
    name: 'Working code',
    about: 'Splitwise, LRU cache, seat booking, in running Java',
    levels: 10,
  },
  { number: 4, name: 'One tap', about: 'Servers, tables, numbers, cache', levels: 11 },
  { number: 5, name: 'When it goes wrong', about: 'Copies, queues, paying once, dead parts', levels: 12 },
  { number: 6, name: 'Big systems', about: 'Chat, news feed, video, ride sharing', levels: 13 },
  { number: 7, name: 'Interview hall', about: 'Any question, on a clock, with an interviewer', levels: 0 },
];
