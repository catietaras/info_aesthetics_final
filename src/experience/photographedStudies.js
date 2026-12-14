import { etchSurfaces, studyPath } from './engravedStudies';

// Ground-level facade studies. Each entry records the visible front and
// return planes, their apparent roof slopes, and the window rhythm in
// the cited photograph. Counts are simplified where the image is cropped.
const taxPhotoViews = [
  // ID, left edge, corner, right edge, roof at each edge, rows, bays, visible feature
  [100, -19, -7, 16, -23, -34, -26, 12, 3, 4, 'base'],
  [103, -18, 9, 22, -8, -34, -25, 13, 7, 2, 'plain'],
  [128, -20, -1, 21, -31, -35, -27, 12, 5, 4, 'base'],
  [114, -22, -9, 22, -25, -36, -12, 13, 3, 8, 'base'],
  [119, -22, 9, 22, -8, -34, -15, 12, 7, 3, 'setback'],
  [70, -20, 5, 21, -14, -34, -12, 12, 6, 4, 'base'],
  [90, -21, 8, 23, -12, -34, -11, 12, 6, 3, 'base'],
  [104, -22, -14, 22, -12, -31, -28, 10, 2, 7, 'rustication'],
  [71, -14, 11, 15, -31, -23, -22, 5, 4, 0, 'surrounds'],
  [106, -21, 0, 23, -11, -34, -7, 14, 5, 5, 'plain'],
  [91, -22, -5, 21, -28, -35, -27, 12, 3, 4, 'grouped'],
  [92, -20, -6, 22, -25, -35, -12, 12, 3, 7, 'base'],
  [72, -18, -15, 20, -25, -32, -4, 10, 0, 5, 'cornice'],
  [93, -19, 13, 23, -14, -35, -32, 11, 6, 2, 'base'],
  [76, -22, 1, 22, -12, -34, -19, 12, 4, 5, 'base'],
  [94, -22, -14, 24, -30, -33, -7, 11, 0, 7, 'base'],
  [77, -21, 6, 20, -6, -34, -28, 11, 5, 3, 'plain'],
  [111, -14, 10, 17, -17, -32, -29, 11, 4, 1, 'piers'],
  [78, -23, -11, 21, -8, -34, -28, 14, 2, 6, 'base'],
  [84, -31, -4, 32, -9, -32, -15, 10, 8, 7, 'arcade'],
  [79, -22, 7, 23, -10, -34, -21, 12, 6, 2, 'plain'],
  [95, -21, -13, 21, -28, -35, -6, 12, 2, 5, 'base'],
  [112, -23, -9, 21, -11, -30, -20, 12, 3, 6, 'setback'],
  [115, -22, 0, 22, -11, -35, -24, 13, 6, 4, 'rustication'],
  [113, -22, -8, 23, -20, -34, -23, 11, 3, 7, 'base'],
  [85, -21, -2, 22, -14, -34, -14, 12, 5, 5, 'base'],
  [116, -22, -4, 21, -8, -35, -16, 12, 4, 5, 'setback'],
  [101, -32, -5, 26, -6, -32, -13, 13, 9, 7, 'cornice'],
  [117, -20, -5, 20, -11, -31, -22, 13, 3, 6, 'ornament'],
  [96, -31, -5, 31, -8, -34, -8, 13, 8, 8, 'cornice'],
  [107, -21, -15, 22, -27, -32, -11, 11, 1, 6, 'grouped'],
  [97, -23, -3, 22, -16, -34, -15, 13, 5, 5, 'plain'],
  [86, -23, -3, 22, -8, -34, -20, 12, 5, 6, 'base'],
  [80, -21, 7, 24, -17, -35, -24, 12, 6, 3, 'base'],
  [73, -22, -4, 23, -10, -34, -13, 13, 4, 6, 'base'],
  [74, -22, 5, 21, -8, -34, -24, 7, 4, 3, 'grouped'],
  [123, -23, -2, 22, -13, -32, -22, 12, 5, 4, 'setback'],
  [75, -23, 10, 23, -16, -34, -18, 12, 7, 2, 'arcade'],
  [124, -16, 13, 17, -28, -30, -28, 12, 5, 0, 'balconies'],
  [108, -26, -2, 25, -16, -34, -11, 10, 5, 5, 'bands'],
  [102, -17, -7, 18, -23, -35, -19, 11, 2, 5, 'piers'],
  [98, -20, -5, 22, -16, -33, -20, 12, 4, 5, 'base'],
  [118, -24, -3, 22, -15, -34, -14, 12, 5, 6, 'base'],
  [105, -22, 14, 24, -7, -34, -25, 12, 7, 3, 'setback'],
];

