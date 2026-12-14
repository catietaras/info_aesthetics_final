// Draw the landmarks with the greatest visual reach individually. All
// other profiles retain their archived-study outlines and annotations.
const engraving = Array.from({ length: 10 }, (_, row) => {
  const y = row * 2.8 - 7;
  return `M-11 ${y}h22m4 0 6-2`;
}).join('');
const glazing = [-20, -14, -8, -2, 4, 10, 16, 22].map((x) => `M${x} 12V2q1-4 4-6`).join('');
const landmarks = new Map([
  [
    'Washington Square Arch',
    '<path class="engraved-side" d="M18-18l6-5v35l-7 5z"/><path class="face" d="M-21-19l6-5h39l-6 5z"/>' +
      '<path class="light" fill-rule="evenodd" d="M-20-19H19V17H6V1a7 7 0 0 0-14 0v16h-12z"/>' +
      '<path class="line" d="M-22-18h44v3h-44zM-19-12h37m-37 2h37M-18 12h9m16 0h10m-35 3h9m16 0h10M-13 9V-3m24 0V9M-10-1a9 9 0 0 1 18 0M-8 2l4-3m-3 8 3-3m9-8 3 4M-18-8h7v4h-7m27-4h7v4h-7"/>' +
      '<path class="scratch" d="M-17-7l4 2m-3-2 1 2m26-2 4 2m-3-2 1 2m-20-23h18"/>',
  ],
  [
    'New York Stock Exchange',
    '<path class="engraved-side" d="M20-10l10-5v25l-9 5-2-20z"/><path class="face" d="M-20-10l9-5 12-5 22 6 7-1-9 7-23-7z"/>' +
      '<path class="shade" d="M-20-7h40v20h-40z"/><path class="light" d="M-24-8l23-9 24 9v2h-47zM-22 10h45v5h-45z"/>' +
      '<path class="face" d="M-19-6h3v16h-3zm7 0h3v16h-3zm7 0h3v16h-3zm7 0h3v16H2zm7 0h3v16H9zm7 0h3v16h-3z"/>' +
      '<path class="line" d="M-20-8l19-7 20 7m-40 21h43m-33-23 2-1 3 1 3-3 3 1 3-1 4 2 4 1M23-4l5-3m-5 8 5-3m-5 8 5-3"/>' +
      '<path class="scratch" d="M-18-5v14m7-14v14m7-14v14m7-14v14m7-14v14m7-14v14"/>',
  ],
  [
    'Empire State Building',
    '<path class="engraved-side" d="M10 17l8-4v-17l-4 1v-9l-5 2v-7l-5 2v-7l-4-4v13l3 7v22z"/>' +
      '<path class="face" d="M-15 19V-2l5-1v-8l5-1v-6l3-1v-6l2-4 2 4v6l3 1v6l5 1v8l4 2v20z"/>' +
      '<path class="light" d="M-15 18h29v5h-29zM-8-6h15v3H-8zM-4-14h8v3h-8z"/>' +
      '<path class="line" d="M0-34v13m-2-5h4M-9 17V-3m5 20v-27m4 27v-28m4 28v-27m5 27V-3m-22 20V2m25 15V2"/>' +
      `<path class="scratch" d="${engraving}M-13 21h24m-23-1h24"/>`,
  ],
  [
    'Guggenheim Museum',
    '<path class="engraved-side" d="M-25 10l9-4 39-2 7 4v6l-8 4-42 1-5-3z"/>' +
      '<path class="light" d="M-27 10l5-4 40-1 11 3-10 4-43 1z"/>' +
      '<path class="face" d="M-13-11c8-4 22-4 31-1 11 4 11 14 3 22-6 4-26 5-32 0-4-4-6-12-2-21z"/>' +
      '<path class="light" d="M-13-11c6-4 22-5 31-2 12 3 11 6 3 8-8 2-24 2-30 0-5-1-7-4-4-6z"/>' +
      '<path class="line" d="M-14-2q15 7 40 0M-13 2q16 7 38 0M-12 6q15 7 35 0M-8-9q10-4 25-2m-9 29v-5m5 5v-5m5 4v-5m5 3v-5"/>',
  ],
  [
    'Steinhardt Conservatory',
    '<path class="engraved-side" d="M-26-2l10-7 8-1 6-9 7-3 11 3 5 7 8 3 4 7v11l-9 6-50 1z"/>' +
      '<path class="face" d="M-26 14V0l7-6 10-1 3-9 7-4 9 3 5 9 9 1 5 6v13z"/>' +
      '<path class="light" d="M-29 13l56-2 5 4-58 3zM-8 1c2-12 6-16 10-16S10-9 12 1z"/>' +
      `<path class="line" d="${glazing}M-8 1h20M2-15V1m-5-12 2 12m8-12L5 1M-25 5h52m-52 4h52m-45-15-6 8m47-9 4 7"/>`,
  ],
  [
    'Verrazzano-Narrows Bridge',
    '<path class="engraved-side" d="M-33 7l66-5v4l-66 6z"/><path class="light" d="M-33 6l66-6 1 3-67 6z"/>' +
      '<path class="face" d="M-23 15V-10l3-4 3 2v26h-2V-9h-2v24zm35-3v-28l3-4 3 2v29h-2v-26h-2v27z"/>' +
      '<path class="line" d="M-33 5q8-3 13-19Q-5 14 15-20q7 15 18 20M-33 3q8-4 11-16Q-8 12 13-19q9 15 19 17m-48-5V5m5-6v6m5-3v3m5-3v2m5-5v6m5-11v10m11-13V2m5-7v7m4-4v3m-50 12 5-1m30-2 5-1"/>',
  ],
  [
    'Original Yankee Stadium',
    '<path class="engraved-side" d="M-29-5v14q8 10 26 11 22 0 32-12V-5z"/>' +
      '<path class="light" fill-rule="evenodd" d="M-30-5C-30-14-15-20 0-20S30-14 30-5 16 10 0 10-30 4-30-5zm10 0C-20 1-9 5 0 5s20-4 20-10S10-14 0-14-20-10-20-5z"/>' +
      '<path class="face" d="M-19-5q0-9 19-9 19 0 19 9T0 4q-19 0-19-9z"/><path class="line" d="M-27-6q3-10 26-12 21 0 28 11M-28-1q8 8 28 9Q20 8 28-2M0-9l7 4L0 0l-7-5zm0-3v3m-26 12v7m5-3v7m6-3v6m7-4v6m8-6v7m8-8v6m7-8v6m7-10v6m5-10v5"/>',
  ],
]);

export const studyPath = (kind, d) => `<path class="${kind}" d="${d}"/>`;

