import railPlates from '../data/rail-plates.json';
import realisticInk from '../data/realistic-ink.json';
import mappedCorridors from '../data/mapped-corridors.json';
import mapArtwork from '../data/map-artwork.json';
import {
  creditSurfaces,
  creditTraces,
  engraveProject,
  etchSurfaces,
  facadeDetails,
  inkOpenings,
  inkStudies,
  studyPath,
} from './engravedStudies';
import { photoViews } from './photographedStudies';

// Sections and site studies show the documented work when an exterior
// photograph would obscure the contribution or its historic layout.
const engineeringStudies = new Map([
  [
    16,
    {
      reference:
        'https://dspace.njstatelib.org/server/api/core/bitstreams/b3c01600-acfb-4c99-9237-4bdd0e1d2e5c/content#page=19',
      paths: [
        ['face', 'M-33 14C-23 8-18-4-9-9q7-4 20-5l23-2 2 8-22 3Q4-3 0 2t-16 15l-14 5z'],
        ['engraved-side', 'M-30 22l14-5Q-6 11 0 2q5-5 14-7l22-3v3L14-2Q7 0 2 6q-6 9-17 14l-13 5z'],
        ['line', 'M-32 17Q-20 12-11 1T12-11l23-3M-30 21q13-6 21-15T13-7l22-2'],
        [
          'edge-detail',
          'M-24 15l3-3m3-3 3-3m3-3 3-3m4-4 4-2m5-2 4-1m5-1 4-.5m5-.5 4-.5m5-.5 3-.3M-14 15l4-4m6-4 3-4m19-8 4-.6',
        ],
      ],
    },
  ],
  [
    20,
    {
      reference: 'https://www.scalamandreconstruction.com/projects/delta-laguardia-concourse-g',
      paths: [
        ['face', 'M-35 0l44-17 26 7L-9 9z'],
        ['engraved-side', 'M-35 0l26 9L35-10v9L-9 19l-26-8z'],
        ['line', 'M-35 3l26 9L35-7M-35 6l26 9L35-4M-27-3l26 8M-10-10l26 7M7-16l26 7M-20 5l44-18'],
        ['credit-trace', 'M-26 11l11 3 31-12m-29 14L21 2'],
        ['light', 'M-8 1c-4-1-4-3 0-4s8 1 7 2-4 3-7 2zM15-7c-4-1-4-3 0-4s8 1 7 2-4 3-7 2z'],
        ['edge-detail', 'M-34 8l12 4m-10-4 3 1m30 7 7-3m4-2 5-2m4-2 7-3M-7 13l3-1m24-10 9-4'],
      ],
    },
  ],
  [
    39,
    {
      reference: 'https://posillicoinc.com/project/replacement-of-belt-parkway-bridges/',
      paths: [
        ['engraved-side', 'M-30 1l53-15 10 5-55 17zM-23 7l56-16v4L-23 12z'],
        [
          'face',
          'M-31 0l54-16 10 7-55 17zM-19 11l6-2v13l-6 2zM-2 6l6-2v13l-6 2zM15 1l6-2v13l-6 2z',
        ],
        ['line', 'M-27 2l53-16m-50 19 54-16m-46 20 49-14M-18 8l1 13M0 5v12M17 0v11'],
        ['edge-detail', 'M-27 1l7 4m4-7 7 4m4-7 7 4m4-7 7 4m4-7 7 4m-45 14 3-1m14-3 3-1m14-3 3-1'],
      ],
    },
  ],
  [
    44,
    {
      reference:
        'https://www.dot.ny.gov/main/business-center/designbuildproject50/repository/Record%20Plans_VWE%2048-04_BIN%201055670_1055699.pdf',
      paths: [
        ['face', 'M-33 17l17-13Q3-7 14-15l10-6 10 6L22-6Q4 5-6 12l-14 13z'],
        ['line', 'M-29 19l16-13Q5-5 18-14l9-5m-48 42L-7 11Q9 0 23-11l7-5M-30 18l15-12M17-16l8-5'],
        ['credit-trace', 'M-25 21l16-13Q8-2 20-13l8-5'],
        [
          'edge-detail',
          'M-32 14l5-4m-3 2 4-5m-2 4 5-5m9-5 8-4m-6 2 5-4m-1 2 7-4M-19 25l8-4m-4 3 7-4m10-5 7-4m-3 1 5-3m5-3 5-4',
        ],
      ],
    },
  ],
  [
    49,
    {
      reference: 'https://findingaids.library.nyu.edu/nyhs/pr080_clarke_rapuano/',
      paths: [
        ['engraved-side', 'M15 2v-28l18 6V7zM-33 4v-24l15-5v26z'],
        ['face', 'M-18 1v-26l8 3V2zM8 4V-23l7-3V2z'],
        [
          'line',
          'M-29-18l7-2m-7 7 7-2m-7 7 7-2m41-13 11 3m-11 1 11 3m-11 1 11 3m-11 1 11 3M-33 12Q-20 2 3 4t30 7M-30 16Q-10 25 12 22t21-10',
        ],
        ['credit-trace', 'M-24 15q6-6 22-7t28 4q-6 5-21 6t-29-3z'],
        ['edge-detail', 'M-23 19l3 1m5 2 4 1m8 1 6 .2m7-.3 6-1m6-1 4-2m-55-8 6-2m42-1 8 2'],
      ],
    },
  ],
  [
    54,
    {
      reference:
        'https://parks.ny.gov/sites/default/files/2026-06/Public%20Housing%20in%20New%20York%20City%201934%20to%201973%20MPDF.pdf#page=173',
      paths: [
        ['engraved-side', 'M-29-17l22-5 6 3v23l-6 3-22 3zM10-13l18-3 5 4v19l-5 3-18 3z'],
        ['face', 'M-29-17l22-5v29l-22 3zM10-13l18-3v26l-18 3z'],
        [
          'line',
          'M-27-13l18-4m-18 8 18-4m-18 8 18-4m-18 8 18-4m-18 8 18-4M13-9l12-2m-12 6 12-2m-12 6 12-2m-12 6 12-2',
        ],
        ['credit-trace', 'M-31 14q16-5 23-2 9 4 16 5t24-3M-22 24q11-6 22-6m2 0 10-.4'],
        [
          'edge-detail',
          'M-22 11q-4 3-1 5 4 2 7-2-2-4-6-3zM21 17q-3 4 1 5 4 1 6-3-3-3-7-2zM-17 20l4-2m13-4 4 1m9-1 5-1',
        ],
      ],
    },
  ],
  [
    139,
    {
      reference: 'https://digitalarchives.queenslibrary.org/nodes/view/946',
      paths: [
        ['face', 'M-35 12l45-34 25 11L-9 23z'],
        ['line', 'M-30 13L14-20M-22 17l44-33M-13 21l44-33M-24 5l26 11m-15-19 26 11m-15-19 26 11'],
        ['credit-trace', 'M-16 9l29-22m-27 25 30-23m-33 19 5 3m24-25 6 3'],
        ['light', 'M-4 3q3-5 9-4t3 4Q4 7-1 7t-3-4z'],
        [
          'edge-detail',
          'M-29 13l4 2m3-6 5 2m3-10 4 2m5-9 2 1m8-6 3 1m6 8 4 2m-9 3 4 2m-9 2 3 1m-7 3 4 2',
        ],
      ],
    },
  ],
  [
    140,
    {
      reference:
        'https://parks.ny.gov/sites/default/files/2026-06/Public%20Housing%20in%20New%20York%20City%201934%20to%201973%20MPDF.pdf#page=222',
      paths: [
        ['engraved-side', 'M-32 4l31-23 6 3V2L-27 17l-5-3zM0-3l26-14 6 3V2L6 16 0 12z'],
        ['face', 'M-32 4l31-23V-2l-31 16zM0-3l26-14V1L0 12z'],
        [
          'line',
          'M-29 6l25-18m-25 23 25-16M4-1l19-11m-19 15 19-10M-24 3v7m6-12v8m6-13v9m6-14v9M8-3v10m5-14v10m5-13v10',
        ],
        ['credit-trace', 'M-26 18l8 4q5 2 12-2l36-16M-22 17l5 2q6 2 11-1l6-3'],
        [
          'edge-detail',
          'M-17 16q-1-3 1-4t4 1q0 2-2 3t-3 0zm31-7q1-3 4-4t3 2q-1 2-4 3t-3-1zM-8 16l4-1m26-8 5-3',
        ],
      ],
    },
  ],
  [
    174,
    {
      reference: 'https://www.fultonmgpsite.com/',
      paths: [
        ['face', 'M-35 2L25-17l10 5L-25 7z'],
        ['engraved-side', 'M-25 7l60-19v10l-60 22z'],
        ['line', 'M-35 2v8l10 10M-32 4l7 3 58-19M-25 10L35-9M-23 17L33-4'],
        ['credit-trace', 'M-24 9l59-19'],
        [
          'edge-detail',
          'M-22 7v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11m3-12v11',
        ],
        ['line', 'M-11 12l-8 9m24-14-8 9m24-14-8 9m21-14-8 9'],
      ],
    },
  ],
]);

