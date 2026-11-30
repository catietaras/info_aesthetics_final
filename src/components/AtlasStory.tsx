import { useEffect, useRef, useState } from 'react';
import type { Project } from '../types';
import { timelineYear } from '../lib/projectTimeline';
import { publicAsset } from '../lib/publicAsset';
import { ProjectPhotoTimeline } from './ProjectPhotoComparison';

const geography = window.NYC_BOROUGH_MAP;
const boroughs = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'];
const periods = [[1880, 1909], [1910, 1939], [1940, 1969], [1970, 1999], [2000, 2020]];
const laborSource = 'https://www.loc.gov/classroom-materials/immigration/italian/tenements-and-toil/';
const arrivalsSource = 'https://www.loc.gov/classroom-materials/immigration/italian/the-great-arrival/';
const archPhoto = 'https://www.loc.gov/item/2016808162/';

const arrivals = [
  { label: '1880s', value: 300_000, display: '≈300,000' },
  { label: '1890s', value: 600_000, display: '≈600,000' },
  { label: '1900s', value: 2_000_000, display: '2 million+' },
];
const audience = [
  { label: 'Empire State Building Observatory', value: 2_300_000, display: '2.3M',
    source: 'https://www.sec.gov/Archives/edgar/data/1541401/000154140126000008/esrt-20251231.htm', sourceLabel: 'Observatory visits' },
  { label: 'Citi Field · Mets home games', value: 3_182_057, display: '3.18M',
    source: 'https://www.mlb.com/mets/press-release/new-york-mets-set-single-season-attendance-record-at-citi-field', sourceLabel: 'Mets home attendance' },
];
const stops = [
  { id: 'washington-square-arch', projectId: 'NYC117', name: 'Washington Square Arch', shortName: 'Washington Square', location: 'Greenwich Village, Manhattan', period: '1895–1918',
    headline: 'Carving the city’s marble',
    text: 'The Piccirilli Brothers’ Bronx workshop carved ornament for the permanent arch, dedicated in 1895. The same workshop later carved the Washington statues installed in 1916 and 1918.' },
  { id: 'brooklyn-museum', projectId: 'NYC034', name: 'Brooklyn Museum', shortName: 'Brooklyn Museum', location: 'Eastern Parkway, Brooklyn', period: '1909',
    headline: 'The same workshop, another borough',
    text: 'The Piccirilli workshop also worked on the museum’s façade sculptures. Attilio Piccirilli modeled figures for the series, and the workshop enlarged and carved work for the façade. The statues were installed in 1909.' },
  { id: 'citi-field', projectId: 'NYC077', name: 'Citi Field', shortName: 'Citi Field', location: 'Flushing, Queens', period: '2009',
    headline: 'Pouring concrete for a new ballpark',
    text: 'Ruttura & Sons placed concrete during construction of the Mets’ new ballpark. The photographs track the site as Citi Field went up beside Shea Stadium, then stood on its own after Shea was demolished.' },
  { id: 'verrazzano-narrows-bridge', projectId: 'NYC049', name: 'Verrazzano–Narrows Bridge', shortName: 'The Verrazzano', location: 'Brooklyn and Staten Island', period: '2017',
    headline: 'Replacing a roadway over the Narrows',
    text: 'The bridge had already been carrying traffic for decades when Tutor Perini Civil took on the upper deck replacement. The 2017 work renewed the roadway on the existing crossing.' },
  { id: 'one-vanderbilt', projectId: 'NYC030', name: 'One Vanderbilt', shortName: 'One Vanderbilt', location: 'Midtown, Manhattan', period: '2017–2020',
    headline: 'Building beneath a new tower',
    text: 'John Civetta & Sons worked on excavation, foundations, and transit structures beside Grand Central. A 2017 concrete pour documents the work below street level. The tower opened in 2020.' },
];

type BarRow = { label: string; value: number; display?: string; borough?: string };

function BarChart({ rows, name }: { rows: BarRow[]; name: string }) {
  const maximum = Math.max(1, ...rows.map(row => row.value));
  return <ul className="story-bars" aria-label={name}>
    {rows.map(row => <li key={row.label}>
      <span className="story-bar-label">{row.label}</span>
      <span className="story-bar-track" data-borough={row.borough} aria-hidden="true">
        <i style={{ width: (100 * row.value / maximum) + '%' }} />
      </span>
      <strong>{row.display ?? row.value}</strong>
    </li>)}
  </ul>;
}

