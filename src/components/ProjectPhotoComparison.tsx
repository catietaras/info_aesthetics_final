import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { archiveImages, type ArchiveImage } from './ArchivePhotoTimeline';
import type { Project } from '../types';
import { dateLabel } from '../lib/projectTimeline';
import { publicAsset } from '../lib/publicAsset';
import projectPhotoMilestones from '../data/projectPhotoMilestones.json';

const aerialSource = 'https://maps.nyc.gov/tiles/#aerial-photography-tile-layers-xyz';
type PhotoMilestone = ArchiveImage & {
  photoDate?: string;
  stop: string;
  evidence?: { label: string; url: string };
};
type ProjectTimeline = {
  events: { year: number; stop: string; title: string; reading: string }[];
  source?: string;
  photographs?: Record<string, Pick<PhotoMilestone, 'src' | 'credit' | 'license' | 'sourceUrl' | 'photoDate'>>;
};
const projectTimelines = projectPhotoMilestones as Record<string, ProjectTimeline>;

// Keep the forward-facing views in the timeline.
const archMilestones: PhotoMilestone[] = [
  {
    ...archiveImages.find(image => image.year === 1889)!,
    stop: '1889 · Temporary arch',
    reading: 'Look for the ornament along the top. The temporary arch was built of wood and plaster for the 1889 centennial of Washington’s inauguration.',
  },
  {
    ...archiveImages.find(image => image.year === 1901)!,
    stop: '1895 · Marble arch dedicated',
    reading: 'The permanent Tuckahoe marble arch was dedicated in 1895. In this later photograph, the carved panels and deep opening give the monument a different profile.',
  },
  {
    ...archiveImages.find(image => image.year === 2018)!,
    stop: '2004 · Arch restored',
    title: 'The restored marble arch',
    reading: 'The 2018 photograph shows the arch after its 2003–04 restoration. Pedestrians pass under the marble opening, and the stone carving is visible above them.',
    evidence: {
      label: 'See the restored stonework up close',
      url: 'https://commons.wikimedia.org/wiki/File:Closeup_washarch.jpg',
    },
  },
];

const bridgeMilestones: PhotoMilestone[] = [
  {
    year: 1951,
    stop: 'Before the bridge',
    src: '/assets/archive/verrazzano-aerial-1951.webp',
    title: 'The Narrows before construction',
    reading: 'Fort Wadsworth and Fort Hamilton face each other across open water. The bridge would connect these two shores.',
    credit: 'NYC aerial survey',
    license: 'Identical map extent across surveys',
    sourceUrl: aerialSource,
  },
  {
    year: 1996,
    stop: '1964–69 · Bridge opens',
    src: '/assets/archive/verrazzano-aerial-1996.webp',
    title: 'A bridge connects the two shores',
    reading: 'The upper deck opened in 1964 and the lower deck in 1969. The 1996 survey shows the completed crossing and its approaches.',
    credit: 'NYC aerial survey',
    license: 'Identical map extent across surveys',
    sourceUrl: aerialSource,
    evidence: {
      label: 'See the 1964 opening-era photo',
      url: 'https://commons.wikimedia.org/wiki/File:NY_3_VERRAZANONAROWSBRIDGE_FHWA_1964_615.jpg',
    },
  },
  {
    year: 2018,
    stop: '2017 · Upper deck replaced',
    src: '/assets/archive/verrazzano-aerial-2018.webp',
    title: 'A new roadway on the same span',
    reading: 'Tutor Perini Civil completed the upper deck replacement in 2017. The 2018 survey shows the roadway afterward. The steelwork is easier to see in the construction close-up.',
    credit: 'NYC aerial survey',
    license: 'Identical map extent across surveys',
    sourceUrl: aerialSource,
    evidence: {
      label: 'See the 2015 deck work close-up',
      url: 'https://www.flickr.com/photos/mtaphotos/16913181859',
    },
  },
];

const licenseUrls: Record<string, string> = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

function Photo({ image, aerial, inline, lazy, children }: {
  image: PhotoMilestone;
  aerial: boolean;
  inline: boolean;
  lazy: boolean;
  children: ReactNode;
}) {
  const photoDate = image.photoDate ?? String(image.year);
  const source = publicAsset(image.src);
  const Heading = inline ? 'h4' : 'h2';
  return <figure className="comparison-photo">
    <div className="comparison-plate" aria-live="polite">
      <a className="comparison-image" href={source} target="_blank" rel="noreferrer"
        aria-label={`Open full-size photograph: ${image.title}, ${photoDate}`}>
        <img key={source} src={source} alt={`${image.title}, ${photoDate}`} loading={lazy ? 'lazy' : 'eager'} />
      </a>
      <div className="comparison-credit">
        <span>{aerial ? `Aerial photograph · ${photoDate}` : `Photograph · ${photoDate}`}</span>
        <a href={image.sourceUrl} target="_blank" rel="noreferrer">{image.credit}</a>
        {' · '}
        {licenseUrls[image.license]
          ? <a href={licenseUrls[image.license]} target="_blank" rel="noreferrer">{image.license}</a>
          : image.license}
      </div>
    </div>
    <figcaption>
      {inline && children}
      <div className="plate-reading" aria-live="polite">
        <p className="plate-milestone">{image.stop}</p>
        <Heading>{image.title}</Heading>
        <p>{image.reading}</p>
        {image.evidence && <a className="milestone-photo-source" href={image.evidence.url}
          target="_blank" rel="noreferrer">{image.evidence.label}</a>}
      </div>
      {!inline && children}
    </figcaption>
  </figure>;
}

