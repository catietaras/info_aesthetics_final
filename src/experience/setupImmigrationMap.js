import census from '../data/census.json';

const censusHoldMs = 5000;
const fillTransitionMs = 1200;
const mapSampleScale = 2;

const { rows } = census;
const sources = new Map(census.sources.map((source) => [source.id, source]));
const firstYear = rows[0].year;
const lastYear = rows.at(-1).year;
const format = new Intl.NumberFormat('en-US');

// Sample the outline from bottom to top so the fill can be measured by land area.
function measureLandArea(outlines, view) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(view.width * mapSampleScale);
  canvas.height = Math.ceil(view.height * mapSampleScale);

  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.scale(mapSampleScale, mapSampleScale);
  context.translate(-view.x, -view.y);
  context.fillStyle = '#000';

  for (const outline of outlines) {
    context.fill(new Path2D(outline.getAttribute('d')), 'evenodd');
  }

  const { width, height } = canvas;
  const pixels = context.getImageData(0, 0, width, height).data;
  const areaFromBottom = [0];

  for (let y = height - 1; y >= 0; y--) {
    let area = 0;
    for (let x = 0; x < width; x++) {
      area += pixels[(y * width + x) * 4 + 3] / 255;
    }
    areaFromBottom.push(areaFromBottom.at(-1) + area);
  }

  return areaFromBottom;
}

function fillHeightFor(fraction, areaFromBottom, fullHeight) {
  if (fraction >= 1) return fullHeight;
  if (fraction <= 0) return 0;

  const wantedArea = fraction * areaFromBottom.at(-1);
  let low = 1;
  let high = areaFromBottom.length - 1;

  // Find the first sampled row that reaches the desired area.
  while (low < high) {
    const middle = (low + high) >> 1;
    if (areaFromBottom[middle] < wantedArea) low = middle + 1;
    else high = middle;
  }

  const areaBelowRow = areaFromBottom[low - 1];
  const rowArea = areaFromBottom[low] - areaBelowRow;
  const partialRow = rowArea ? (wantedArea - areaBelowRow) / rowArea : 0;
  return (low - 1 + partialRow) / mapSampleScale;
}

export function setupImmigrationMap(root, onInteraction) {
  const screen = root.querySelector('.opening-outline-screen');
  const slider = screen.querySelector('.immigration-year-slider');
  const yearLabel = screen.querySelector('.immigration-year');
  const residents = screen.querySelector('.immigration-residents');
  const coverage = screen.querySelector('.immigration-coverage');
  const sourceLink = screen.querySelector('.immigration-current-source');
  const fill = screen.querySelector('.immigration-map-fill');
  const svg = screen.querySelector('.opening-outline-svg');

  const view = svg.viewBox.baseVal;
  const areaFromBottom = measureLandArea(screen.querySelectorAll('.opening-outline-shore'), view);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let index = 0;
  let fillFrame = null;

  function paintFill(fraction) {
    const height = fillHeightFor(fraction, areaFromBottom, view.height);
    fill.dataset.residentFraction = fraction.toFixed(8);
    fill.setAttribute('y', fraction >= 1 ? view.y : view.y + view.height - height);
    fill.setAttribute('height', height);
  }

  function cancelFillAnimation() {
    cancelAnimationFrame(fillFrame);
    fillFrame = null;
  }

  function setFill(fraction, animate) {
    cancelFillAnimation();
    fill.dataset.targetResidentFraction = fraction.toFixed(8);
    const from = Number(fill.dataset.residentFraction ?? fraction);

    if (!animate || reducedMotion.matches || Math.abs(from - fraction) < 1e-7) {
      paintFill(fraction);
      return;
    }

    const began = performance.now();
    function frame(now) {
      const progress = Math.min(1, (now - began) / fillTransitionMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      paintFill(from + (fraction - from) * eased);
      fillFrame = progress < 1 ? requestAnimationFrame(frame) : null;
    }

    fillFrame = requestAnimationFrame(frame);
  }

  function settleTime() {
    const current = Number(fill.dataset.residentFraction);
    const target = Number(fill.dataset.targetResidentFraction);
    return !reducedMotion.matches && Math.abs(current - target) >= 1e-7 ? fillTransitionMs : 0;
  }

  function renderCensusYear({ animate = false } = {}) {
    const row = rows[index];
    const source = sources.get(row.source_ids[0]);
    const progress = ((row.year - firstYear) / (lastYear - firstYear)) * 100;

    slider.value = String(row.year);
    yearLabel.value = String(row.year);
    residents.value = format.format(row.count);
    coverage.textContent = row.all_five_boroughs ? 'All Five Boroughs' : 'New York & Brooklyn Cities';
    sourceLink.href = source.url;
    sourceLink.textContent = `${row.year} census source`;
    slider.style.setProperty('--immigration-progress', `${progress}%`);
    slider.setAttribute(
      'aria-valuetext',
      `${row.year} census; ${residents.value} residents born in Italy; ${row.scope}`,
    );
    setFill(row.count / census.benchmark_count, animate);
    svg.setAttribute(
      'aria-label',
      `${row.year} census: ${residents.value} residents born in Italy. Coverage: ${row.scope}. Fill compares totals with 1930, not settlement locations.`,
    );
    screen.dataset.immigrationYear = String(row.year);
    screen.dataset.censusCoverage = row.all_five_boroughs
      ? 'five-boroughs'
      : 'pre-consolidation-cities';
  }

  const hasNext = () => index < rows.length - 1;

  slider.addEventListener('input', () => {
    const requestedYear = Number(slider.value);
    index = rows.reduce((closest, row, candidate) => {
      const candidateDistance = Math.abs(row.year - requestedYear);
      const closestDistance = Math.abs(rows[closest].year - requestedYear);
      return candidateDistance < closestDistance ? candidate : closest;
    }, 0);
    renderCensusYear();
    onInteraction();
  });

  screen.querySelector('.immigration-sources').addEventListener('toggle', (event) => {
    if (event.currentTarget.open) onInteraction();
  });

  renderCensusYear();
  return {
    hasNext,
    delay: censusHoldMs,
    settleTime,
    advance() {
      index += 1;
      renderCensusYear({ animate: true });
    },
    reset() {
      index = 0;
      renderCensusYear();
    },
    pause: cancelFillAnimation,
    resume: () => setFill(Number(fill.dataset.targetResidentFraction), true),
    settle: renderCensusYear,
  };
}
