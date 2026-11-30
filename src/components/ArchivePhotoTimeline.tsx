import { useMemo, useState } from 'react';

export type ArchiveImage = {
  year: number;
  src: string;
  title: string;
  reading: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

export const archiveImages: ArchiveImage[] = [
  {
    year: 1889,
    src: '/assets/archive/washington-arch-1889.jpg',
    title: 'The temporary centennial arch',
    reading: 'Wood-and-plaster construction precedes the permanent monument.',
    credit: 'Unknown American photographer · Zeno.org / Wikimedia Commons',
    license: 'Public domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Amerikanischer_Photograph_um_1889_-_Erster_Washington_Bogen_(Zeno_Fotografie).jpg',
  },
  {
    year: 1901,
    src: '/assets/archive/washington-arch-1901.jpg',
    title: 'The permanent marble arch',
    reading: 'The Stanford White arch is complete; the two principal Washington statues have not yet been installed.',
    credit: 'Detroit Publishing Co. · Library of Congress',
    license: 'No known restrictions',
    sourceUrl: 'https://www.loc.gov/item/2016808162/',
  },
  {
    year: 1941,
    src: '/assets/archive/washington-arch-1941.jpg',
    title: 'Monument within the traffic city',
    reading: 'The completed sculptural façade stands within an active street and park circulation system.',
    credit: 'Edwin Rosskam · Library of Congress FSA/OWI Collection',
    license: 'Public domain',
    sourceUrl: 'https://www.loc.gov/item/2017764828/',
  },
  {
    year: 1967,
    src: '/assets/archive/washington-arch-1967.jpg',
    title: 'After the roadway closure',
    reading: 'A pedestrian civic space begins replacing the former route through the park.',
    credit: 'John Atherton · Wikimedia Commons',
    license: 'CC BY-SA 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:New_York_City,_1967_(987042821).jpg',
  },
  {
    year: 1975,
    src: '/assets/archive/washington-arch-1975.jpg',
    title: 'Arch, plaza and changing skyline',
    reading: 'The pedestrianized park frames the World Trade Center, linking local public space to the changing city skyline.',
    credit: 'HO87875 · Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:World_trade_center_from_washsquare_1975.jpg',
  },
  {
    year: 2005,
    src: '/assets/archive/washington-arch-2005.jpg',
    title: 'Post-restoration stone detail',
    reading: 'A close view records the repaired marble and sculptural surface after the 2003–04 restoration.',
    credit: 'Geographer · Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Closeup_washarch.jpg',
  },
  {
    year: 2018,
    src: '/assets/archive/washington-arch-2018.jpg',
    title: 'The restored arch today',
    reading: 'The monument appears within the realigned fountain plaza and renewed park landscape.',
    credit: 'Nan Palmero · Wikimedia Commons',
    license: 'CC BY 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Washington_Square_Arch_(40430304445).jpg',
  },
];

function closestImageIndex(decade: number) {
  let best = 0;
  let distance = Number.POSITIVE_INFINITY;
  archiveImages.forEach((image, index) => {
    const nextDistance = Math.abs(image.year - (decade + 5));
    if (nextDistance < distance) {
      best = index;
      distance = nextDistance;
    }
  });
  return best;
}

export default function ArchivePhotoTimeline({ decade }: { decade: number }) {
  const suggestedIndex = useMemo(() => closestImageIndex(decade), [decade]);
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const activeIndex = manualIndex ?? suggestedIndex;
  const active = archiveImages[activeIndex];

  return (
    <section className="archive-timeline" aria-labelledby="archive-timeline-heading">
      <div className="archive-heading">
        <div>
          <span id="archive-timeline-heading">Documentary image record</span>
          <strong>{active.year}</strong>
        </div>
        <button type="button" onClick={() => setManualIndex(null)} disabled={manualIndex === null}>
          Follow map decade
        </button>
      </div>

      <figure className="archive-feature">
        <img src={active.src} alt={`${active.title}, ${active.year}`} />
        <figcaption>
          <b>{active.title}</b>
          <a href={active.sourceUrl} target="_blank" rel="noreferrer">{active.credit} · {active.license}</a>
        </figcaption>
      </figure>

      <div className="archive-wall" role="list" aria-label="Available archival photographs">
        {archiveImages.map((image, index) => (
          <button
            type="button"
            role="listitem"
            className={index === activeIndex ? 'active' : ''}
            key={image.year}
            onClick={() => setManualIndex(index)}
            aria-label={`Show verified image from ${image.year}`}
          >
            <img src={image.src} alt="" />
            <span><b>{image.year}</b>{image.title}</span>
          </button>
        ))}
      </div>
      <small>Verified photographs · select any image to enlarge · source and license remain attached to every photograph.</small>
    </section>
  );
}