// Named studies use the atlas's archived project views where the major
// architectural features can be distinguished.
const studySections = new Map([
  [
    'Brooklyn Museum',
    [
      ['engraved-side', 'M-28-7l12-10h34l13 9v19l-8 5h-45z'],
      ['light', 'M-28-7l12-10h13l-7 6h24l7-6h-3l13 9-8 5z'],
      ['face', 'M-29-4h58v16h-58zM-12-8l12-6 12 6v4h-24z'],
      ['shade', 'M-9-4h18v15H-9zM-25 0h11v5h-11zM14 0h11v5H14z'],
      [
        'light',
        'M-11-4h2v14h-2zm6 0h2v14h-2zm6 0h2v14H1zm6 0h2v14H7zM-28 10h56v3h-56zM-16 13H16l5 4h-42z',
      ],
      ['line', 'M-28-2h15m26 0h15M-8-8l8-4 8 4m-37 2h58m-48 21h38m-38 1h38'],
      ['edge-detail', 'M-24 1v3m3-3v3m3-3v3m35-3v3m3-3v3m3-3v3M-26 8h12m28 0h12M-10-6h20'],
    ],
  ],
  [
    'Riverside Church',
    [
      ['engraved-side', 'M-26 1l11-10 19-3 10 7v21h-40zM6 12v-34l5-4 9-2 6 4v31z'],
      ['light', 'M-25 0l11-11 19-2 10 8-22 6zM5-19l5-7 7-2 5 3-6 6z'],
      ['face', 'M-25 1l15-4 16 3v15h-31zM7 15v-37h2v-5h2v4l7-1v-4h3v5l4-1v36z'],
      ['shade', 'M11-16q3-6 6-1v8h-6zm7-1 2-4 2 2v9h-4zM-9 15V6q3-6 7 0v9z'],
      ['line', 'M-24 12h15m7 0h7M-22-1l9-7 19-2m2 2 16-3M9 2l14-2M10 15V0m12 12V-8M-19 12V5m5 6V4'],
      ['edge-detail', 'M-21 8h6m5-3 2-2m-1 4 2-2m10 3h3M11-13h6m-6 2h6m1-3h4m-4 2h4M15 9V1'],
    ],
  ],
  [
    'Newtown Creek plant upgrade',
    [
      ['face', 'M-28 8l16-14 35 1 8 12-16 10-36-2z'],
      ['shade', 'M-27 6l11-9h14l-9 9zM-24 10l12-3 7 5-8 3z'],
      ['line', 'M-27 7h13l11-8m-24 9 12-1m-8 5 10-3m15 4 16-5m-13 6 12-2'],
      ['edge-detail', 'M-22 3l13 .5m-9-4 8 .3m-15 4 14 .6m29 10 8-4'],
    ],
  ],
  [
    'Staten Island Courthouse',
    [
      ['engraved-side', 'M-23 1l10-10 29-3 12 8v13l-9 8-43 1z'],
      ['light', 'M-23 1l10-10 29-3 12 8-11 5zM-25 13l46-1 8-4v5l-11 6h-43z'],
      ['face', 'M-23 1h40v11h-40zM-12-4h19l10 5h-40z'],
      ['shade', 'M-20 4h36v6h-36z'],
      [
        'line',
        'M-17 4v6m5-6v6m5-6v6m5-6v6m5-6v6m5-6v6m5-6v6M19 2l7-4m-7 7 7-5m-7 9 7-6M-23 12h41m-23 4 19-1',
      ],
      ['edge-detail', 'M-20 6h35m-35 2h35M-14-7l25-2m-20 4 20-2m9 9v9m3-11v8'],
    ],
  ],
  [
    'One Vanderbilt',
    [
      ['engraved-side', 'M6 13l10-5-2-28-6-3-4 3z'],
      ['face', 'M-12 13l2-26 4-7 5-1 3-6 5-1 2 7 3 3 1 29z'],
      ['light', 'M-14 13h28v3h-28zM-2-22l3-6 6-2 2 2-6 5z'],
      [
        'line',
        'M4-28v-8m-13 45 2-23m3 23 1-27m4 26 1-29m4 29v-29m4 28-1-25M-11 8h23m-23-4h22m-21-4h21m-20-4h20m-20-4h20m-19-4h18m-15-4h14m-11-4h9',
      ],
      [
        'edge-detail',
        'M-13 18h27m-24 0v5m5-5v5m5-5v5m5-5v5m5-5v5M-12 23h24m1-11 2-4m-2 1 2-4m-2 1 2-4',
      ],
    ],
  ],
  [
    'Rockefeller Center, original complex',
    [
      [
        'engraved-side',
        'M-24 5l8-5 6-1 7 9-10 7h-11zM7 5l8-6 9 2v9l-8 6-9-1zM3 10l8-5V-20l-4-1V-28l-4 3z',
      ],
      ['face', 'M-24 5h13v10h-13zM7 5h13v10H7zM-10 11V-17l3-1v-5l4-1v-5h8l2 6 3 1v7l2 2V8z'],
      ['light', 'M-23 14l12-3h18l14 4-7 4h-29zM-14 16h29m-26 1h23'],
      [
        'line',
        'M-8 10v-25m4 23v-30m4 30v-31m4 30v-30m4 29v-24M-9 2l19-2m-19-3 19-2m-19-3 19-2m-18-3 17-2m-15-4 10-1M-23 8h11m-11 3h11m20-3h11m-11 3h11',
      ],
      [
        'edge-detail',
        'M-21 6v7m3-7v7m3-7v7M9 6v7m3-7v7m3-7v7m3-7v7M-7-17h12m-14 5h19m-19 6h19m-19 6h19',
      ],
    ],
  ],
]);
const digesters = [9, 15, 21, 27]
  .flatMap((x) =>
    [-7, 2].map((y) => [
      [
        'shade',
        `M${x - 2.55} ${y + 3}c0-2.9 1.4-5.4 2.55-5.4s2.55 2.5 2.55 5.4c0 1.6-1.05 2.45-2.55 2.45s-2.55-.85-2.55-2.45z`,
      ],
      ['edge-detail', `M${x - 1.4} ${y + 1}q-.72 2.7 .3 3.3`],
    ]),
  )
  .flat();
studySections.get('Newtown Creek plant upgrade').push(...digesters);

export function etchSurfaces(artwork) {
  const surfaces = /class="(?:face|engraved-side)"/.test(artwork) ? 'face|engraved-side' : 'shade';
  const shapes = new RegExp(
    `<(?:path|circle|ellipse|polygon)\\b[^>]*\\bclass="(${surfaces})"[^>]*\\/>`,
    'g',
  );
  return artwork.replace(shapes, (shape, kind) => {
    const texture = kind === 'engraved-side' ? 'side-etching' : 'surface-etching';
    return shape + shape.replace(`class="${kind}"`, `class="${texture}" aria-hidden="true"`);
  });
}