// Small ink studies for dated additions and restoration packages.
const phaseStudies = new Map([
  [
    181,
    {
      paths: [
        ['engraved-side', 'M-19-10 3-21 21-14 21 14 4 20-19 13z'],
        ['face', 'M-19-10 4-3V20l-23-7zM4-3l17-11v28L4 20z'],
        ['light', 'M-20-12 3-23 22-16 4-5z'],
        [
          'line',
          'M-16-7v20m5-19v21m6-19v21m5-20v21M8-5v23m5-26v23m5-26v24M-19-4 4 2l17-10M-19 2 4 8 21-2M-19 8l23 6 17-10',
        ],
        ['edge-detail', 'M-21 14l25 8 19-7M-18-9 4-2l16-10M-15-7l5 3m-2-2 5 3m17 4 3-4m1 6 3-4'],
      ],
    },
  ],
  [
    182,
    {
      paths: [
        ['engraved-side', 'M4-14 21-7v21L4 19z'],
        ['face', 'M-15 16V-5l9-11 10 2 5 9v22z'],
        ['light', 'M-18-5l11-14 11 2L13-5l-4 1-8-10-6-1-9 10z'],
        ['line', 'M-8 15V5q2-6 5-6t5 6v10M13-1l5 2v6l-5-1zM-12 11l3-1m-3 3 2 1m13-4 4 1m-4 3 4 1'],
        ['edge-detail', 'M-16 16l21 3 17-5m-36 5 20 3 16-5m-34-23 1-3m12-6 3 4m9 21 6-2'],
      ],
    },
  ],
  [
    183,
    {
      paths: [
        ['face', 'M-1-22h3v9h8v3H2V9h-3v-19h-9v-3h9z'],
        ['engraved-side', 'M2-22l2 1v7l7 1v3l-9 1V9l-2 1V-9l-9-1v-2h8z'],
        ['face', 'M-6 10 5 9l4 5v4H-9v-4z'],
        ['line', 'M-8 14h16M-.5-15v5m2 1V7m-2 5 1-1m-6 6 2-2m1 2 1-2m6 2 1-2'],
        ['edge-detail', 'M-10 19H10m-18-1 2-2m7-2 2-2m2 5 3-3'],
      ],
    },
  ],
  [
    184,
    {
      paths: [
        ['engraved-side', 'M-17-20 19-23l6 4V15l-6 5-36-2z'],
        ['face', 'M-17-20l36-3v43l-36-2z'],
        ['light', 'M-13-17l28-2v25l-28-1zM-10 8h22v11h-22z'],
        [
          'line',
          'M-13-13l28-1m-28 6 28-.6m-28 5h28m-28 4 28 .5M-9-17V5m5-22V5m5-22V5m5-23V5m5-23V5M-12 7l26 .5M1 9v10',
        ],
        ['credit-trace', 'M-9-2l4-3 3-5 3-1 1-3 4-1 2 4-1 3-3 2-1 5m-6-3 3-2 1-4m4 6 3 2 4-1'],
        ['edge-detail', 'M-17-17l3-1m-4 20h3m32-10 1-7m-4 26h4'],
      ],
    },
  ],
  [
    185,
    {
      paths: [
        ['face', 'M-5 3q-2-1-2-4v-6l3-4 4-2 5 2 2 3-1 7-3 4 7 3 1 4-24 0 2-4z'],
        ['engraved-side', 'M-12 10h24l-1 5-22 1z'],
        ['light', 'M-10 16h22v4h-23z'],
        ['line', 'M-4-7l3-1 3 1m-1 1 .3 3 2 .6m-4 2q2 1 4 0M-5 4l5 4 5-5M-8 10h17'],
        ['edge-detail', 'M-8 7l4-3m9 1 4 4m-19 7h18m-16 2h14'],
      ],
    },
  ],
  [
    186,
    {
      paths: [
        ['engraved-side', 'M10-8 28-2v13l-18 8z'],
        ['face', 'M-28-5l38-8v32l-38-5z'],
        ['light', 'M-29-8l39-8 19 11v4L10-11l-39 7zM-23 2l11-2-1 9-11-1zM-7 0l11-2v11l-11-1z'],
        [
          'line',
          'M-26 11l6-1 5 2 6-2 5 3 5-1 7 1M-26 13l5 1 7-1 6 3 6-1 6 2 5-1M-20 3v5m15-6v6M-23 4h10m6-1 10-1',
        ],
        [
          'edge-detail',
          'M-26-1l5-2 6 1 4-2 7 .6 8-2m-17 13 3-3m15 7 1-2m7-1 6-3m1 4 6-3M11-9l16 9',
        ],
      ],
    },
  ],
]);

