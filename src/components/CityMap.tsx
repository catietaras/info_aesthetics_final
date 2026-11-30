import { useState } from 'react';
import type { Project } from '../types';
import { activeInDecade, dateLabel, timelineYear } from '../lib/projectTimeline';
import { publicAsset } from '../lib/publicAsset';
import arterials from '../data/cityArterials.json';

const geography = window.NYC_BOROUGH_MAP;
const boroughs = ['Manhattan', 'Bronx', 'Brooklyn', 'Queens', 'Staten Island'];
const overview = [110, 18, 695, 640];
const labels: Record<string, [number, number]> = {
  Manhattan: [350, 215], Bronx: [584, 106], Brooklyn: [487, 464],
  Queens: [666, 335], 'Staten Island': [250, 530],
};

const decadeFeatures: Record<number, { id: string; title: string; milestone: string; src: string; credit: string }> = {
  1890: { id: 'NYC117', title: 'Washington Square Arch', milestone: 'Marble arch dedicated in 1895', src: '/assets/archive/washington-arch-1901.jpg', credit: 'Photograph: Detroit Publishing Co., 1901' },
  1930: { id: 'NYC015', title: 'George Washington Bridge', milestone: 'Upper deck opened in 1931', src: '/assets/project-timelines/nyc015-1951.webp', credit: 'Photograph: NYC aerial survey, 1951' },
  1970: { id: 'NYC025', title: 'North River treatment plant', milestone: 'Construction documented in 1974', src: '/assets/project-timelines/nyc025-1996.webp', credit: 'Photograph: NYC aerial survey, 1996' },
  2000: { id: 'NYC077', title: 'Citi Field', milestone: 'The new ballpark opened in 2009', src: '/assets/project-timelines/nyc077-2008.webp', credit: 'Photograph: NYC aerial survey, 2008' },
  2010: { id: 'NYC049', title: 'Verrazzano–Narrows Bridge', milestone: 'Upper deck replaced in 2017', src: '/assets/archive/verrazzano-aerial-2018.webp', credit: 'Photograph: NYC aerial survey, 2018' },
  2020: { id: 'NYC030', title: 'One Vanderbilt', milestone: 'The tower opened in 2020', src: '/assets/project-timelines/nyc030-2022.webp', credit: 'Photograph: NYC aerial survey, 2022' },
};

function boundsFor(borough: string) {
  const values = geography.paths[borough].match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  const xs = values.filter((_, i) => i % 2 === 0);
  const ys = values.filter((_, i) => i % 2 !== 0);
  const x = Math.min(...xs), y = Math.min(...ys);
  return [x - 28, y - 28, Math.max(...xs) - x + 56, Math.max(...ys) - y + 56];
}