// The outer contours and major openings are drawn for the named subjects.
const inkStudies = new Map([
  // Bridge elevations retain the different tower and cable systems.
  [
    3,
    [
      ['face', 'M-36 8h72v3h-72zM-23 14v-31h2v31zm7 0v-31h2v31zm30 0v-31h2v31zm7 0v-31h2v31z'],
      [
        'line',
        'M-35 7Q-26 0-22-17Q0 22 22-17Q28 1 36 7M-23-16h9m-9 9h9m-9 9h9m28-18h9m-9 9h9m-9 9h9M-22-16l7 9-7 9 7 6m30-24 7 9-7 9 7 6M-33 9h66',
      ],
      ['edge-detail', 'M-31 5v3m5-10V8m6-15V8m7-6v6m6-2v2m14-2v2m6-6v6m7-15V8m6-10V8m5-3v3'],
    ],
  ],
  [
    57,
    [
      ['face', 'M-35 9h70v3h-70z'],
      [
        'light',
        'M-24 14v-27h2v-3h14v3h2v27h-4V0q0-7-5-10-5 3-5 10v14zM9 14v-28h2v-3h14v3h2v28h-4V-1q0-7-5-10-5 3-5 10v15z',
      ],
      [
        'line',
        'M-35 7q14-9 20-20Q0 17 18-15q6 13 17 20M-15-10 4 8m14-19L-2 8M-15-6l14 14m19-16L5 8M-23-12h15m18-1h15M-24 4h4m10 0h4m15 0h4m10 0h4',
      ],
      ['edge-detail', 'M-31 5v4m5-9v9m10-20v19m6-7v8m6-5v5m7-5v5m6-9v9m7-18v15m10-8v8m6-4v4'],
    ],
  ],
  [
    24,
    [
      ['face', 'M-35 8h70v3h-70zM-20 13v-30h2v30zm4 0v-30h2v30zm30 0v-30h2v30zm4 0v-30h2v30z'],
      ['credit-trace', 'M-34 9h68'],
      [
        'line',
        'M-35 7q10-7 17-24Q0 20 18-17q5 16 17 24M-20-16h6m-6 23h6m28-23h6m-6 23h6M-32 10h64',
      ],
      ['edge-detail', 'M-30 4v4m6-12V8m9-19V8m6-10V8m6-7V8m6-7V8m6-10V8m6-19V8m9-12V8m6-4v4'],
    ],
  ],
  [
    162,
    [
      ['face', 'M-35 7h70v5h-70zM-23 12v-29h2v29zm6 0v-29h2v29zm32 0v-29h2v29zm6 0v-29h2v29z'],
      ['credit-trace', 'M-34 9h68'],
      [
        'line',
        'M-35 5q10-6 15-22Q0 22 20-17q5 16 15 22M-22-16h6m-6 5h6m-6 5h6m-6 5h6m22-15h6m-6 5h6m-6 5h6m-6 5h6M-34 11l5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4',
      ],
      ['edge-detail', 'M-29 2v5m5-13V7m9-11V7m5-8v8m5-6v6m10-6v6m5-8v8m5-11V7m9-13V7m5-5v5'],
    ],
  ],
  [
    15,
    [
      ['light', 'M-34 10Q-34-3-17-8 6-14 21-4 33 4 20 13 5 22-21 18-34 16-34 10z'],
      [
        'line',
        'M-31 10Q-29-1-15-6 3-11 19-4 29 2 22 10 7 20-18 16-30 15-31 10zM-34 10v6m7-13v15m8-21v23m10-27v28M2-8v29M12-7v26M21-4v20M27 2v10M-20 14l32-17m-23 19L1-6m-23 13 42 2',
      ],
      [
        'face',
        'M30 16h2V-18h-2zm-7-2h2V-9h-2zm13 0h2V-6h-2zM25-18q0-3 6-3t6 3q0 3-6 3t-6-3zM20-9q4-3 8 0-4 4-8 0zM33-6q4-3 8 0-4 4-8 0z',
      ],
      ['edge-detail', 'M-27 17q18 8 44 1m-38 1 1 3m8-1 1 2m12-2 1 2m11-4 1 2'],
    ],
  ],
  [
    17,
    [
      ['face', 'M-35 2l59-13 10 3-60 15z'],
      ['shade', 'M-26 7l60-15v3l-60 15z'],
      ['light', 'M-24 9l4-1v11l-4 1zm16-4 4-1v12l-4 1zm15-3 4-1v11l-4 1zm16-4 4-1v11l-4 1z'],
      ['credit-trace', 'M-26 8l59-14m-40 11v11m14-14v10'],
      ['line', 'M-33 3l60-13m-58 14L30-9m-65 29 12-1m1 1 14-3m0 1 16-4m-2 1 17-4m-2 1 12-4'],
      ['edge-detail', 'M-23 10v8m16-11v8M8 4v7M24 0v8M-29 7 5-1m5-1 22-6'],
    ],
  ],
  [
    19,
    [
      ['engraved-side', 'M-32-1Q-32-16 0-18 30-17 34-3v12Q12 24-12 20L-32 10z'],
      ['face', 'M-32-1Q-30-17-4-18 27-18 34-3 29 13 2 15-20 14-32-1z'],
      ['light', 'M-20-3q6-14 18-12Q18-15 24-7l-3 7-8-1L2 9-12 1z'],
      [
        'line',
        'M-30 1q19 17 48 9l14-7M-29 4q20 17 49 8l12-7M-28 7q19 16 50 7M-21-4q7-14 19-12 17 0 24 9M-12-2-2-9l10 7-9 7zM-2-2h.7',
      ],
      ['face', 'M-11 17v-9h22v9L6 20H-8zM-8 8l2-4H6l3 4z'],
      [
        'edge-detail',
        'M-9 16v-5h3v6m3 1v-7h3v7m3 1v-8h3v7m3-1v-6m-36 1v-5m4 7v-5m5 7v-5m39 4V9m4 4V7m5 4V5',
      ],
    ],
  ],
  [
    46,
    [
      ['engraved-side', 'M-13-3 8-11 21-2v14L0 21-13 15z'],
      ['shade', 'M-14-3 6-12l15 10-21 9z'],
      ['light', 'M-14 14V-4l7-9 8 10v23zM-9-10v-6l2-4 2 3v6z'],
      [
        'line',
        'M-11 15V7l4-5 4 6v9m-6-7 3 1v5m-1-17 1-2 2 2v4l-3-1zM5 15V6l4-5 4 1v10m2-1V2l2-4 2 2v9M-14 12l15 5 20-8',
      ],
      ['edge-detail', 'M-13-5l12 4m-13 4 2 .7m14 3 3-1.3m8-4 7-3m-19 15 4-1.9m-9 4l5 2'],
    ],
  ],
  [
    88,
    [
      ['engraved-side', 'M-17-8l14-9 22 7v22l-13 6-23-4z'],
      ['shade', 'M-17-8l9-13 22-2 9 12-14 7z'],
      ['light', 'M-17 13V-8l10-15L4-7v23zM-20 5l5-5 22 4 5 5-7 3z'],
      [
        'line',
        'M-19 5v9m7-8v10m9-9v11m10-8v8M-13-4v5m4-6v5m4-4v5M-9-12l2-5 3 5zm23 11 4-2v7l-4 2z',
      ],
      ['edge-detail', 'M-17 14 5 18l8-3m-34 1 25 4 10-4M-1-11l15-8m-11 10 14-8m-8 10 11-7'],
    ],
  ],
  [
    109,
    [
      ['face', 'M-12 15V-23h5v-4h18v4h7v-4h8v36l-6 6z'],
      ['engraved-side', 'M18 15V-23l8-4v36z'],
      ['light', 'M-28 14V1l10-10 10 10v14zM-19 5V-12l4-9 4 10V6z'],
      ['line', 'M-24 14V6q4-8 8 0v8m1-13V-7l2-2 2 2v9m2 3h26m-26-8h26m-26-8h26m-26-8h26'],
      [
        'edge-detail',
        'M-6-21v4m7-4v4m7-4v4m6-4v4m-20 5v4m7-4v4m7-4v4m6-4v4m-20 5v4m7-4v4m7-4v4m6-4v4m-20 4v4m7-4v4m7-4v4m6-4v4',
      ],
    ],
  ],
  [
    125,
    [
      ['face', 'M-33 9l45-22 23 11-42 23z'],
      [
        'light',
        'M-31 4V-2l16-8 8 4v6l-16 8zM3-13v-5l14-7 8 4v5L11-9zM2 10V4l15-8 8 4v6l-15 8zM-20 16v-5l10-5 7 4v5l-10 5z',
      ],
      [
        'line',
        'M-24 7 10-10m-20 27L28 0M-32 8l25 12 41-23M-17 3l17 9m-8-16 13 7m3-13 11 6M-30 2l12-6m-12 8 12-6M4-15l12-6m-12 8 12-6M4 7l12-6m-12 8 12-6',
      ],
      ['credit-trace', 'M-20 7-7 13 13 3 5-1-12 7m14-4 6 4'],
    ],
  ],
  [
    136,
    [
      ['engraved-side', 'M15-26l11 5 6 7v24l-6 4-11 3z'],
      ['light', 'M-25-17l10-9h29l11 5 7 7-14 4-36-1z'],
      ['face', 'M-25 10v-27l7 6 6 2h26l4-3v28H-12l-6-1zM-25 13l8 3h35v4h-35l-8-3z'],
      ['line', 'M-24-13l8 6h35l12-6m-55 5 8 5h35l12-6m-55 9 8 4h35l12-5m-55 7 8 4h35l12-5'],
      [
        'edge-detail',
        'M-21-14v27m4-24v25m5-23v25m5-25v25m5-25v25m5-25v25m5-25v25m5-25v25m10-28v24m5-27v25',
      ],
    ],
  ],
  [
    137,
    [
      ['face', 'M-36 10l26-23L35-2 13 23z'],
      ['light', 'M-21 1v-15l13-10 27 6v14L5 6zM20 7v-8l11-7 9 2v8L27 11z'],
      ['engraved-side', 'M5 6v-14l14-10v14zM27 11V3l13-9v8z'],
      [
        'line',
        'M-21-14 5-8l14-10m-38 6v13m5-12V1m5-11V2m5-11V4m5-11V5M-31 12l29 10m-23-13 41 11m-35-15 41 11m-24-15 28 9',
      ],
      ['credit-trace', 'M-5 11c2-5 13-5 14 0s-12 6-14 0z'],
      ['edge-detail', 'M1 10v-5m-4 5 4-5 5 5m-13 3q8 5 18 0'],
    ],
  ],
  [
    143,
    [
      ['engraved-side', 'M-24-7-11-19 9-15 23-4v19l-13 7-34-7z'],
      ['shade', 'M-27-7l11-13 23 3L0-3zM-10-9l9-13 12 10 12 8-9 6z'],
      ['face', 'M-24 15V-6L0-3v22zM3 21V-15l3-5 0-5L12-39l5 14v5l3 5v31z'],
      [
        'line',
        'M7-25h10m-13 8 15-2m-15 5 15-2M5-10q1-6 4-6l6 1q3 2 3 5v5L5-4zM7-9q0-3 4-3t4 3-4 4-4-4zM8 17V7q3-7 6-1v10M-21 12V5q2-5 5 0v8m3 1V7q2-5 5 0v8m3 1V8q2-5 4 0v8',
      ],
      ['edge-detail', 'M-23-8l6-9m1 10 6-9m1 10 6-9m2 11 5-7m2 14 13-2m-13 4 13-2m-34 9 15 3'],
    ],
  ],
  [
    146,
    [
      ['engraved-side', 'M-18-6l9-8H7l13 6v19l-9 7H-8l-10-7z'],
      ['face', 'M-19 10V-6l10 4H9l10-6v18l-10 7H-9z'],
      ['light', 'M-19-6q4-11 13-15v-5H5v4Q16-19 19-8L9-2H-9z'],
      [
        'line',
        'M-9-2v19M9-2v19M-14-8q2-10 8-13m1 18q1-13 3-18m8 17q0-10-3-17m9 15q-2-10-7-15M-6-26v-3H5v3M-16 8V2q1-3 3 1v6m8 2V4q4-5 8 0v7m10-1V3q1-3 3-3v8',
      ],
      ['edge-detail', 'M-17 12l8 4H9l8-5M-17-2l6 2m21 0 6-3m-7 17 7-4'],
    ],
  ],
  [
    155,
    [
      ['engraved-side', 'M-25-3l13-7 25 1 11 7v15l-13 7-36-8z'],
      ['shade', 'M-27-3l5-9 8-8 28 2 10 10-11 7-35 3z'],
      ['light', 'M-25 12V-3l5-11 6-6 7 6 4 11v17zM-3 14V-3l16 2 11-7v20l-11 7z'],
      [
        'line',
        'M-22-12l4-2h13m-13-4 30 2M-5-9l24 2m-45 6 21 4m-18 1h4v5h-4zm9 2h4v5h-4zm16 0 4 .5v6l-4-.5zm8 0 4-.5v6l-4 1zm9-3 3-2v6l-3 2z',
      ],
      ['edge-detail', 'M-24 9l20 5m2-1 15 3 10-6M-24 12l20 4m2 0 15 3 10-6'],
    ],
  ],
  [
    159,
    [
      ['engraved-side', 'M-29-5l14-11 42 2v22l-12 10-44-1z'],
      ['light', 'M-29-5l14-11 42 2-12 11z'],
      ['face', 'M-29 17V-5l44 2v21z'],
      [
        'shade',
        'M-27-2l40 2v3l-40-2zm0 6 40 2v3l-40-2zm0 6 40 2v3l-40-2zM17 1l8-7v3l-8 7zm0 6 8-7v3l-8 7zm0 6 8-7v3l-8 7z',
      ],
      [
        'edge-detail',
        'M-23-2v17m8-17v17m8-16v17m8-17v17m8-17v17M-24-7l36 2 10-8m-25 1-8 6m7 0 8-6m0 6 8-6',
      ],
    ],
  ],
  [
    160,
    [
      ['engraved-side', 'M-29 4l14-7 40 3 5 6v8l-10 6-49-5z'],
      ['light', 'M-29 4l14-7 40 3 5 6-11 5-40-3z'],
      ['face', 'M-11 2v-14q2-7 14-7t14 7V5q-12 6-28-3z'],
      ['light', 'M-11-12q2-8 14-8t14 8q-2 6-14 6t-14-6zM-23 13V5l11 1v9z'],
      ['line', 'M-22 7v5m3-5v6m4-6v7m-13-4 5 2m12-6 27 4 12-5'],
      ['edge-detail', 'M-8-9v12m4-10V4M1-6V5m5-11V5m5-13V4m4-14V3m-32 15 15 2m5 0 17 2'],
    ],
  ],
  [
    174,
    [
      ['face', 'M-31 2l56-17 9 6-58 18z'],
      ['shade', 'M-24 9l58-18v5l-58 19z'],
      ['credit-trace', 'M-25 9l58-18'],
      [
        'line',
        'M-31 2v5l7 8M-21 15l55-19m-58 5 2 3 36-11-2-3m-23 19v6m8-8v6m8-8v6m8-8v6m8-8v6m8-8v6',
      ],
      [
        'edge-detail',
        'M-27 18l9-2m2 1 10-3m4 0 9-3m3 0 12-4m2 0 8-3m-58 11 2 .9m7-4 1.8 1m7-4 1.5 1m7-4 1.5 1m7-4 1.5 1',
      ],
    ],
  ],
]);
const moreStudies = [
  [
    7,
    [
      ['face', 'M-32 10v-15l12-15 28-4v35L-7 19z'],
      ['engraved-side', 'M-7 19v-26l15-17 24 6v29l-16 8z'],
      ['light', 'M-32-5l12-15 28-4L-7-7zM-7-7l15-17 24 6-16 15z'],
      [
        'line',
        'M-32-5l25 24M-23-8v25m-5-8L-9-6m-6-5v29m8-25 23 26m-23-10 23-12 16 14m-25 9L32-17M16-3v22m-8-43v8m15-4v9',
      ],
      [
        'edge-detail',
        'M-35 17h4v5h-4zM13 19h5v5h-5zM29 12h5v4h-5zM-29-4l22-3 22 4m-44 10 21 6 24-3',
      ],
    ],
  ],
  [
    18,
    [
      ['engraved-side', 'M-30 14V1l13-15 29-5 18 5v21l-11 9z'],
      ['face', 'M-30 14V1q9-15 18 0l1-1q9-17 18-2l2-1q10-17 20-5V7l-11 9z'],
      ['light', 'M-27 14V4q6-12 13-3v13zm18 0V1q6-14 13-5v18zm18-1V-1q8-14 17-7V7l-6 6z'],
      ['credit-trace', 'M-27 14V4q6-12 13-3m5 0q6-14 13-5m5 3q8-14 17-7'],
      [
        'line',
        'M-27 4q9-11 13-3m-10-2 6 15m1-14-5 14m13-13q8-11 13-5m-9 0 6 18m2-19-9 19M9-1q9-12 17-7m-12 2 5 18m4-20-9 21',
      ],
      ['edge-detail', 'M-29 14h50m-49 2h48m-11-2h3m-31 0h3m18-2h4m-27-16 7-5m-4 3 11 4m9-8 13 3'],
    ],
  ],
  [
    31,
    [
      ['engraved-side', 'M-27-7l14-11 24-3L28-9v23l-16 6-39-4z'],
      ['shade', 'M-29-7l14-14 25-2L30-9l-15 5-33 4z'],
      ['light', 'M-27 13V-7l42 3v22zM-16-6l6-7 9-1 7 10zM-20 13V5l17 1v9z'],
      [
        'line',
        'M-24-3l33 3m-32 2v8m4-8v2m5 1v7m6-6v7m8-9h5v7H0zm8 1h4v7H8zM17 3l8-3v7l-8 3zM17 12l8-3v4l-8 3z',
      ],
      ['edge-detail', 'M-26 14l41 5 13-6m-44 4 14 1m-14 1 14 1m-14-9 16 1M-14-17 11-20m-26 6 29-4'],
    ],
  ],
  [
    33,
    [
      ['engraved-side', 'M-31-4-16-17l36-3 12 10v21l-14 8h-48z'],
      ['face', 'M-30 14V-6l49 2v20zM-32-6l14-9 47 1 5 5-15 5z'],
      [
        'light',
        'M-25-4h3v15h-3zm8 0h3v15h-3zm8 0h3v15h-3zm8 0h3v15h-3zm8 0h3v15h-3zm8 0h3v15h-3zM-27 11h49l3 4h-55z',
      ],
      ['line', 'M-32-8l50 2 15-5m-62 25h54m-52 3h48m-48 2h45m1-14 11-5m-12 10 12-6'],
      [
        'credit-trace',
        'M-33 16q-3-4 0-7l2-1 1 4 3 2-1 3zm11 0q-2-4 0-8l2-1 2 2v4l3 3zm39 0q-2-5 0-8l2-1 2 4 3 4zm10-3q-2-4 1-7l2-1 1 3 3 3-2 2z',
      ],
    ],
  ],
  [
    62,
    [
      ['engraved-side', 'M-24 0l12-12 34 1 8 8v15l-10 7-44-3z'],
      ['light', 'M-24 15V-4h29v20zM4 15V-13h8v-8l5-4 5 4v8h3v26z'],
      ['face', 'M-26-4l16-11L6-3zM12-13h10v7H12z'],
      [
        'line',
        'M-21 13V5q3-5 6 0v8m3 2V4q4-7 8 0v11m3-1V6q2-5 5 0v8m10-22v-3q2-4 4 0v4M9-13h15M10-6h14M-22-3h24M-20-1v13m9-13v14m7-13v14',
      ],
      ['edge-detail', 'M-14-7l4-3 5 4zm25 9h9m-9 4h9m-9 4h9m-44 4 44 3'],
    ],
  ],
  [
    66,
    [
      ['engraved-side', 'M-13 13V-8l5-6 18-3 6 5v24l-6 5z'],
      ['light', 'M-11-11H9v27h-20zM-26 13h43l8 5-45 1z'],
      [
        'face',
        'M-9-12l4-5 3-10 2-1 2 6 6-3 5 5-5 4-1-4-3 6-4 4zM-18 13l-2-5 3-2 4 1 3 5zm28-2 1-5 4-3 3 1 3 7z',
      ],
      ['line', 'M-12-10H9m-18 3H7m-15 2H6M-8 4h14M-8 7h9m-20 9h38m-37 4h38m-18-43 1 7m4-4 2-4'],
      ['edge-detail', 'M-18 8l3 4m26-6 3 4m1-5 4 5m-22-24 5-5'],
    ],
  ],
  [
    89,
    [
      ['engraved-side', 'M-25-7l12-8 38-1v21l-8 9-42 2z'],
      ['face', 'M-26-6l43-1v21l-43 2z'],
      ['light', 'M-26 6l43-2v10l-43 2z'],
      [
        'line',
        'M-25 2l41-1m-39-3 38-1m-35 3v-2m5 2v-2m5 2v-2m5 2v-2m5 2v-2m5 2v-2m5 2v-2M-21 14V8h8v6m5-1V7h7v6m6-1V6h8v6M18-5l6-7m-6 11 6-7m-6 11 6-7',
      ],
      ['edge-detail', 'M-27-7l44-1 9-8m-50 9 7-5m-1 4 7-5m-1 4 8-6m-1 5 8-6m-1 5 8-6'],
    ],
  ],
  [
    150,
    [
      ['engraved-side', 'M-25-3l13-13h26L26-6v19l-10 7-41-7z'],
      ['shade', 'M-26-4l14-14 26-1L27-6l-24 8z'],
      ['light', 'M-25 14V-4l11-10L-2-3v20zM-2 16V-3l28-3v19z'],
      ['face', 'M-16-15v-8l3-7 3 7v7z'],
      [
        'line',
        'M-18 14V7q4-8 8 0v8m-7-15v-3q3-4 6 0v5zm20 11V4l2-4 2 3v7m4-1V2l2-4 2 3v7m4-1V0l2-4 2 4v6M-14-6v-3m-2 1h4',
      ],
      ['edge-detail', 'M-22-4l.7 1m19 0 6-.6m-4 17 13-1.3m-34 5 19 3 25-6M-11-22h-3'],
    ],
  ],
];
moreStudies.forEach(([id, study]) => inkStudies.set(id, study));

