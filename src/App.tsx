import { Suspense, lazy } from 'react';
import { findLevel } from './levels';
import { CheckPage } from './pages/CheckPage';
import { JavaPage } from './pages/JavaPage';
import { LevelPage } from './pages/LevelPage';
import { TownPage } from './pages/TownPage';
import { YouPage } from './pages/YouPage';
import { useRoute } from './router';

// The hall comes with a lot of text, so it is loaded when somebody opens its door.
const HallPage = lazy(() => import('./pages/HallPage'));
const RoundPage = lazy(() => import('./pages/RoundPage'));

export function App() {
  const route = useRoute();
  if (route.page === 'java') return <JavaPage />;
  if (route.page === 'you') return <YouPage />;
  if (route.page === 'hall' || route.page === 'round')
    return (
      <Suspense fallback={<main className="page" />}>
        {route.page === 'round' ? <RoundPage key={route.level} id={route.level} /> : <HallPage />}
      </Suspense>
    );
  if (route.page === 'play' || route.page === 'check') {
    const level = findLevel(route.level);
    if (level)
      return route.page === 'play' ? (
        <LevelPage key={level.id} level={level} />
      ) : (
        <CheckPage key={level.id} level={level} />
      );
  }
  return <TownPage />;
}
