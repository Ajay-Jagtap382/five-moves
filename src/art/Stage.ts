// Moves the people and things of one scene, and shows their speech bubbles.
// Level files write small plays with it: `await stage.move('asha', 1, 0)`.
import { P, PINK, BL, ORG, PUR, RED, TEAL, YEL } from './draw';
import type { Pose } from './people';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Thrown when a play is stopped because the player moved on. */
export class Stopped extends Error {}

export class Stage {
  private alive = true;
  private bubble: { el: HTMLDivElement; id: string } | null = null;
  private frame = 0;
  private waiting: (() => void) | null = null;
  private readonly root: HTMLElement;
  /** 1 is normal speed. A test that is run again plays faster. */
  pace = 1;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  /** Keeps the bubble over its speaker. Runs only while there is one. */
  private follow = () => {
    if (!this.bubble) return;
    this.placeBubble();
    this.frame = requestAnimationFrame(this.follow);
  };

  dispose() {
    this.alive = false;
    cancelAnimationFrame(this.frame);
    this.bubble?.el.remove();
    this.waiting?.();
  }

  /** The player tapped the picture: jump to the next moment. */
  skip() {
    this.waiting?.();
  }

  wait(ms: number) {
    return new Promise<void>((resolve, reject) => {
      const done = () => {
        clearTimeout(timer);
        this.waiting = null;
        if (this.alive) resolve();
        else reject(new Stopped());
      };
      const timer = setTimeout(done, (reducedMotion() ? Math.min(ms, 600) : ms) * this.pace);
      this.waiting = done;
    });
  }

  private find(id: string) {
    return this.root.querySelector<SVGGElement>('#' + id);
  }
  private each(ids: string | string[], run: (el: SVGGElement, id: string) => void) {
    for (const id of Array.isArray(ids) ? ids : [ids]) {
      const el = this.find(id);
      if (el) run(el, id);
    }
  }

  show(...ids: string[]) {
    this.each(ids, (el) => (el.style.opacity = '1'));
  }
  hide(...ids: string[]) {
    this.each(ids, (el) => (el.style.opacity = '0'));
  }
  text(id: string, text: string) {
    const el = this.find(id);
    if (el) el.textContent = text;
  }

  /** Moves to a place counted from where the thing was drawn, in tiles. */
  move(id: string, dx: number, dy: number, dz = 0, ms = 700) {
    const el = this.find(id);
    if (!el) return;
    const [ax, ay] = P(0, 0, 0);
    const [bx, by] = P(dx, dy, dz);
    el.style.transitionDuration = `${ms * this.pace}ms`;
    el.style.transform = `translate(${bx - ax}px, ${by - ay}px)`;
    if (!reducedMotion() && dz === 0) this.walk(el, ms * this.pace);
  }

  private walk(el: SVGGElement, ms: number) {
    const steps = Math.max(1, Math.round(ms / 300));
    const timing = { duration: ms / steps, iterations: steps };
    el.querySelectorAll('.bd').forEach((body) =>
      body.animate(
        [
          { transform: 'none' },
          { transform: 'translateY(-3px) rotate(2deg)' },
          { transform: 'none' },
          { transform: 'translateY(-3px) rotate(-2deg)' },
          { transform: 'none' },
        ],
        timing,
      ),
    );
    el.querySelectorAll('.lg').forEach((leg, i) => {
      const side = i ? 2.5 : -2.5;
      leg.animate(
        [
          { transform: 'none' },
          { transform: `translate(${side}px, -2.5px)` },
          { transform: 'none' },
          { transform: `translate(${-side}px, 0)` },
          { transform: 'none' },
        ],
        timing,
      );
    });
  }

  pose(ids: string | string[], pose: Pose) {
    this.each(ids, (el) =>
      el.querySelectorAll<SVGGElement>('.mn').forEach((person) => {
        person.dataset.pose = pose;
        if (pose === 'sad' || pose === 'happy') person.dataset.turn = 'front';
      }),
    );
  }
  turn(ids: string | string[], to: 'front' | 'back') {
    this.each(ids, (el) => el.querySelectorAll<SVGGElement>('.mn').forEach((p) => (p.dataset.turn = to)));
  }

  /** A short shake: someone is disappointed, or a thing took a hit. */
  bump(ids: string | string[]) {
    if (reducedMotion()) return;
    this.each(ids, (el) =>
      el.animate(
        [
          { translate: '0 0' },
          { translate: '5px 0' },
          { translate: '-5px 0' },
          { translate: '3px 0' },
          { translate: '0 0' },
        ],
        {
          duration: 340,
        },
      ),
    );
  }

  /** A speech bubble over a person or a thing. Without text, the bubble goes away. */
  say(id: string, text?: string) {
    this.bubble?.el.remove();
    this.bubble = null;
    if (!text) return;
    const el = document.createElement('div');
    el.className = 'bubble';
    const words = document.createElement('span');
    words.textContent = text;
    el.append(words, document.createElement('i'));
    this.root.append(el);
    this.bubble = { el, id };
    cancelAnimationFrame(this.frame);
    this.follow();
  }

  private placeBubble() {
    if (!this.bubble) return;
    const { el, id } = this.bubble;
    const target = this.find(id);
    if (!target) return;
    const area = this.root.getBoundingClientRect();
    const box = (target.querySelector('.hd') ?? target).getBoundingClientRect();
    const middle = box.left + box.width / 2 - area.left;
    const left = Math.max(8, Math.min(area.width - el.offsetWidth - 8, middle - el.offsetWidth / 2));
    const top = Math.max(6, box.top - area.top - el.offsetHeight - 10);
    el.style.transform = `translate(${left}px, ${top}px)`;
    (el.lastChild as HTMLElement).style.left =
      `${Math.max(12, Math.min(el.offsetWidth - 26, middle - left - 7))}px`;
  }

  /** Small coloured papers when everything passes. */
  cheer(id: string) {
    const svg = this.root.querySelector('svg');
    const target = this.find(id);
    if (!svg || !target || reducedMotion()) return;
    const area = this.root.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2 - area.left;
    const y = box.top - area.top;
    [YEL, TEAL, RED, BL, PINK, YEL, PUR, ORG, TEAL, PINK].forEach((color, i) => {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.background = color;
      this.root.append(bit);
      const angle = (i / 10) * Math.PI * 2;
      const far = 40 + (i % 3) * 14;
      const at = (k: number, drop: number) =>
        `translate(${x + Math.cos(angle) * far * k}px, ${y + drop + Math.sin(angle) * far * 0.7}px) rotate(${i * 50}deg)`;
      bit
        .animate(
          [
            { transform: `translate(${x}px, ${y}px) scale(.4)` },
            { transform: at(1, -20), opacity: 1, offset: 0.55 },
            { transform: at(1.2, 26), opacity: 0 },
          ],
          { duration: 900, easing: 'cubic-bezier(.2,.8,.4,1)' },
        )
        .finished.then(
          () => bit.remove(),
          () => bit.remove(),
        );
    });
  }
}