export default function CityMap({ projects, decade, onSelect }: {
  projects: Project[];
  decade: number;
  onSelect: (project: Project) => void;
}) {
  const [focusedBorough, setFocusedBorough] = useState<string | null>(null);
  const [heatVisible, setHeatVisible] = useState(true);
  const [roadsVisible, setRoadsVisible] = useState(false);
  const counts = Object.fromEntries(boroughs.map(b => [b, projects.filter(p => p.borough === b).length]));
  const view = focusedBorough ? boundsFor(focusedBorough) : overview;
  const visible = focusedBorough ? projects.filter(p => p.borough === focusedBorough) : projects;
  const feature = decadeFeatures[decade];
  const featuredProject = feature && visible.find(project => project.id === feature.id);

  return (
    <section className="city-atlas" aria-label="Flat map of New York City's five boroughs">
      <aside className="city-atlas-key">
        <p className="atlas-eyebrow">New York City</p>
        <h3 className="atlas-decade">{decade}s</h3>
        <p className="atlas-count"><strong>{projects.length}</strong><span>documented projects</span></p>
        {featuredProject && <button type="button" className="atlas-feature" onClick={() => onSelect(featuredProject)}>
          <img src={publicAsset(feature.src)} alt="" />
          <strong>{feature.title}</strong>
          <span>{feature.milestone}</span>
          <small>{feature.credit}</small>
        </button>}
        <label className="atlas-project-picker">Explore a project
          <select value="" onChange={event => { const project = projects.find(p => p.id === event.target.value); if (project) onSelect(project); }}>
            <option value="" disabled>Select a location</option>
            {[...projects].sort((a,b) => a.name.localeCompare(b.name)).map(p => <option key={p.id} value={p.id}>{p.name} · {dateLabel(p)}</option>)}
          </select>
        </label>
        <nav aria-label="Focus a borough">
          {boroughs.map(b => (
            <button key={b} type="button" className={focusedBorough === b ? 'active' : ''}
              aria-pressed={focusedBorough === b}
              onClick={() => setFocusedBorough(focusedBorough === b ? null : b)}>
              <span><i className="atlas-borough-swatch" data-borough={b} aria-hidden="true" />{b}</span><b>{counts[b]}</b>
            </button>
          ))}
        </nav>
        <div className="atlas-layer-controls">
          <button className="atlas-density-toggle" type="button" aria-pressed={heatVisible} onClick={() => setHeatVisible(!heatVisible)}>
            <i className={heatVisible ? 'on' : ''} /> Concentration layer
          </button>
          <button className="atlas-density-toggle" type="button" aria-pressed={roadsVisible} onClick={() => setRoadsVisible(!roadsVisible)}>
            <i className={roadsVisible ? 'on' : ''} /> Present-day roads
          </button>
        </div>
      </aside>

      <div className="city-atlas-map">
        <svg viewBox={view.join(' ')} role="group" aria-label={focusedBorough ? `Map of ${focusedBorough}` : 'NYC borough outlines and project locations'}>
          <defs>
            <clipPath id="nyc-shoreline-clip">{boroughs.map(b => <path key={b} d={geography.paths[b]} fillRule="evenodd" />)}</clipPath>
            <radialGradient id="project-density-wash">
              <stop stopColor="var(--accent)" stopOpacity=".19" />
              <stop offset=".5" stopColor="var(--accent)" stopOpacity=".07" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="atlas-land">
            {boroughs.map(b => <path key={b} d={geography.paths[b]} fillRule="evenodd" data-borough={b}
              className={focusedBorough && focusedBorough !== b ? 'muted' : ''}
              role="button" tabIndex={0} aria-label={`Zoom to ${b}`}
              onClick={() => setFocusedBorough(focusedBorough === b ? null : b)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFocusedBorough(focusedBorough === b ? null : b); } }} />)}
          </g>
          {roadsVisible && <path className="atlas-streets" d={arterials.path} aria-hidden="true" />}
          {heatVisible && <g className="atlas-density" clipPath="url(#nyc-shoreline-clip)" aria-hidden="true">
            {visible.map(p => <circle key={p.id} cx={p.x} cy={p.y} r="29" fill="url(#project-density-wash)" />)}
          </g>}
          <g className="atlas-borough-labels" aria-hidden="true">
            {boroughs.filter(b => !focusedBorough || focusedBorough === b).map(b => {
              const pos = focusedBorough ? geography.labels[b] : labels[b];
              return <g key={b} transform={`translate(${pos[0]} ${pos[1]})`}>
                <text>{b.toUpperCase()}</text>
                <text className="atlas-borough-total" y="17">{counts[b]} PROJECT{counts[b] === 1 ? '' : 'S'}</text>
              </g>;
            })}
            {!focusedBorough && <path d="M390 219 L414 239 L439 258" />}
          </g>
          {!focusedBorough && <g className="atlas-water-labels" aria-hidden="true">
            <text x="170" y="273">Hudson River</text>
            <text className="atlas-water-note" x="170" y="290">Historically, the North River</text>
            <path d="M280 269 L397 249" />
            <text x="654" y="210">East River</text>
            <path d="M644 213 L567 242" />
            <text x="342" y="553">The Narrows</text>
            <path d="M392 536 L386 490" />
            <text x="560" y="565">Lower Bay</text>
            <text x="752" y="78" textAnchor="middle">N</text>
            <path d="M752 122 V89 M747 98 L752 89 L757 98" />
          </g>}
          {featuredProject && !focusedBorough && <g className="atlas-feature-label" aria-hidden="true">
            <text x={featuredProject.x - 20} y={featuredProject.y + 4} textAnchor="end">{feature.title}</text>
            <path d={`M${featuredProject.x - 17} ${featuredProject.y} h10`} />
          </g>}
          <g className="atlas-projects">
            {visible.map(p => <g key={p.id} transform={`translate(${p.x} ${p.y})`}
              className={timelineYear(p) === null ? 'undated' : activeInDecade(p, decade) ? 'current' : ''}
              role="button" tabIndex={0} aria-label={`Explore ${p.name}, ${dateLabel(p)}, ${p.borough}`}
              onClick={() => onSelect(p)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p); } }}>
              <title>{p.name} · {dateLabel(p)}</title>
              <circle className="atlas-project-target" r="4.1" />
              <circle className="atlas-project-dot" r="4.1" />
            </g>)}
          </g>
        </svg>
        {focusedBorough && <button className="atlas-all-boroughs" type="button" onClick={() => setFocusedBorough(null)}>All five boroughs</button>}
        <div className="atlas-symbols" aria-label="Project symbols">
          <span><i /> Earlier project</span>
          <span><i className="new-project" /> Contribution this decade</span>
          {visible.some(p => timelineYear(p) === null) && <span><i className="undated-project" /> Undated contribution</span>}
        </div>
        <div className="atlas-source">
          <a href={geography.sourceUrl} target="_blank" rel="noreferrer">Present-day borough outlines · NYC Planning</a>
          {roadsVisible && <> <span aria-hidden="true"> · </span>
            <a href={arterials.sourceUrl} target="_blank" rel="noreferrer">Major roads</a>
          </>}
        </div>
      </div>
    </section>
  );
}
