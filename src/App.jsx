import { useEffect, useRef } from 'react';
import { ExperienceMarkup } from './components/ExperienceMarkup';
import { setupAtlas } from './experience/setupAtlas';

export default function App() {
  const experience = useRef(null);

  useEffect(() => {
    setupAtlas(experience.current);
  }, []);

  return (
    <main
      id="bbh-map-time"
      ref={experience}
      aria-labelledby="bbh-map-title"
      data-player-phase="opening"
    >
      <ExperienceMarkup />
    </main>
  );
}