function subjectDrawing(project) {
  return inkStudies
    .get(project.id)
    ?.map(([kind, path]) => studyPath(kind, path))
    .join('');
}

const detailedFacades = [
  [
    59,
    [
      ['engraved-side', 'M7-1l8-5v25l-8 5zM-17 24l8-5 26-1-6 6z'],
      ['light', 'M-14 21h22l5 4h-30zM-9 6H8v14H-9zM-11 3H9v3h-20z'],
      ['face', 'M-6 3l2-12-1-7 2-4 1-3-1-4 2-4 4-1 3 3-1 6 4 3 3 7-4 6-3-6-1 5 3 12H2L0-6-2 3z'],
      [
        'line',
        'M-3-18l5 6 6 2m-10-13 3-2 4 2m-3-6 3 1m-9 18L-6 0m13-16 4-1 4 17m-5-15 3 16m-19 11h11m-10 2h9',
      ],
      ['edge-detail', 'M-8 17h15M-13 22H9m-10-37 1 5m3-10 2 7m-9-1-2 6'],
    ],
  ],
  [
    141,
    [
      ['engraved-side', 'M23-15l9-6v34l-9 7z'],
      ['face', 'M-30 16v-31h53v34zM-32-15l8-6h56l-9 6z'],
      ['light', 'M-17 16V-3H12v21zM-32 16l55 3 3 4-60-3z'],
      [
        'line',
        'M-15 16V8q3-7 7 0v9m2 0V7q4-7 8 0v11m2 0V8q4-7 7 0v10M-28 17v-32m47 33v-32M-30-11h52M-28 0h46M-23-2v-4q3-4 5 0v4zm10 0v-4q3-4 5 0v4zm11 0v-4q3-4 5 0v4zm11 0v-4q3-4 5 0v4zM-29 21l53 3',
      ],
      ['credit-trace', 'M-15 17V8q3-7 7 0v9m2 .3V7q4-7 8 0v11m2 0V8q4-7 7 0v10'],
      ['edge-detail', 'M-31-13h53m-53 2h53m-47 17v9m43-7v9m-42-12 3-.1m47-1 8-5m-8 11 8-5'],
    ],
  ],
  [
    148,
    [
      ['engraved-side', 'M13-8l10-9 8 9V8l-18 10z'],
      ['shade', 'M-28-9l13-11 40 4-12 12zM13 5l13-8 9 5-14 7z'],
      [
        'light',
        'M-26 16V-8l39 4v21zM-13-14v-5l4-4 5 5v5zm17 2v-5l4-3 5 4v5zM-28 9l3-3 37 2 7-3 1 3-9 4z',
      ],
      [
        'line',
        'M-27 10v6m8-6v6m10-5v6m10-6v6m10-6v6M-12 16v-6h5v6M-24 17l35 1 19-10M-24-7l34 3m-34 7 34 3m-33-9h3v5h-3zm7 1h3v5h-3zm7 1h3v5h-3zm7 1h3v5h-3zm7 1h3v5H5z',
      ],
      [
        'edge-detail',
        'M-23 1h2m5 1h2m5 1h2m5 1h2m5 1h2M-25 12l34 2m-32-26 8-7m4 8 5-4m6 5 4-4m7 6 11-8',
      ],
    ],
  ],
  [
    158,
    [
      ['light', 'M-34 12l48-20 20 5-45 23z'],
      ['engraved-side', 'M-34 12l23 8L34-3v3L-11 23l-23-8z'],
      ['face', 'M-20 7l23-11 17 3L-3 10zM-20 3l23-11 17 3L-3 6z'],
      [
        'line',
        'M-20 3v4m7-1v5m10-5v5m9-9v5m7-8v5m7-9v4M-33 12l21 6L31-3M-29 11l18 5m-13-7 9 2m15-7 10 2m-4-4 9 2m-4-4 9 2',
      ],
      ['credit-trace', 'M-34 12l23 8L34-3'],
      ['edge-detail', 'M-22 17l20-8m-13 12 4-2m16-7 7-3m5-1 8-4m-54 16 15 5m24-13 8-2m5-2 10-3'],
    ],
  ],
  [
    179,
    [
      ['engraved-side', 'M9-27l15 3v32l-13 9z'],
      ['light', 'M-17-29l12-6 28 10-14 6z'],
      ['face', 'M-18 13v-42L9-27v12l4 2-2 30z'],
      ['shade', 'M-18 6l28 4v7l-28-3z'],
      [
        'line',
        'M-18-25l27 2m-27 2 27 2m-27 2 27 2m-27 2 28 3m-28 3 28 3m-28 2 28 5m-22-32v39m5-38v39m6-39v40m6-39v40M13-8l10-5m-10 11 10-5m-11 11 11-5m-11 12 11-5M-11 7v8m6-7v8m7-7v8',
      ],
      [
        'edge-detail',
        'M-19-24l22 3 5-2m-27 6 24 5 5-3m-29 5 26 6 3-3m-29 5 27 7 2-3m-29 5 24 5 5-3',
      ],
    ],
  ],
];
detailedFacades.forEach(([id, study]) => inkStudies.set(id, study));