const corridorKinds = new Map(
  [
    ['road', [16, 36, 39, 44, 170]],
    ['rail', [13, 17, 166]],
    ['bridge', [3, 14, 24, 26, 57, 121, 162]],
    ['tunnel', [60, 63]],
    ['waterfront', [158, 174, 217]],
    ['civil', [11, 20, 32, 149, 169, 201, 208, 216]],
    ['landscape', [137]],
    ['art', [1, 8, 122, 144, 161]],
  ].flatMap(([kind, ids]) => ids.map((id) => [id, kind])),
);

const projectKind = (project) =>
  corridorKinds.get(project.id) ??
  (project.focus === 'landscape' || project.study.profile === 'park'
    ? 'landscape'
    : project.study.profile === 'relief'
      ? 'art'
      : 'building');

// NYC Street Centerline carriageways and MTA AirTrain guideways in atlas coordinates.
const routePath = (lines) =>
  lines.map((points) => `M${points.map((point) => point.join(' ')).join('L')}`).join('');
function corridorDrawing(project) {
  const record = mappedCorridors[project.id];
  const d = routePath(record.lines);
  const ink =
    projectKind(project) === 'rail'
      ? ['airtrain-track', 'airtrain-gap']
      : ['road-edge', 'road-surface'];
  const paths = ink.map((kind) => studyPath(kind, d));
  if (record.promenade) paths.push(studyPath('promenade-line', routePath(record.promenade)));

  const points = [...record.lines, ...(record.promenade ?? [])].flat();
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const left = Math.min(...xs),
    right = Math.max(...xs);
  const top = Math.min(...ys),
    bottom = Math.max(...ys);
  const scale = Math.min(80 / (right - left), 68 / (bottom - top));
  return `<g transform="scale(${scale}) translate(${-(left + right) / 2} ${-(top + bottom) / 2})">${paths.join('')}</g>`;
}

