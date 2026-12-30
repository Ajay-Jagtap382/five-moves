import { findLevel } from './levels';
import { CheckPage } from './pages/CheckPage';
import { JavaPage } from './pages/JavaPage';
import { LevelPage } from './pages/LevelPage';
import { TownPage } from './pages/TownPage';
import { YouPage } from './pages/YouPage';
import { useRoute } from './router';

export function App() {
  const route = useRoute();
  if (route.page === 'java') return <JavaPage />;
  if (route.page === 'you') return <YouPage />;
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