// Distinct subjects that previously shared a building, memorial, or site silhouette.
const siteStudies = [
  [
    58,
    [
      ['light', 'M-18 21v-30L0-22l19 13v30z'],
      ['shade', 'M-19-9L0-24 20-9l-2 2L0-20-17-7zM19-9l9-5v28l-9 7z'],
      [
        'line',
        'M-18 19h37m-37-3h37m-37-3h37m-37-3h37m-37-3h37m-37-3h37m-37-3h37M-5 21V5H5v16m-19-15h6v9h-6zm22 0h6v9H8zM-3-13h6v6h-6z',
      ],
      ['credit-trace', 'M-5 0H5v3H-5z'],
    ],
  ],
  [
    60,
    [
      ['face', 'M-30-11l60-8v29l-60 12z'],
      [
        'line',
        'M-30-11q10-2 20-3m9-1q17-3 31-4M-16 16V-12l9-1v27m-8-24 6-1m-6 4 6-1m-6 4 6-1m-6 4 6-1m-6 4 6-1m-6 4 6-1m-6 4 6-1',
      ],
      ['credit-trace', 'M-13 16 17 10v-5L-8 10z'],
      [
        'edge-detail',
        'M-29 3l11-5m-11 10 11-5m-11 10 11-5m-11 10 11-5m14-19 8-5m-8 10 12-6m-12 10 14-7m10 10 10-5',
      ],
    ],
  ],
  [
    63,
    [
      ['face', 'M-34-3Q0 1 35-10v23l-69 9z'],
      ['light', 'M-30 17V9l5-6 25-2 4 5v7zM1 13V5l5-6 23-3 4 5v7z'],
      [
        'line',
        'M-29 15 3 11m1-1 28-3m-60 3 30-3m2-1 27-3m-57 3 3 9m4-10 3 9m4-10 3 9m4-10 3 9m11-12 3 9m4-10 3 9m4-10 3 9',
      ],
      ['edge-detail', 'M-32 19l65-9m-61 8 4 3m7-5 4 3m7-5 4 3m9-6 4 3m8-5 4 3'],
    ],
  ],
  [
    64,
    [
      ['face', 'M-32 8q30 12 64-2v6q-34 15-64 3zM-13 4h26v15h-26z'],
      ['light', 'M-22 2h44v8h-44zM-8 3v-8H8v8z'],
      ['shade', 'M-4-5l1-8-1-6 2-4h4l2 3-1 4 2 4v7H2l-2-5-1 5z'],
      ['credit-trace', 'M-20 6q6-4 13 0m14 0q7-4 13 0'],
      ['edge-detail', 'M-30 11q12 5 18 5m23-2q11-1 21-6M-20 8h13m14 0h13M-12 19h24'],
    ],
  ],
  [
    65,
    [
      ['engraved-side', 'M19-13l8-4v31l-8 8z'],
      ['light', 'M-23 17l5-6h38v8h-44zM-21 11v-25h41v25z'],
      ['face', 'M-18-12h34v16h-34z'],
      ['credit-trace', 'M-16 2l4-6 2-4 3 3 4 1 3-4 4-1 2 5 5 3m-27 2h28'],
      ['edge-detail', 'M-18 7h34m-35 4h36m-35 5h36m-37 4h40M-17-2l4-5m16 8 5-7m4 7 3-5'],
    ],
  ],
  [
    87,
    [
      ['light', 'M-10 11H9l4 9h-25zM-13 18h26v4h-26z'],
      ['face', 'M-12 11q3-4 6-5l1-4-2-5v-6l3-5 6-2 5 3 1 5-2 2-1 7-2 4q7 1 9 5z'],
      ['line', 'M-5-8l5-2 5 1m-4 1v4l3 1m-6 1 6 1m-7 5 3 6 5-6m-10 4 3 3m7-1 4-3'],
      ['edge-detail', 'M-7 14H6m-5 2h5m-12-29 2 2m3-3 2 3m3-2 2 4'],
    ],
  ],
  [
    99,
    [
      ['face', 'M-28 16h56v4h-56zm4-8h48v8h-48zM-12 8V-8h24V8z'],
      ['light', 'M-9-7H9v13H-9z'],
      ['line', 'M-8 2q3-3 8-8 6 5 8 8m-7-6v8m-18 7h34m-34 2h34'],
      ['edge-detail', 'M-22 9v5m5-5v5m35-5v5m5-5v5M-11-9h22m-40 26h58'],
    ],
  ],
  [
    131,
    [
      ['engraved-side', 'M-28-3l13-10 28-2 14 8v19l-10 7-45-3z'],
      ['face', 'M-27 15V-3l18-11L8-3v19zm28 1V-5h9v21zm14 1V-23h7v-6l4 6 2 0v38z'],
      ['light', 'M-26-3l17-11L8-3zM-13 14V7q4-8 8 0v7zM-20 13V8q2-4 4 0v6zm18 1V8q2-4 4 0v6z'],
      [
        'line',
        'M-12-2a3 3 0 1 1 6 0 3 3 0 1 1-6 0m30-17v7m4-7v7m3-7v7M16-10h11m-10 3h10M-25 16h51m-47 2h43',
      ],
      ['edge-detail', 'M-12-2h6m-3-3v6M15-23h13m-3-6v-4m-2 1h4m-44 47h16'],
    ],
  ],
  [
    138,
    [
      ['face', 'M-32 10l44-20 22 11-43 22z'],
      ['light', 'M-29 2v-14l15-7 7 3V0l-15 8zM7 8V-8l15-7 8 4V5l-15 7z'],
      [
        'line',
        'M-26-10v13m5-15V0m5-14v11M10-6V6m5-15V4m5-16V1M-28 11-9 20 30 1M-22 10l15 7L16 6m-11 4-12-7',
      ],
      ['edge-detail', 'M-31 11l20 10m-17-8 2 1m17-5 4-2m3 9 7-3m-29-24 14-7m21 10 17-7'],
    ],
  ],
  [
    142,
    [
      ['engraved-side', 'M-27-7l10-8h35l9 7v22l-9 5-45-3z'],
      ['face', 'M-27 16V-7h20v-10H8v10h10v26z'],
      ['light', 'M-5 17V-10H6v28z'],
      [
        'line',
        'M-27-3h18m-18 4h18m20-5h5m-5 4h5M-23-5v8m5-8v8m5-8v8m13-12v24m-3-18h6m-6 4h6m-6 4h6M19-7l7-4m-7 9 7-4',
      ],
      ['edge-detail', 'M-29 17l48 3 9-5m-53-7h12m-12 3h12m24-2h4'],
    ],
  ],
  [
    145,
    [
      ['engraved-side', 'M-23-5l14-9h29l9 8v17l-11 8-41-3z'],
      ['face', 'M-23 16V-7l41 1v25z'],
      ['light', 'M-4 16v-20h8v21zM-18-5h3v11h-3zm7 0h3v11h-3zm19 0h3v12H8zm7 0h2v13h-2z'],
      ['line', 'M-21-6v22m8-22v22m6-22v23m13-23v24m7-24v24M-23 9l41 1m-44 8l44 3 13-10'],
      ['edge-detail', 'M-3 4q3-3 5 0m-4 1 2-1 2 2m-4 6h4m17-15 8-5m-8 12 8-5'],
    ],
  ],
  [
    161,
    [
      ['face', 'M-34 10l46-25 22 11-46 25z'],
      ['light', 'M-30 10-7-3l16 6-22 13zM-6-4l18-10 16 8L9 4z'],
      [
        'credit-trace',
        'M-30 11l46-25m-40 28L22-11m-40 28L28-8m-44-2 24 10m-30-7 24 10m-30-7 24 10',
      ],
      ['line', 'M-10 5l11-6 8 3-11 7zM-9 6l11-6 8 3M11-7l6-3 6 3-6 4zM-25 10l6-3 6 2-5 4z'],
      ['edge-detail', 'M-34 10l22 11 46-25M-32 13l20 10 44-24m-59 15 13 6'],
    ],
  ],
];
siteStudies.forEach(([id, study]) => inkStudies.set(id, study));

