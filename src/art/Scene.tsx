import { useEffect, useMemo, useRef } from 'react';
import { Stage } from './Stage';
import { books, lift, plug, shoes, tea } from './scenes';
import { counters, gym } from './scenes-more';
import { board, chess, laundry, parking, post, tools, vending } from './scenes-stage2';
import { cafe, cards, cinema, clinic, gate, kitchen } from './scenes-stage3';
import { net, net2 } from './scenes-stage4';
import { cities, ring, watch } from './scenes-stage5';
import { hall } from './scenes-hall';
import { squares } from './scenes-stage6';

export const PLACES = {
  tea: () => tea(),
  coffee: () => tea(true),
  gym,
  books,
  plug,
  lift,
  counters,
  shoes,
  board,
  vending,
  parking,
  post,
  tools,
  laundry,
  chess,
  cafe,
  cards,
  cinema,
  kitchen,
  gate,
  clinic,
  net,
  net2,
  ring,
  watch,
  cities,
  squares,
  hall,
};
export type Place = keyof typeof PLACES;

interface Props {
  place: Place;
  /** A new number draws the scene afresh. */
  take: number;
  onReady: (stage: Stage) => void;
}

/** The picture on top. React draws it once for each take. After that the Stage moves its parts. */
export function Scene({ place, take, onReady }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const picture = useMemo(() => ({ __html: PLACES[place]() }), [place]);

  useEffect(() => {
    if (!box.current) return;
    // Drawn again from the text, so everything stands where it started.
    box.current.innerHTML = picture.__html;
    const next = new Stage(box.current);
    stage.current = next;
    onReady(next);
    return () => next.dispose();
  }, [picture, take, onReady]);

  return (
    <div className="scene" onClick={() => stage.current?.skip()}>
      <div className="scene-art" ref={box} />
    </div>
  );
}