function paintInk([width, height, path]) {
  const href = `${import.meta.env.BASE_URL}${path}`;
  return `<image class="realist-ink" href="${href}" x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}"/>`;
}

function contributionDrawing(project) {
  const paintedStudy = realisticInk[project.id];
  if (paintedStudy) return paintInk(paintedStudy);
  if (mappedCorridors[project.id]) return corridorDrawing(project);
  const network = railPlates[project.name];
  if (network) return network.art;
  const photoView = photoViews.get(project.id);
  if (photoView) return photoView;
  const engineering = phaseStudies.get(project.id) ?? engineeringStudies.get(project.id);
  if (engineering)
    return etchSurfaces(engineering.paths.map(([kind, d]) => studyPath(kind, d)).join(''));

  const artwork = facadeDetails(
    inkOpenings(engraveProject(project), project.features),
    project.features,
  );
  const trace = creditTraces.get(project.name);
  if (trace && !inkStudies.has(project.id))
    return etchSurfaces(artwork) + studyPath('credit-trace', trace);

  const available = Array.from(artwork.matchAll(/\bclass="([\w-]+)"/g), (match) => match[1]);
  const selected =
    creditSurfaces[project.focus].find((className) => available.includes(className)) ??
    available.find((className) =>
      ['face', 'light', 'shade', 'line', 'engraved-side'].includes(className),
    );
  const type = ['plan-line', 'line', 'scratch', 'edge-detail', 'deck'].includes(selected)
    ? 'credit-line'
    : 'credit-surface';
  const original = `class="${selected}"`;
  const drawing = etchSurfaces(artwork);
  return drawing.replaceAll(original, `class="${selected} ${type}"`);
}

// Each crossing starts and ends at the mapped approaches. Draw elevations
// in deck coordinates so they scale uniformly as one bridge across the river.
const bridgeSections = new Map([
  [14, { height: 25, tower: 'portal', deck: 5, pier: 23 }],
  [24, { height: 22, tower: 'portal', deck: 2.6, pier: 22 }],
  [57, { height: 26, tower: 'granite', deck: 3.2, pier: 26, stays: true }],
  [121, { height: 23, tower: 'braced', deck: 3.2, pier: 22 }],
  [162, { height: 24, tower: 'lattice', deck: 4.1, pier: 24 }],
]);