export function engraveProject(project) {
  const custom = subjectDrawing(project);
  if (custom) return custom;
  const sections = studySections.get(project.name);
  const subject = sections
    ? sections.map(([kind, d]) => studyPath(kind, d)).join('')
    : landmarks.get(project.name);
  if (subject) {
    const guides = project.art.match(/<path class="profile-(?:guide|line)"[^>]*\/>/g) ?? [];
    return subject + guides.join('');
  }
  const profile = project.study.profile;
  // Where the view is already a section, route or plan, leave its
  // geometry alone. The same applies to unresolved elevations.
  if (!['elevation', 'frame', 'masonry'].includes(profile) || [18, 21, 52].includes(project.id)) {
    return project.art;
  }
  const silhouette = project.art.match(/<path class="(?:shade|face)" d="([^"]+)"/)?.[1];
  if (!silhouette) return project.art;
  const depth = [5, 4, 3, 2, 1].map(
    (layer) =>
      `<path class="engraved-side" d="${silhouette}" transform="translate(${layer * 0.85} ${layer * -0.56})"/>`,
  );
  return `<g aria-hidden="true">${depth.join('')}</g>${project.art}`;
}
// These hand-drawn traces fit the visible feature in the matching plate.
// For a project-wide credit, the plate receives a wash throughout instead.
const creditTraces = new Map([
  ['Washington Square Arch', 'M-20-12h38m-36 2h36M-18-8h7v4h-7zm27 0h7v4H9zM-10-1a9 9 0 0 1 18 0'],
  ['New York Stock Exchange', 'M-20-8l19-7 20 7m-30-2 2-1 3 1 3-3 3 1 3-1 4 2 4 1'],
  ['Riverside Church', 'M-9 15V6q3-6 7 0v9'],
  ['Empire State Building', 'M-12 20h24m-20 2H8m-15-2v2m5-2v2m5-2v2m4-2v2'],
  ['Brooklyn Museum', 'M-25 0h11v5h-11zm39 0h11v5H14z'],
  ['Pratt Institute, Higgins Hall', 'M-5 11v-20m5 20v-23m5 23v-20'],
  ['Verrazzano-Narrows Bridge', 'M-33 6l66-6'],
  [
    'New York State Pavilion',
    'M-14-10l1 19m9-22 2 24M6-13l9 8m6-19 4 16m-41-6 45-7m-44 4 44-5m-46 13 43-6',
  ],
  ['AirTrain JFK', 'M-27 8l52-5m-42 6v7m28-9v9'],
  [
    'Queensboro Bridge Bridgemarket',
    'M-27 14V0q0-11 13-13Q-1-11-1 0v14m2 0V0q0-11 13-13 13 2 13 13v14',
  ],
  ['LaGuardia, Concourse G', 'M-23 4l47-10m-43 5l5-1m4-1 5-1m4-1 5-1m4-1 6-2'],
  ['Bronx–Whitestone Bridge', 'M-28 6l53 3'],
  ['Fordham, McGinley Student Center', 'M-20 7v12m12-12v12m12-13v12m12-13v12'],
  ['Staten Island Courthouse', 'M-17 4v6m5-6v6m5-6v6m5-6v6m5-6v6m5-6v6m5-6v6'],
  ['New Croton Aqueduct', 'M-14 14V1q0-11 12-11T10 0v13'],
  ['NYPL, Stephen A. Schwarzman Building', 'M-21 6l4-7 3-1 4-8 7-1 4 4-2 5 8 1 8 3 4 3'],
  ['Brooklyn Heights Promenade and BQE', 'M-26-4l50-7m-51-2q27-9 57-5'],
  ['One Vanderbilt', 'M-13 18h27m-24 0v5m5-5v5m5-5v5m5-5v5m5-5v5'],
  ['Williamsburg Bridge', 'M-29 4l57-4'],
]);

