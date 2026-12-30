// Small scenes that several levels share.
import type { Stage } from '../art/Stage';
import type { Fail, Play } from '../engine/types';

export const fail = (wave: number, see: string, why: string, play?: Play): Fail => ({ wave, see, why, play });

/** Someone is let down: says it, looks sad, shakes. */
export const upset =
  (id: string, says: string, before?: Play): Play =>
  async (s) => {
    await before?.(s);
    s.say(id, says);
    s.pose(id, 'sad');
    s.bump(id);
    await s.wait(1300);
  };

/** Someone is content. */
export const glad =
  (id: string, says: string, before?: Play): Play =>
  async (s) => {
    await before?.(s);
    s.say(id, says);
    s.pose(id, 'happy');
    await s.wait(1000);
    s.pose(id, 'wait');
    s.say(id);
  };

const TO_COUNTER = [0.95, -1.55] as const;

/** One tea is called, and its owner comes for it. */
export const teaIsCalled =
  (call = 'Token 7!'): Play =>
  async (s: Stage) => {
    s.show('tok');
    s.pose('maker', 'reach');
    s.say('maker', call);
    s.show('cup');
    await s.wait(900);
    s.turn('asha', 'back');
    s.move('asha', ...TO_COUNTER);
    await s.wait(850);
    s.move('cup', 1.03, 0.5, 0.1, 250);
    await s.wait(350);
    s.turn('asha', 'front');
    s.hide('cup');
    s.show('hc');
    s.say('asha', 'That’s mine');
    s.pose('maker', 'wait');
    await s.wait(900);
    s.say('asha');
  };

/** Three people come for the same cup. */
export const threeForOneCup =
  (call: string): Play =>
  async (s) => {
    s.show('tok');
    s.pose('maker', 'reach');
    s.say('maker', call);
    s.show('cup');
    await s.wait(900);
    s.turn(['asha', 'imran', 'meena'], 'back');
    s.move('asha', -1.15, -1.05, 0, 520);
    s.move('imran', -0.35, -0.55, 0, 520);
    s.move('meena', 0.05, -0.45, 0, 520);
    await s.wait(700);
    s.pose(['asha', 'imran', 'meena'], 'sad');
    s.bump(['asha', 'imran', 'meena']);
    s.say('imran', 'But that’s my number!');
    await s.wait(1300);
  };