function MilestonePhotoTimeline({ milestones, aerial, label, inline }: {
  milestones: PhotoMilestone[];
  aerial: boolean;
  label: string;
  inline: boolean;
}) {
  const [index, setIndex] = useState(0);
  const sliderId = useId();
  const milestone = milestones[index];

  useEffect(() => {
    if (inline) return;
    for (const item of milestones.slice(1)) {
      const photo = new Image();
      photo.src = publicAsset(item.src);
      void photo.decode().catch(() => undefined);
    }
  }, [inline, milestones]);

  return <section className={inline ? 'milestone-photographs story-photo-timeline' : 'milestone-photographs'} aria-label="Project photographs through time">
    <Photo image={milestone} aerial={aerial} inline={inline} lazy={inline && index === 0}>
      {milestones.length > 1 ? <>
        <label className="milestone-slider-label" htmlFor={sliderId}>{label}</label>
        <input id={sliderId} type="range" min="0" max={milestones.length - 1} step="1"
          value={index} aria-valuetext={milestone.stop}
          onChange={event => setIndex(event.currentTarget.valueAsNumber)} />
        <ol className={`milestone-stops stops-${milestones.length}`} aria-label="Milestones">
          {milestones.map((item, stop) => <li key={item.year} aria-current={stop === index ? 'step' : undefined}>
            {inline ? <button type="button" aria-pressed={stop === index} onClick={() => setIndex(stop)}>{item.stop}</button> : item.stop}
          </li>)}
        </ol>
      </> : <p className="single-photo-milestone">One sourced view is available for this project.</p>}
    </Photo>
  </section>;
}

export function ProjectPhotoTimeline({ project, inline = false }: { project: Project; inline?: boolean }) {
  const isVerrazzano = project.id === 'NYC049';
  const timeline = projectTimelines[project.id];
  const milestones = useMemo(() => {
    if (project.special) return archMilestones;
    if (isVerrazzano) return bridgeMilestones;
    return timeline?.events.map(({ year, stop, title, reading }) => ({
      year, stop, title, reading,
      ...(timeline.photographs?.[year] ?? {
        src: `/assets/project-timelines/${project.id.toLowerCase()}-${year}.webp`,
        credit: 'NYC Office of Technology & Innovation',
        license: timeline.events.length > 1 ? 'Same aerial framing at each stop' : 'Historical aerial survey',
        sourceUrl: aerialSource,
      }),
    })) ?? [];
  }, [project.id, project.special, isVerrazzano, timeline]);

  if (!milestones.length) return <section aria-label="Project record">
    <p>{dateLabel(project)} · {project.category}</p>
    {project.workDetails && <p>{project.workDetails}</p>}
    {project.contributors && <p>{project.contributors}</p>}
  </section>;

  const label = project.special ? 'Explore arch milestones'
    : isVerrazzano ? 'Explore bridge milestones' : 'Explore project milestones';
  return <MilestonePhotoTimeline milestones={milestones} aerial={!project.special && !timeline?.photographs}
    label={inline ? 'Photo milestones' : label} inline={inline} />;
}

export default function ProjectPhotoComparison({ project, onClose }: {
  project: Project;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isVerrazzano = project.id === 'NYC049';
  const timeline = projectTimelines[project.id];
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const source = project.sourceUrl.split(' ; ')[0];
  const title = isVerrazzano ? 'Verrazzano–Narrows Bridge' : project.name;
  const location = project.special ? 'Greenwich Village, Manhattan'
    : isVerrazzano ? 'The Narrows, Brooklyn to Staten Island' : `${project.borough} · ${project.location}`;

  return <dialog ref={dialog} className="photo-comparison" aria-labelledby="comparison-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="comparison-top">
      <button type="button" onClick={onClose} autoFocus>Back to map</button>
      <span>Built by Hand</span>
    </div>
    <header className="comparison-header">
      <div>
        <p>{location}</p>
        <h1 id="comparison-title">{title}</h1>
      </div>
      <svg viewBox="130 38 655 600" role="img" aria-label={`Location: ${location}`}>
        {Object.entries(window.NYC_BOROUGH_MAP.paths).map(([borough, path]) =>
          <path key={borough} d={path} data-borough={borough} fillRule="evenodd" />)}
        <circle cx={project.x} cy={project.y} r="24" />
      </svg>
    </header>
    <ProjectPhotoTimeline project={project} />
    <section className="comparison-work" aria-label="Documented contribution">
      <div>
        {project.special && <>
          <h2>Carving the marble</h2>
          <p>The Piccirilli Brothers carved ornament and statuary for the permanent arch designed by Stanford White.</p>
        </>}
        <div className="milestone-sources">
          <a href={source} target="_blank" rel="noreferrer">Read the project record</a>
          {timeline?.source && <a href={timeline.source} target="_blank" rel="noreferrer">Milestone source</a>}
        </div>
      </div>
    </section>
  </dialog>;
}