const creditSurfaces = {
  structure: ['face', 'engraved-side'],
  span: ['face', 'engraved-side', 'deck'],
  material: ['engraved-side', 'shade'],
  ornament: ['light', 'scratch'],
  sculpture: ['light', 'shade'],
  landscape: ['plan-line', 'line', 'shade'],
  site: ['plan-line', 'face'],
  interior: ['deck', 'plan-line', 'scratch'],
  'below-grade': ['shade', 'plan-line'],
  foundation: ['light', 'edge-detail'],
  deck: ['deck', 'line'],
  facade: ['line', 'edge-detail'],
  restoration: ['scratch', 'line'],
  center: ['face', 'line'],
  addition: ['shade', 'edge-detail'],
  access: ['plan-line', 'deck', 'line'],
  plaque: ['shade', 'line'],
};

export function inkOpenings(artwork, features) {
  const decorated = features?.some((feature) =>
    /carved surrounds|grouped windows|vertical bays/i.test(feature),
  );
  return artwork.replace(
    /<path class="shade" d="M(-?\d+\.\d{2}) (-?\d+\.\d{2})h(\d+\.\d{2})v(\d+\.\d{2})h-[\d.]+Z"\/>/g,
    (opening, xText, yText, widthText, heightText) => {
      const [x, y, w, h] = [xText, yText, widthText, heightText].map(Number);
      const round = (value) => Number(value.toFixed(2));
      const fine = studyPath(
        'recess-ink',
        `M${round(x + w * 0.48)} ${round(y + h * 0.16)}v${round(h * 0.72)}m${round(-w * 0.33)} ${round(-h * 0.36)}h${round(w * 0.65)}`,
      );
      const sill = decorated
        ? studyPath('edge-detail', `M${round(x - 0.23)} ${round(y + h + 0.26)}h${round(w + 0.46)}`)
        : '';
      return opening + fine + sill;
    },
  );
}