function photographedFacade([
  ,
  left,
  corner,
  right,
  leftRoof,
  cornerRoof,
  rightRoof,
  rows,
  leftBays,
  rightBays,
  feature,
]) {
  const scale = 1.03;
  const lerp = (a, b, t) => a + (b - a) * t;
  const detailedBase = ['base', 'rustication', 'arcade'].includes(feature);
  const grid = (start, end, holes, shade) => {
    if (!holes) return '';
    const [leftX, leftY] = start;
    const [rightX, rightY] = end;
    const height = Math.max(1, (20 - (leftY + rightY) / 2) / (rows + 1));
    const at = (u, v) => {
      const squash = lerp(0.82, 1, v);
      const x = corner + (lerp(leftX, rightX, u) - corner) * squash;
      const y = lerp(
        lerp(leftY, rightY, u),
        lerp(21 - Math.abs(leftX - corner) * 0.11, 21 - Math.abs(rightX - corner) * 0.11, u),
        v,
      );
      return [Number((x * scale).toFixed(2)), Number(y.toFixed(2))].join(' ');
    };
    const quad = (x, y, w, h) =>
      `M${at(x, y)}L${at(x + w, y)}L${at(x + w, y + h)}L${at(x, y + h)}Z`;
    const rule = (y) => `M${at(0, y)}L${at(1, y)}`;
    const segment = (x, y, x2, y2) => `M${at(x, y)}L${at(x2, y2)}`;
    const windows = [];
    const paneLines = [];
    const surrounds = [];
    const sills = [];
    const coarse = [];
    const joints = [];
    const hatch = [];

    // Draw courses in each wall plane. Interrupt the ink marks between
    // sections of stone, and use closer joints across rusticated bases.
    const courses = rows * 4;
    for (let course = 1; course < courses; course++) {
      const y = course / courses;
      const count = Math.max(2, holes * 2);
      for (let block = 0; block < count; block++) {
        const x = (block + (course % 2) * 0.4) / count;
        const end = Math.min(0.99, x + 0.83 / count);
        if (x >= end) continue;
        if ((block + course) % 4 !== 1 || y > 0.76) coarse.push(segment(x, y, end, y));
        if (block > 0 && ((y > 0.76 && detailedBase) || (block + course) % 3 === 0)) {
          joints.push(segment(x, y, x, Math.min(1, y + 0.64 / courses)));
        }
      }
    }

    for (let row = 0; row < rows; row++) {
      const v = (row + 0.52) / (rows + 1);
      const baseWindow = detailedBase && v > 0.78;
      const h = (baseWindow ? 0.68 : 0.56) / (rows + 1);
      const grouping = feature === 'grouped' ? 0.43 : baseWindow ? 0.63 : 0.54;
      for (let bay = 0; bay < holes; bay++) {
        const u = (bay + 0.22) / holes;
        const w = grouping / holes;
        windows.push(quad(u, v, w, h));
        const reveal = w * 0.18;
        surrounds.push(
          segment(u - reveal, v - h * 0.1, u + w + reveal, v - h * 0.1),
          segment(u + w + reveal, v - h * 0.1, u + w + reveal, v + h),
        );
        sills.push(segment(u - reveal, v + h * 1.12, u + w + reveal, v + h * 1.12));
        paneLines.push(segment(u + w * 0.12, v + h * 0.48, u + w * 0.89, v + h * 0.48));
        if (feature === 'piers' || feature === 'surrounds' || height > 4) {
          paneLines.push(segment(u + w * 0.47, v + h * 0.1, u + w * 0.47, v + h * 0.87));
        }
        if ((row + bay) % 4 !== 1) {
          paneLines.push(segment(u + w * 0.15, v + h * 0.15, u + w * 0.36, v + h * 0.32));
        }
        const direction = shade ? 1 : -1;
        const strokes = shade || baseWindow ? 4 : 2;
        for (let nib = 0; nib < strokes; nib++) {
          const x = u + ((nib + 0.7) * w) / (strokes + 1);
          const y = v + h * 1.27;
          hatch.push(segment(x, y, x + direction * w * 0.48, y + h * 0.23));
        }
      }
    }
    if (shade) {
      for (let i = 1; i < rows * 4; i++) {
        const y = i / (rows * 4 + 1);
        hatch.push(segment(0.91, y, 0.99, Math.min(0.996, y + 0.053)));
      }
    }
    const band = feature === 'bands' || detailedBase;
    const side = studyPath(shade ? 'shadow-wall engraved-side' : 'lit-wall face', quad(0, 0, 1, 1));
    const lines = [rule(0.028), rule(0.975)];
    const features = [];
    if (band) lines.push(rule(0.76), rule(0.79), rule(0.835), rule(0.93));
    if (feature === 'cornice') lines.push(rule(0.07), rule(0.089));
    if (feature === 'rustication') lines.push(rule(0.86), rule(0.89), rule(0.96));
    if (feature === 'setback' || feature === 'ornament') {
      const [x1, y1] = at(0.18, 0).split(' ').map(Number);
      const [x2, y2] = at(0.86, 0).split(' ').map(Number);
      features.push(studyPath('face', `M${x1} ${y1}v-3.7L${x2} ${y2 - 3.7}L${x2} ${y2}Z`));
    }
    if (feature === 'arcade') {
      for (let bay = 0; bay < holes; bay++) {
        const u = (bay + 0.16) / holes;
        lines.push(
          `M${at(u, 0.95)}L${at(u, 0.86)}Q${at(u + 0.32 / holes, 0.79)} ${at(u + 0.64 / holes, 0.86)}L${at(u + 0.64 / holes, 0.95)}`,
        );
      }
    }
    if (feature === 'balconies') {
      for (let i = 2; i < rows - 1; i++) {
        const y = (i + 1.11) / (rows + 1);
        lines.push(`M${at(0.18, y)}L${at(0.76, y)}`);
      }
    }
    return (
      features.join('') +
      side +
      studyPath('wall-course', coarse.join('')) +
      studyPath('wall-course', joints.join('')) +
      studyPath('nib-hatch', hatch.join('')) +
      studyPath('window-opening credit-surface', windows.join('')) +
      studyPath('rebate', surrounds.join('')) +
      studyPath('sill', sills.join('')) +
      studyPath('pane-glint', paneLines.join('')) +
      studyPath('joint-shadow', lines.join(''))
    );
  };
  const singleFace = !leftBays || !rightBays;
  const walls = singleFace
    ? grid([left, leftRoof], [right, rightRoof], leftBays || rightBays, false)
    : grid([left, leftRoof], [corner, cornerRoof], leftBays, true) +
      grid([corner, cornerRoof], [right, rightRoof], rightBays, false);
  return `<g class="facade-depth">${walls}</g>`;
}