function bridgeElevation(section, throughTruss) {
  const { height, tower, deck, pier, stays } = section;
  const path = studyPath;
  if (throughTruss) {
    const panels = Array.from({ length: 10 }, (_, index) => {
      const x = index * 10;
      return `M${x} 0l10-11v11M${x} -11l10 11`;
    }).join('');
    return (
      path('bridge-truss', 'M0 2V-9L7-13h86l7 4V2z') +
      path('bridge-fine', panels) +
      path('bridge-edge', 'M0 0h100M10 2v7m80-7v7')
    );
  }
  const right = 100 - pier;
  const truss = Array.from({ length: 20 }, (_, index) => {
    const x = index * 5;
    return `M${x} ${deck}l5-${deck}v${deck}`;
  }).join('');
  const suspended = [];
  const crown = (x) => -2 - height * ((x - 50) / (50 - pier)) ** 2 * 0.88;
  for (let x = 5; x < 100; x += 4) {
    const y =
      x < pier
        ? -height * (x / pier) ** 2
        : x > right
          ? -height * ((100 - x) / pier) ** 2
          : crown(x);
    if (Math.abs(x - pier) > 2 && Math.abs(x - right) > 2)
      suspended.push(`M${x} ${y.toFixed(2)}V-.6`);
  }
  const cable = `M0 -1Q${pier * 0.47} -4 ${pier} ${-height}Q50 ${height - 3.7} ${right} ${-height}Q${100 - pier * 0.47} -4 100 -1`;
  const anchorage = path('bridge-tower', 'M0 0h6v5H0zm94 0h6v5h-6z');
  const ends = [pier, right]
    .map((x) => {
      if (tower === 'granite') {
        return (
          '<g transform="translate(' +
          x +
          ' 0)">' +
          path('bridge-tower', `M-6 8V-21h.8v-4H5.2v4H6V8zM-3.6 8V-6q0-8 3.6-12 3.6 4 3.6 12V8z`) +
          path(
            'bridge-fine',
            'M-5.6-22h11m-11 2h11M-5.8-4h2m7.5 0h2m-11.5 4h2m7.5 0h2m-11.5 4h2m7.5 0h2',
          ) +
          '</g>'
        );
      }
      const upper = -height - 1;
      const structure = path('bridge-tower', `M-4.6 8V${upper}H4.6V8H2.2V${upper + 7}h-4.4V8z`);
      const braces =
        tower === 'lattice' || tower === 'braced'
          ? path(
              'bridge-fine',
              `M-2.2 ${upper + 7}l4.4 5.3-4.4 5.3 4.4 5.3-4.4 5.3M-2.2 ${upper + 7}h4.4m-4.4 10.6h4.4`,
            )
          : path(
              'bridge-fine',
              `M-3.4 ${upper + 1}v${height + 7}m6.8-${height + 7}v${height + 7}M-2.2 -2h4.4`,
            );
      return `<g transform="translate(${x} 0)">${structure}${braces}</g>`;
    })
    .join('');
  const diagonalStays = stays
    ? path(
        'bridge-fine',
        `M${pier} -23L7 0M${pier} -21L14 0M${pier} -23L44 0M${pier} -20L37 0M${right} -23L56 0M${right} -20L63 0M${right} -23L93 0M${right} -21L86 0`,
      )
    : '';
  return (
    path('bridge-fine', suspended.join('')) +
    path('bridge-ink', cable) +
    diagonalStays +
    path('bridge-truss', `M0 0h100v${deck}H0z`) +
    path('bridge-fine', truss) +
    ends +
    anchorage +
    path('bridge-edge', 'M0 0h100')
  );
}

export function projectIllustration(project) {
  const { id } = project;
  const ink = mapArtwork[id]?.ink ?? realisticInk[id];
  const section = bridgeSections.get(id);
  const viewBox = ink
    ? `${-ink[0] / 2 - 2} ${-ink[1] / 2 - 2} ${ink[0] + 4} ${ink[1] + 4}`
    : '-47 -45 94 81';

  const artwork = mapArtwork[id]
    ? paintInk(ink)
    : section && !ink
      ? `<g class="bridge-span" transform="translate(-40 5) scale(.8)">${bridgeElevation(section, false)}</g>`
      : contributionDrawing(project);

  return { viewBox, artwork };
}
