import { svg } from './svg';

function nearestShorePoint(points, { x, y }) {
  let closest = { index: 0, distance: Infinity };
  points.forEach(([px, py], index) => {
    const distance = (px - x) ** 2 + (py - y) ** 2;
    if (distance < closest.distance) closest = { index, distance };
  });
  return closest;
}

export function setupShorelines(shoreline, geography, sites) {
  const completedOutlines = svg('g', { class: 'shorelines-completed', style: 'display:none' });
  const tracingOutlines = svg('g', { class: 'shorelines-tracing' });
  shoreline.append(tracingOutlines, completedOutlines);
  const outlineTraces = Object.entries(geography).flatMap(([borough, path]) => {
    completedOutlines.append(svg('path', { class: 'shore', 'data-borough': borough, d: path }));
    const rings = path.match(/M[^Z]+Z/g).map((ring) => {
      const points = [...ring.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map(([, x, y]) => [+x, +y]);
      if (points[0].every((value, index) => value === points.at(-1)[index])) points.pop();
      const area =
        Math.abs(
          points.reduce((sum, [x, y], index) => {
            const [nx, ny] = points[(index + 1) % points.length];
            return sum + x * ny - nx * y;
          }, 0),
        ) / 2;
      return { points, area, sites: new Map() };
    });
    // Trace the main landmasses. Outlying islets and interior rings enter with the completed map.
    const largest = Math.max(...rings.map((ring) => ring.area));
    const coastlines = rings.filter((ring) => ring.area >= largest * 0.05);
    for (const { position, project } of sites) {
      if (!position.anchor || position.borough !== borough) continue;
      const nearest = coastlines
        .map((ring) => ({ ring, ...nearestShorePoint(ring.points, position) }))
        .sort((a, b) => a.distance - b.distance)[0];
      nearest.ring.sites.set(project.id, { year: project.year, index: nearest.index });
    }
    return coastlines
      .filter((ring) => ring.sites.size)
      .map(({ points, sites }) => {
        const byYear = [...sites.values()].sort((a, b) => a.year - b.year);
        const first = byYear[0];
        const ordered = [...points.slice(first.index), ...points.slice(0, first.index)];
        const second = byYear.find((site) => site.index !== first.index);
        const next = second ? (second.index - first.index + points.length) % points.length : 0;
        const followRingOrder = next <= points.length / 2;
        const route = [
          ordered[0],
          ...(followRingOrder ? ordered.slice(1) : ordered.slice(1).reverse()),
          ordered[0],
        ];
        const distances = [0];
        for (let i = 1; i < route.length; i++) {
          distances.push(
            distances[i - 1] +
              Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]),
          );
        }
        const stroke = svg('path', {
          class: 'shore',
          'data-borough': borough,
          'stroke-linecap': 'round',
        });
        tracingOutlines.append(stroke);
        return { stroke, route, distances, years: byYear.map((site) => site.year) };
      });
  });

  return function renderShorelines(year, showCompletedOutlines) {
    completedOutlines.style.display = showCompletedOutlines ? '' : 'none';
    tracingOutlines.style.display = showCompletedOutlines ? 'none' : '';
    for (const { stroke, route, distances, years } of outlineTraces) {
      const total = years.filter((projectYear) => projectYear <= year).length;
      stroke.style.display = total ? '' : 'none';
      if (!total || showCompletedOutlines) continue;
      const elapsed = (year - years[0]) / (2020 - years[0]);
      const fraction = Math.min(0.98, 0.65 * elapsed + (0.35 * total) / years.length);
      const length = distances.at(-1) * fraction;
      const end = distances.findIndex((distance) => distance >= length);
      const [x, y] = route[end - 1];
      const [nx, ny] = route[end];
      const t = (length - distances[end - 1]) / (distances[end] - distances[end - 1]);
      const tip = [(x + (nx - x) * t).toFixed(2), (y + (ny - y) * t).toFixed(2)];
      stroke.setAttribute(
        'd',
        `M${[...route.slice(0, end), tip].map((point) => point.join(' ')).join('L')}`,
      );
    }
  };
}