export function facadeDetails(artwork, features) {
  if (!features?.length) return artwork;
  const front = artwork.match(/<path class="face" d="M(-?\d+) 14V(-?\d+)H(\d+)V14Z"\/>/);
  if (!front) return artwork;
  const [left, top, right] = front.slice(1).map(Number);
  const bays = right - left;
  const logged = new Set(features);
  const lines = [];
  if (logged.has('Contrasting base') || logged.has('Rusticated base')) {
    lines.push(`M${left} 6h${bays}m${-bays} 2h${bays}m${-bays} 3h${bays}`);
    if (logged.has('Rusticated base')) {
      for (let x = left + 2; x < right; x += 4) lines.push(`M${x} 6v2m2 0v3`);
    }
  }
  if (logged.has('Cornice') || logged.has('Roof cornice') || logged.has('Parapet')) {
    lines.push(`M${left - 1} ${top - 1}H${right + 1}M${left} ${top + 1}H${right}`);
  }
  if (logged.has('Horizontal banding'))
    lines.push(`M${left} ${top + 5}H${right}M${left} 5H${right}`);
  if (logged.has('Corner massing'))
    lines.push(`M${right} ${top + 3}l5-3m-5 7 5-3m-5 7 5-3m-5 7 5-3`);
  if (logged.has('Roof ornament'))
    lines.push(`M${left + 4} ${top}q1-3 2 0M${right - 6} ${top}q1-3 2 0`);
  if (logged.has('Vertical bays'))
    lines.push(`M${left + 2} ${top + 2}v${9 - top}m${bays - 4} ${top - 9}v${9 - top}`);
  if (logged.has('Round-arched entrance') || logged.has('Arcaded window group')) {
    const arches = logged.has('Arcaded window group') ? [-6, 0, 6] : [0];
    lines.push(...arches.map((x) => `M${x - 2.6} 13V8q2.6-4.4 5.2 0v5`));
  }
  if (logged.has('Arched openings'))
    lines.push(`M${left + 4} 11V8q3-5 6 0v3M${right - 10} 11V8q3-5 6 0v3`);
  if (logged.has('Commercial storefront')) lines.push(`M${left + 2} 13V8H${right - 2}v5M0 8v5`);
  if (logged.has('Window balconies')) {
    for (let y = top + 8; y < 10; y += 5)
      lines.push(`M${left + 3} ${y}h${bays - 6}m${6 - bays} .8h${bays - 6}`);
  }
  if (logged.has('Stepped upper massing')) lines.push(`M${left + 4} ${top}v-2H${right - 4}v2`);
  return lines.length ? artwork + studyPath('edge-detail', lines.join('')) : artwork;
}

export { inkStudies, creditTraces, creditSurfaces };
