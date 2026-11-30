import { useEffect, useMemo, useState } from 'react';
import CityMap from './components/CityMap';
import ProjectPhotoComparison from './components/ProjectPhotoComparison';
import { StoryOpening, StoryTour, StoryEnding } from './components/AtlasStory';
import type { Project } from './types';
import { activeInDecade, accumulatedByDecade, timelineYear } from './lib/projectTimeline';

const projects = window.PROJECTS_DATA;
const undatedProjects = projects.filter((project) => timelineYear(project) === null);
type TimeMode = 'cumulative' | 'decade';

export default function App() {
  const [selectedDecade, setSelectedDecade] = useState(2020);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [timeMode, setTimeMode] = useState<TimeMode>('cumulative');
  const [isPlaying, setIsPlaying] = useState(false);
  const cumulativeProjects = useMemo(
    () => projects.filter((project) => accumulatedByDecade(project, selectedDecade)),
    [selectedDecade],
  );
  const decadeProjects = useMemo(
    () => projects.filter((project) => activeInDecade(project, selectedDecade)),
    [selectedDecade],
  );
  // Undated contributions appear only in the latest cumulative overview.
  const visibleProjects = timeMode === 'cumulative'
    ? [...cumulativeProjects, ...(selectedDecade === 2020 ? undatedProjects : [])]
    : decadeProjects;
  const decadeEndYear = Math.min(2020, selectedDecade + 9);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setSelectedDecade((current) => {
        if (current >= 2020) {
          setIsPlaying(false);
          return 2020;
        }
        return current + 10;
      });
    }, 1250);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  function openProject(project: Project) {
    setIsPlaying(false);
    setSelectedProject(project);
  }

  function changeDecade(next: number) {
    setIsPlaying(false);
    setSelectedDecade(Math.max(1880, Math.min(2020, next)));
  }

  return (
    <main className="atlas-story">
      <StoryOpening projects={projects} />
      <StoryTour projects={projects} />
      <section className="story-chapter story-explore" aria-labelledby="full-atlas">
        <div className="story-section-heading">
          <p className="story-kicker">The five boroughs</p>
          <h2 id="full-atlas" tabIndex={-1}>Explore the full atlas</h2>
          <p>Choose a project to see its record, or move through the decades to see when documented work took place.</p>
        </div>
        <div className="app-shell is-city-atlas story-atlas-frame">
          <CityMap projects={visibleProjects} decade={selectedDecade} onSelect={openProject} />

          <section className="timeline-panel">
            <div className="timeline-summary"><span>City at decade end</span><strong>{selectedDecade}s</strong></div>
            <div className="playback-controls">
              <button type="button" onClick={() => changeDecade(selectedDecade - 10)} disabled={selectedDecade === 1880}>Previous</button>
              <button className="play-button" type="button" onClick={() => {
                if (!isPlaying && selectedDecade === 2020) setSelectedDecade(1880);
                setIsPlaying((playing) => !playing);
              }}>{isPlaying ? 'Pause' : 'Play decades'}</button>
              <button type="button" onClick={() => changeDecade(selectedDecade + 10)} disabled={selectedDecade === 2020}>Next</button>
            </div>
            <input
              aria-label="Latest decade visible"
              type="range"
              min="1880"
              max="2020"
              step="10"
              value={selectedDecade}
              onChange={(event) => changeDecade(Number(event.target.value))}
            />
            <div className="timeline-labels"><span>1880</span><span>{cumulativeProjects.length} dated projects by {decadeEndYear}{selectedDecade === 2020 && timeMode === 'cumulative' ? ` + ${undatedProjects.length} undated` : ''}</span><span>2020</span></div>
            <div className="time-mode" aria-label="Timeline display mode">
              <button className={timeMode === 'cumulative' ? 'active' : ''} type="button" onClick={() => setTimeMode('cumulative')}>Accumulation</button>
              <button className={timeMode === 'decade' ? 'active' : ''} type="button" onClick={() => setTimeMode('decade')}>Contributions this decade</button>
            </div>
          </section>
        </div>
      </section>
      <StoryEnding />

      {selectedProject && <ProjectPhotoComparison key={selectedProject.id} project={selectedProject}
        onClose={() => setSelectedProject(null)} />}
    </main>
  );
}