export function StoryOpening({ projects }: { projects: Project[] }) {
  const introRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const intro = introRef.current;
    const cover = coverRef.current;
    if (!intro || !cover) return;

    let frame = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function fadeAt(progress: number, start: number, end: number) {
      const step = Math.min(1, Math.max(0, (progress - start) / (end - start)));
      return 1 - step * step * (3 - 2 * step);
    }
    function update() {
      frame = 0;
      if (!intro || !cover) return;
      const progress = reducedMotion.matches ? 0 : -intro.getBoundingClientRect().top / cover.offsetHeight;
      intro.style.setProperty('--cover-photo-opacity', String(fadeAt(progress, .49, .93)));
      intro.style.setProperty('--cover-copy-opacity', String(fadeAt(progress, .36, .72)));
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reducedMotion.addEventListener('change', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedMotion.removeEventListener('change', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const boroughCounts = boroughs.map(borough => ({
    label: borough, borough, value: projects.filter(project => project.borough === borough).length,
  }));
  const generationCounts = periods.map(([start, end]) => ({
    label: start + '–' + end,
    value: projects.filter(project => {
      const year = timelineYear(project);
      return year !== null && year >= start && year <= end;
    }).length,
  }));

  return <>
    <div id="top" className="story-intro" ref={introRef}>
      <div className="story-hero-photo">
        <img src={publicAsset('/assets/archive/washington-arch-1901.jpg')} alt="Washington Square Arch in 1901, as seen from Fifth Avenue"
          aria-describedby="cover-credit" fetchPriority="high" />
      </div>
      <div className="story-cover" ref={coverRef}>
        <header className="story-masthead">
          <a href="#top" className="story-name">Built by Hand</a>
          <span>New York City · 1880–2020</span>
          <a href="#full-atlas">Skip to full atlas</a>
        </header>
        <section className="story-hero" aria-labelledby="story-title">
          <div className="story-hero-copy">
            <p className="story-kicker">Italian American building histories</p>
            <h1 id="story-title">How Italian Americans Built New York City</h1>
            <p className="story-deck">Follow the work of immigrant laborers, craftspeople, and family firms across a century of building in New York.</p>
            <a className="story-text-link" href="#the-data">Continue to the story</a>
          </div>
          <p id="cover-credit" className="story-hero-credit">Washington Square Arch, 1901 · <a href={archPhoto}>Library of Congress</a></p>
        </section>
      </div>
      <div className="story-workforce">
        <section className="story-chapter story-data" aria-labelledby="the-data">
          <div className="story-section-heading">
            <p className="story-kicker">The workforce</p>
            <h2 id="the-data" tabIndex={-1}>Who came to build?</h2>
          </div>
          <div className="story-data-grid">
            <div className="story-stat">
              <p className="story-stat-number">Nearly <strong>90%</strong></p>
              <p>of the laborers in New York’s Department of Public Works in 1890 were Italian immigrants.</p>
              <a href={laborSource}>Library of Congress</a>
            </div>
            <figure className="story-figure">
              <h3>Italian arrivals in the United States</h3>
              <BarChart rows={arrivals} name="Approximate Italian arrivals by decade" />
              <figcaption>Arrivals rose sharply around the turn of the century. These are national figures. <a href={arrivalsSource}>Library of Congress</a></figcaption>
            </figure>
          </div>
        </section>
      </div>
    </div>
    <section className="story-chapter story-data" aria-labelledby="project-patterns">
      <div className="story-section-heading">
        <p className="story-kicker">The project records</p>
        <h2 id="project-patterns">Where and when did the work happen?</h2>
        <p>The atlas documents {projects.length} projects across all five boroughs, from carved stone to bridges and modern foundations.</p>
      </div>
      <div className="story-data-grid">
        <figure className="story-figure">
          <h3>Projects in each borough</h3>
          <BarChart rows={boroughCounts} name="Documented projects by borough" />
          <figcaption>Manhattan accounts for the largest share of the projects documented so far.</figcaption>
        </figure>
        <figure className="story-figure">
          <h3>Work across generations</h3>
          <BarChart rows={generationCounts} name="Projects by earliest documented date" />
          <figcaption>Projects are grouped by earliest documented work. Undated contributions are excluded.</figcaption>
        </figure>
      </div>
    </section>
  </>;
}

function TourMap({ stopProjects, activeIndex }: { stopProjects: Array<Project | undefined>; activeIndex: number }) {
  const selectedStop = stops[activeIndex];
  const project = stopProjects[activeIndex];
  return <figure className="story-map-plate">
    <svg viewBox="125 35 660 620" role="img" aria-label={'New York City map highlighting ' + selectedStop.name}>
      <g className="story-map-land">
        {boroughs.map(borough => <path key={borough} data-borough={borough} d={geography.paths[borough]} fillRule="evenodd" />)}
      </g>
      <g aria-hidden="true">
        <polyline className="story-tour-route" points={stopProjects.flatMap(place => place ? [place.x + ',' + place.y] : []).join(' ')} />
        {stopProjects.map((place, index) => place && <circle key={place.id} className="story-route-stop" cx={place.x} cy={place.y}
          r="7" opacity={index === activeIndex ? 0 : 1} />)}
      </g>
      <g className="story-map-labels" aria-hidden="true">
        <text x="341" y="222">Manhattan</text>
        <text x="586" y="121">Bronx</text>
        <text x="655" y="345">Queens</text>
        <text x="520" y="445">Brooklyn</text>
        <text x="245" y="543">Staten Island</text>
        <text x="741" y="95">N</text>
        <path d="M741 112 v22 m-5 -16 5 -6 5 6" />
      </g>
      {project && <g className="story-map-pin" style={{ transform: 'translate(' + project.x + 'px, ' + project.y + 'px)' }} aria-hidden="true">
        <circle className="story-pin-halo" r="16" />
        <circle className="story-pin-dot" r="8" />
      </g>}
    </svg>
    <figcaption><span><b>{activeIndex + 1} / {stops.length}</b> {selectedStop.name}</span><a href={geography.sourceUrl}>Borough outlines · NYC Planning</a></figcaption>
  </figure>;
}

export function StoryTour({ projects }: { projects: Project[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const steps = useRef<Array<HTMLElement | null>>([]);
  const stopProjects = stops.map(stop => projects.find(project => project.id === stop.projectId));

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const readingLine = window.innerHeight * 0.52;
      let index = 0;
      steps.current.forEach((step, position) => {
        if (step && step.getBoundingClientRect().top <= readingLine) index = position;
      });
      setActiveIndex(index);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <section className="story-chapter story-tour" aria-labelledby="the-tour">
    <div className="story-section-heading">
      <p className="story-kicker">The atlas tour</p>
      <h2 id="the-tour">Five places that tell the story</h2>
      <p>Scroll from stop to stop, and use each photo timeline to see how the place changed.</p>
    </div>
    <div className="story-tour-layout">
      <aside className="story-tour-sticky" aria-label="Tour map and stops">
        <TourMap stopProjects={stopProjects} activeIndex={activeIndex} />
        <nav className="story-stop-nav" aria-label="Jump to a tour stop">
          {stops.map((stop, index) => <a key={stop.id} href={'#' + stop.id} aria-label={stop.name}
            aria-current={index === activeIndex ? 'step' : undefined}><span aria-hidden="true">{index + 1}</span>{stop.shortName}</a>)}
        </nav>
      </aside>
      <div className="story-tour-steps">
        {stops.map((stop, index) => {
          const project = stopProjects[index];
          return <article key={stop.id} id={stop.id} ref={element => { steps.current[index] = element; }} className="story-stop" tabIndex={-1}>
            <div className="story-map-mobile"><TourMap stopProjects={stopProjects} activeIndex={index} /></div>
            <p className="story-kicker"><span className="story-stop-number">{String(index + 1).padStart(2, '0')}</span>{stop.period} · {stop.location}</p>
            <h3>{stop.name}</h3>
            <p className="story-stop-headline">{stop.headline}</p>
            <p>{stop.text}</p>
            {project && <ProjectPhotoTimeline project={project} inline />}
            {project && <a className="story-text-link" href={project.sourceUrl.split(' ; ')[0]}>Read the project source</a>}
          </article>;
        })}
      </div>
    </div>
  </section>;
}

export function StoryEnding() {
  return <>
    <section className="story-chapter story-ending" aria-labelledby="today">
      <div className="story-section-heading">
        <p className="story-kicker">The city today</p>
        <h2 id="today">The places people still use</h2>
        <p>Three firms installed terrazzo corridors in the Empire State Building, and Ruttura &amp; Sons placed concrete at Citi Field. Both places drew millions of visits in 2025.</p>
      </div>
      <figure className="story-figure">
        <h3>Attendance at two sites in 2025</h3>
        <BarChart rows={audience} name="2025 observatory visits and Mets home game admissions" />
        <figcaption>The observatory reports visits. The Mets report attendance at home games. These counts describe different activities and may include repeat visitors.</figcaption>
        <ul className="story-source-list" aria-label="Attendance sources">
          {audience.map(row => <li key={row.label}><a href={row.source}>{row.sourceLabel}</a></li>)}
        </ul>
      </figure>
    </section>
    <footer className="story-footer"><span>Built by Hand</span><a href="#top">Back to the beginning</a></footer>
  </>;
}