// Individually drawn from the selected ground photograph, omitting passing
// cars, signs, sky, and adjacent buildings.
const groundStudies = new Map([
  [
    1,
    [
      ['engraved-side', 'M21-28l4 4v42l-4 2z'],
      ['light', 'M-23 22v-43l1-9 45 4-1 48H9V1q0-11-11-13-10 0-11 13v21z'],
      [
        'face',
        'M-26-22l47 4 5-2v-4l-2-5-46-4v8zM-25-15l48 4v3l-48-4zM-24 20h12v3h-12zm33 0h13v3H9z',
      ],
      [
        'line',
        'M-24-25l47 4m-42-8 38 3m-38 2 37 3M-22 1h8m24 3h11M-21 5h7m24 3h11M-15 1q1-16 14-16Q11-13 12 3m-23 0q1-11 10-11 5 1 7 6M-22-10h7v8h-7zm33 3h8v8h-8z',
      ],
      ['credit-trace', 'M-22-9l7 1v6l-7-1zm33 3 8 1v6l-8-1zM-16 1q2-15 15-15Q10-11 12 3'],
      [
        'edge-detail',
        'M-11-5l3 1m2-5 2 2m2-3 1 2m3-1v2m2 0v2m-29 17h9m23 3h9m-42 5h47M-19-9l3 4m29 0 4 3',
      ],
    ],
  ],
  [
    2,
    [
      ['engraved-side', 'M19-24l7-5v49l-7 5z'],
      ['light', 'M-22-12l44-13v45l-44 3zM-25 21l47-5 4 3-47 6z'],
      ['face', 'M-24-11l19-15 29 4v3l-48 13zM-23 13l43-9v8l-43 7z'],
      ['shade', 'M-21-7l39-12V9l-39 9z'],
      [
        'light',
        'M-19-7l3-1v25h-3zm7-2 3-1v25h-3zm7-2 3-1v25h-3zm7-2 3-1v25H2zm7-2 3-1v25H9zm7-2 3-1v25h-3z',
      ],
      ['credit-trace', 'M-22-12l17-12 24 3m-29 5 1-3 3 1 3-4 3 2 2-2 3 2 4-1'],
      ['line', 'M-23-8l46-13m-47 32l43-9m-43 16 43-7m-40 8v3m7-5v4m6-5v4m7-5v4m7-5v4m7-5v4'],
      ['edge-detail', 'M-18-7v23m7-25v24m7-26v25m7-27v25m7-27v25m7-27v25m-39 14 43-6'],
    ],
  ],
  [
    14,
    [
      [
        'face',
        'M-35 18L36-3v4l-71 21zM-13 24v-43l12-3v43l-2 1V-7q-3-5-7 2v28zM-32 24v-13l4-1v13h-1v-8l-2 1v8z',
      ],
      ['engraved-side', 'M-1-22l2 2v41l-2 1zM-13-19l2 1v41l-2 1z'],
      ['line', 'M-35 18q11-4 22-37q20-3 49-15M-35 19q12-3 24-35 22-2 47-14M-33 21 36 0'],
      ['credit-trace', 'M-35 18 36-3'],
      [
        'edge-detail',
        'M-28 15v2m3-5v4m3-8v8m3-13v11m3-17v16M2-23V7m4-31V6m4-31V5m4-32V4m4-32V3m4-32V2m4-33V0m4-33V-1m4-34V-3M-30 25h16m6 0h16m5-1h13',
      ],
    ],
  ],
  [
    18,
    [
      [
        'face',
        'M-37-3v-16q15-5 40-8l34 4v45h-8v-15q-8-13-20 0v14H3V9q-8-12-16 0v12h-6V12q-7-10-14 0v9h-4z',
      ],
      ['light', 'M-33 21v-9q7-10 14 0v9zm20 0V9q8-12 16 0v12zm22 0V7q12-13 20 0v14z'],
      [
        'line',
        'M-37-9q17 2 20 20M-15-20q16 2 23 26M4-27Q21-22 37-5M-17 22V11m22 10V8m26 13V7M-32 14h12m8-1H2m8-2h18',
      ],
      ['credit-trace', 'M-34 11q7-13 15 0m5-2q8-15 18 0m4-2q11-17 23 0'],
      [
        'edge-detail',
        'M-32 6q6-4 11-1m-10-2Q-27 0-22 1M-11 4q7-6 13-1m-11-2q4-5 10-1M13 2q7-7 15-2m-11-3q5-4 10-1M-33 17h13m9-1H1m10-1h16',
      ],
    ],
  ],
  [
    46,
    [
      ['engraved-side', 'M16-8l7-5v32l-7 3z'],
      ['light', 'M-18 22V-8L0-23 16-8v30zM-5-20v-8q5-7 9 0v8z'],
      ['shade', 'M-6 20V4q5-9 11 0v16zM-14 2v-5q2-4 4 0v5zm24 0v-5q2-4 4 0v5z'],
      [
        'line',
        'M-3-19h6m-4-17v9m-3-6h6M-2-28v7m-16 13 34 .6M-3-11a3 3 0 1 1 6 0 3 3 0 1 1-6 0m-2-1h4m-2-2v4M-7 22H7m-16 2H9m-18-9h8m10 0h8',
      ],
      [
        'edge-detail',
        'M-17-5h30m-30 4h7m22 0h3m-30 4h27m-29 4h10m10 0h9m-29 4h9m11 0h9m-31 7h9m11 0h9M-4 5v15m3-16v16m3-15v15',
      ],
    ],
  ],
  [
    65,
    [
      ['face', 'M-21 6v-16h42V6zm-7 0h56l4 9h-64zM-28-11h56v3h-56z'],
      ['shade', 'M-17-7h34V3h-34z'],
      [
        'line',
        'M-35 22h70m-66-2h62m-59-2h56m-54-2h52m-48-2h44M-25 9l50-1m-48 4h46M-20-8h40m-40 12h40',
      ],
      ['credit-trace', 'M-15 1l4-4 2 .5 3-3 3 3 3-2 4 2 2-1 5 4m-25 0 28-1'],
      ['edge-detail', 'M-25-10h50M-24 7l-4 7m53-7 4 7M-18-1l2 2m19-5 2 4m5-4 4 3'],
    ],
  ],
  [
    133,
    [
      ['face', 'M-33 11V-4l19-4v-4h7v4H8v-4h7v6l18 4v13z'],
      ['light', 'M-14 10v-20h6v20zm23 0v-20h6v20zM-5 10V2H6v8z'],
      [
        'shade',
        'M-31 3h15v3h-15zm47 0h15v3H16zM-31-2l15-3v3l-15 3zM16-3l15 3v-2l-15-3zM-6-5H7v4H-6z',
      ],
      [
        'line',
        'M-34 11h68M-9 13H9m-23-25h6m17 0h6M-28 3v3m4-3v3m4-3v3m38-3v3m4-3v3m4-3v3M-3 2v8m6-8v8',
      ],
      ['edge-detail', 'M-32 8h17m31 0h16m-45-11h4m18 0h4m-26-3h4m18 0h4'],
    ],
  ],
  [
    142,
    [
      ['engraved-side', 'M-6-19l34 9v23l-34 4z'],
      ['face', 'M-24 20V-7l10-3v-10l9-4v42zm1-1 17-2 35-5v6l-35 5z'],
      ['light', 'M-14-20l9-4v42l-9 2zM-4-9l28 7v5L-4-4z'],
      ['line', 'M-4 0l27 6m-24-14v5m5-4v5m5-4v5m5-4v5m5-4v5m-28-14v21m-10-9v13m19-3v12m-25 4 50-6'],
      ['edge-detail', 'M-3-15l27 7m-28-5 27 7M-21-2v13m1-13v13m1-14v13m-2 5 3-1'],
    ],
  ],
  [
    144,
    [
      ['face', 'M-34 10V-8l18-2v2l18-2 11 3 19-5v21z'],
      ['shade', 'M-33-6h12v4h-12zm18 1 12-1v11l-12 1zM0-7l12 3v9L0 2zM15-6l14-4v4l-14 4z'],
      ['light', 'M-34 7h67v4h-67zM-16-9v19h2V-9zm14 0v19h2V-9zm14 3v15h2V-6z'],
      [
        'line',
        'M-33-3l12-1m-11 1v3m3-3v3m3-3v3m3-3v3m13-5v9m4-9v9m7-9v8m4-7v8m4-7v8m9-11v3m5-4v3m4-4v3',
      ],
      ['edge-detail', 'M-35 12h70m-67-4h18m14 0h12m5 0h14'],
    ],
  ],
  [
    152,
    [
      ['engraved-side', 'M-29-7l19-8L24-6l8 10v12l-35 5-26-6z'],
      ['face', 'M-31-8l20-8 35 8 6 6-31-1zM-30 3l24-6 35 6v7l-30-5-29 5z'],
      ['light', 'M-21 13V8l15-3v13zm15 5V5l30 5v5z'],
      [
        'line',
        'M-30-5l24-6 36 8m-60 3 28-5 30 5m-52 7 20-4 29 6m-32-6v17M2 7v10m7-8v7m9-6v6M-27 16-2 21l33-5',
      ],
      ['edge-detail', 'M-26-3l22-6 27 5m-45 14 10-3m12 3 6 1m10 1 8 2'],
    ],
  ],
]);

const morePhotoStudies = [
  [
    33,
    [
      ['engraved-side', 'M-32-6l15-14v32l-15 11z'],
      ['light', 'M-17-20l45 3v34l-45-5zM-19-16l49 3v4l-49-3z'],
      ['shade', 'M-19 12l48 5 5 5-55-6z'],
      [
        'face',
        'M-16-8l43 3v3l-43-3zm3 3 2 .2V9l-2-.2zm7 .4 2 .2V10l-2-.2zm7 .4 2 .2V11l-2-.2zm7 .4 2 .2V12l-2-.2zm7 .4 2 .2V13l-2-.2zm7 .4 2 .2V14l-2-.2z',
      ],
      [
        'line',
        'M-3 12V7q5-9 10 1v5M-28-8v26m5-31v27m5-33v29M-17-18l45 3m-44 8 41 3m-38-12v5m7-4v5m7-5v6m7-5v6m7-5v5m7-4v5M-19 16l52 6m-49-4 48 6',
      ],
      [
        'credit-trace',
        'M-18 15l-1-3 2-3 2 1 2 4zm10 1v-4l2-2 2 2 1 4zm24 2v-3l2-2 2 2 1 4zm9 1 1-4 2-1 2 3v2z',
      ],
    ],
  ],
  [
    55,
    [
      ['engraved-side', 'M10-9l20-7v24l-20 7z'],
      ['face', 'M-33 13V-4l43-5v24z'],
      ['shade', 'M-31-1l40-5v4l-40 5zM-29 10V5L7 1v10zM15-7l15-5v4l-15 5z'],
      [
        'line',
        'M-28 4v8m6-8v8m6-9v8m6-9v8m6-9v8m6-9v8m6-9v9M-28 0v3m5-4v3m5-3v3m5-4v3m5-4v3m5-4v3m5-4v3m5-3v3',
      ],
      ['edge-detail', 'M-32 13l43 2 19-7m-38 6 5-1m-21 1 11-.8'],
    ],
  ],
  [
    62,
    [
      ['engraved-side', 'M-30-7l45-14v37L-30 24z'],
      ['face', 'M11 17v-32l9-10 9 8v32zM7 18v-42h3v-7l5-4 4 4v7h4v39z'],
      ['light', 'M-31 22l43-7v4l-43 8zM8-24h14l-1 6H9z'],
      [
        'line',
        'M-28 20V7q2-4 4-1v13m4 0V5q2-4 4-1v14m4-1V3q2-4 4-1v14m4 0V1q2-4 4-1v14m4 0V-1q2-4 4-1v14M-31-4l44-13m-43 17L8-9M13-22v-6q2-3 4 0v4M15 17V8q2-4 4 0v8m5-1V5q2-5 4 0v9',
      ],
      ['edge-detail', 'M10-19h12m-13 15 12-2m-43 4 18-5m-21 19 36-7'],
    ],
  ],
  [
    66,
    [
      ['light', 'M-23 19v-1l5-3h36l5 3v4h-46zM-14-22h28v25h-28z'],
      [
        'face',
        'M-8 15l2-7 2-9-1-5-4-6-1-4 2-1 3 5 4 3 1-1-1-4 2-3 3 1 1 4 5-2 3-7 2 1-2 8-7 6 1 13 2 8zM-22 16l4-10 3-2 3 3 3 8zm32 0 2-8 4-3 2 3 4 2 2 6z',
      ],
      ['credit-trace', 'M-7 14l4-10m0 9 3-11m-1 10 4-9m11 9 2-5 5 6m-37-2 3-5 2 5'],
      ['edge-detail', 'M-21 18h42m-41 2h41m-38-20 3-8m-3 4 2-2m24 4v3m-5-15 3-3'],
    ],
  ],
  [
    120,
    [
      ['light', 'M-36 17V-18h72v35z'],
      [
        'shade',
        'M-9 17V-4q9-12 18 0v21zM-31 1h12v12h-12zm50 0h12v12H19zM-31-13h12v10h-12zm50 0h12v10H19z',
      ],
      ['face', 'M-14 2q0-10 14-10T14 2l-4 4Q0-1-10 6z'],
      [
        'line',
        'M-34-14h68m-69 4h22m26 0h22m-70 4h20m30 0h20m-70 4h17m36 0h17m-70 18h23m24 0h23M-2 4v13m4-13v13',
      ],
      [
        'edge-detail',
        'M-10-8q10-12 20 0m-24 4q14-16 28 0m-46 8v7m6-7v7m50-7v7m6-7v7M-12 18h24m-26 2h28',
      ],
    ],
  ],
  [
    161,
    [
      ['light', 'M-36 20l16-20 40-2 16 22z'],
      ['engraved-side', 'M-36 20v-32l16 2V0zm72 0v-34l-16 4v8z'],
      ['face', 'M-20 1v-13l40-1V-2z'],
      ['line', 'M-3 1v-10h6V0M-34-5l11 1m-11 4 9-2m56-6 5-2m-7 6 7-3m-15 8 12 14m-48-12-14 14'],
      [
        'credit-trace',
        'M-24 6l48-2m-53 9 58-1m-65 7h72M-21 15l4-12m9 14 4-15m10 16L4 2m15 17L13 2',
      ],
      ['edge-detail', 'M-20 12l9 0-1 3-11 0zm20 0h10l1 4H0zm-5-6h7l1 3h-9zm17-1h6l2 3h-7z'],
    ],
  ],
];
morePhotoStudies.forEach(([id, study]) => groundStudies.set(id, study));

groundStudies.set(19, [
  ['face', 'M-34 18v-26q15-14 36-12 21 2 32 11v26z'],
  [
    'shade',
    'M-30 4V-4q4-8 8 0v7zm10-1V-6q5-8 9 0V2zm11-1V-8q5-8 9 0V2zm11 0V-8q5-8 9 0v10zm11 0V-6q5-8 9 0v9zm11 1V-3q5-7 8 0v7z',
  ],
  [
    'line',
    'M-32-7q18-14 35-12 17 2 30 10M-32 5q33-4 64 0m-65 8q32-2 66 0M-32 17q32-2 65 0M-28 14v-2q3-6 7 0v2m2 0v-3q4-6 8 0v3m2 0v-3q4-6 8 0v3m2 0v-3q4-6 8 0v3m2 0v-3q4-6 8 0v3m2 0v-2q4-5 8 0v2',
  ],
  [
    'edge-detail',
    'M-30-1h8m2-2h9m2-2h9m3 0h8m2 2h9m2 2h8m-59-1v7m11-9v8m11-10v9m11-9v9m11-7v8m11-6v7',
  ],
]);
groundStudies.set(22, [
  ['face', 'M-36-19l72 11v27l-72-7z'],
  ['shade', 'M-35-16l70 11v8l-70-9zM-34 1l68 7v7l-68-5z'],
  ['light', 'M-36 12l72 7v3l-72-7zM-36-9l72 10v3L-36-6z'],
  [
    'line',
    'M-35-19l71 11m-57-8v33m20-30v32m16-29v31m14-29v29M-34 9l69 7M-17-7q4 .2 6-3m-7 4q5 1 8-2m14 5q3 0 5-3m-6 4q4 1 7-2m13 4q4 1 6-2',
  ],
  [
    'edge-detail',
    'M-29 3l4 .3m3 .2 5 .5m3 .3 5 .4m4 .4 4 .3m4 .4 5 .4m4 .3 5 .4m2 .4 5 .3m4 .4 5 .4',
  ],
]);
groundStudies.set(40, [
  ['engraved-side', 'M-36-4h18v-6H-5v25h-13V4h-18zM-4-14h40v31H26V0H8v17H-4z'],
  ['face', 'M-18-4h14v4h-14zM-17-10h13v5h-9zM8 1h18v15H8z'],
  ['light', 'M-36 5h9v9h-9zM24 0h2v15h-2z'],
  [
    'line',
    'M-36-1h18m-17 3h17m15-11h39m-40 3h40m-40 3h40m-40 3h40m-37 7h8m-8 4h8m20-7h9m-9 4h9m-9 3h9m-9 4h9M12 3v11m4-12v12m4-13v13',
  ],
  ['edge-detail', 'M-31-4v3m4 0v3m7-6v3m-5 3v3m27-19v5m5 0v3m4-8v5m6 0v3m5-8v5m6 0v3m4-8v5'],
]);

export const photoViews = new Map(
  taxPhotoViews.map((view) => [view[0], etchSurfaces(photographedFacade(view))]),
);
groundStudies.forEach((paths, id) => {
  const drawing = paths.map(([kind, path]) => studyPath(kind, path)).join('');
  const hasCredit = paths.some(([kind]) => kind === 'credit-trace');
  photoViews.set(
    id,
    hasCredit
      ? etchSurfaces(drawing)
      : etchSurfaces(drawing).replace(
          /class="(face|light|engraved-side)"/,
          'class="$1 credit-surface"',
        ),
  );
});
