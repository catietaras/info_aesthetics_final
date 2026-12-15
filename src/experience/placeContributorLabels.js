import projectSizeMeasurements from '../data/project-size-measurements.json';
import mappedCorridors from '../data/mapped-corridors.json';
import citywidePlacementPlans from '../data/citywide-placement-plans.json';
import contributorLabelLayout from '../data/contributor-label-layout.json';
import { compactProjectName, fullContributorName, projectName } from './contributorNames';
import { svg } from './svg';

const projectSizeBands = {
  B1: { fontSize: 3, fontWeight: 400, tier: 'small' },
  B2: { fontSize: 3, fontWeight: 400, tier: 'small' },
  B3: { fontSize: 5.1, fontWeight: 400, tier: 'medium' },
  B4: { fontSize: 9, fontWeight: 700, tier: 'large' },
  B5: { fontSize: 9, fontWeight: 700, tier: 'large' },
};

export function placeContributorLabels(root, { generationStudy, projectById, projectPositions }) {
  const wordLayer = root.querySelector('.contributor-words');
  const routeDefs = root.querySelector('.atlas-map defs');

  // Use the reviewed layout in map coordinates. Packing canvas glyphs at runtime
  // makes dense placements depend on the browser's font rasterization.
  const audit = [];
  const contributorWords = [];
  const crossingWords = [];
  const allContributorWords = contributorLabelLayout.map((layout) => {
    const { id, box, angle, route, hitPath, crossing, landSection, shoreOverlap = false } = layout;
    const [x, y] = layout.center;
    const center = { x, y };
    const project = projectById.get(id);
    const positions = projectPositions.get(id);
    const site = positions[0];
    const plan = citywidePlacementPlans[id];
    const measurement = projectSizeMeasurements[id];
    const { fontSize: size, fontWeight: weight, tier } = projectSizeBands[measurement.band];
    const name = projectName(project);
    const fullName = fullContributorName(project);
    const displayName = compactProjectName(name);
    const boroughs = [...new Set(positions.map((position) => position.borough))];
    const distance = Math.hypot(x - site.x, y - site.y);
    const [left, top, width, height] = box;

    const group = svg('g', {
      class: 'contributor-word',
      'data-project-id': id,
      'data-map-name': name,
      'data-size-band': measurement.band,
      'data-size-feet': measurement.feet,
      'data-size-tier': tier,
      'data-font-size': size,
      'data-font-weight': weight,
      'data-boroughs': (route ? [site.borough] : boroughs).join('|'),
      'data-display-name': displayName,
      'data-name-format': 'surname',
      'data-full-name': fullName,
      'data-spatial-type': plan.type,
      'data-offset-m': Math.round(distance * 78.2),
      'aria-label': `${name}, ${project.name}`,
      role: 'button',
      tabindex: '0',
      style: `--name-weight:${weight}`,
    });
    const text = svg('text', { 'font-size': size });
    const label = svg('rect', { x: left, y: top, width, height, 'pointer-events': 'none' });
    const word = { group, text, label, size, name, center, boroughs, projects: [project], visibleProjects: [] };

    if (crossing) {
      group.classList.add('crossing-word', id === 63 ? 'tunnel-word' : 'bridge-word');
      group.dataset.crossing = id;
      if (crossing === 'reviewed') group.dataset.crossingPlacement = 'reviewed-crossing';
      const lettering = svg('g', {
        class: 'crossing-lettering',
        transform: `translate(${x} ${y}) rotate(${angle})`,
      });
      label.setAttribute('class', 'crossing-label-paper');
      label.setAttribute('rx', 2);
      label.removeAttribute('pointer-events');
      text.setAttribute('y', size * 0.3);
      text.setAttribute('aria-hidden', 'true');
      text.setAttribute('pointer-events', 'none');
      text.textContent = displayName;
      lettering.append(label, text);
      group.append(lettering);
      word.box = rotatedBox(center, angle, width, height);
      crossingWords.push(word);
    } else if (route) {
      group.classList.add('route-word');
      group.dataset.borough = site.borough;
      group.dataset.anchorX = site.x;
      group.dataset.anchorY = site.y;
      const corridor = mappedCorridors[id];
      const segment = corridor.lines[route.lineIndex];
      const points = route.reversed ? [...segment].reverse() : segment;
      const path = svg('path', {
        id: `bbh-citywide-name-route-${id}`,
        d: `M${points.map((point) => point.join(' ')).join('L')}`,
      });
      routeDefs.append(path);
      text.setAttribute('letter-spacing', 'normal');
      text.setAttribute('dy', size * (0.3 + route.normalOffsetEm));
      const lettering = svg('textPath', {
        href: `#${path.id}`,
        'text-anchor': 'middle',
        method: 'align',
        spacing: 'exact',
        startOffset: route.offset,
      });
      lettering.textContent = displayName;
      text.append(lettering);
      group.append(label, svg('path', {
        class: 'route-label-hit',
        d: hitPath,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': size * 1.3,
        'pointer-events': 'stroke',
      }), text);
      group.dataset.routeSource = corridor.source;
      group.dataset.routeLine = route.lineIndex;
      group.dataset.routeOffset = route.offset;
      group.dataset.routeNormalOffsetEm = route.normalOffsetEm;
      contributorWords.push(word);
    } else {
      group.dataset.borough = plan.placement_borough;
      group.dataset.anchorX = plan.anchor.x;
      group.dataset.anchorY = plan.anchor.y;
      group.dataset.landSection = landSection;
      group.dataset.shoreOverlap = String(shoreOverlap);
      group.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
      label.setAttribute('rx', 1);
      const line = svg('tspan', { x: 0, y: size * 0.3 });
      line.textContent = displayName;
      text.append(line);
      group.append(label, text);
      word.box = rotatedBox(center, angle, width, height);
      contributorWords.push(word);
    }

    let rule = route ? 'route' : plan.rule;
    let fallback = '';
    if (plan.rule === 'route' && !route) {
      rule = 'site_fallback';
      fallback = 'No readable route segment at the unchanged measured font size.';
    }
    if (plan.rule === 'route_tangent' && Math.abs(angle - plan.angle) > 1) {
      rule = 'site_fallback';
      fallback = 'The route-aligned angle could not be packed legibly at the unchanged measured font size.';
    }
    group.dataset.placementRule = rule;
    audit.push({
      id,
      surname: displayName,
      full_credit: fullName,
      spatial_type: plan.type,
      planned_rule: plan.rule,
      rendered_rule: rule,
      center,
      angle: angle ?? null,
      approximate_displacement_feet: Math.round((distance * 78.2 * 3.280839895) / 25) * 25,
      planned_anchor: plan.anchor,
      fallback_reason: fallback,
      route: route ? { ...route, center, source: mappedCorridors[id].source } : null,
      font_size: size,
      font_weight: weight,
      measurement_band: measurement.band,
      shore_overlap: shoreOverlap,
    });

    wordLayer.append(group);
    return word;
  });

  // Case-study labels can use documented sites without a reviewed timeline size.
  const labelFont = document.createElement('canvas').getContext('2d');
  labelFont.font = '700 5.1px Georgia';
  const generationOnlyWords = generationStudy.projects
    .filter(({ id }) => !projectById.has(id))
    .map((project) => {
      const positions = generationStudy.placements.filter(({ project: id }) => id === project.id);
      const { x, y, borough } = positions[0];
      const name = projectName(project);
      const displayName = compactProjectName(name);
      const size = 5.1;
      const halfWidth = labelFont.measureText(displayName).width / 2 + size * 0.1 + 0.35;
      const halfHeight = size * 0.6 + 0.35;
      const group = svg('g', {
        class: 'contributor-word',
        'data-project-id': project.id,
        'data-borough': borough,
        role: 'button',
        tabindex: '0',
        transform: `translate(${x} ${y})`,
        style: '--name-weight:700',
      });
      const text = svg('text', { 'font-size': size, y: size * 0.3 });
      text.textContent = displayName;
      group.append(
        svg('rect', {
          x: -halfWidth,
          y: -halfHeight,
          width: 2 * halfWidth,
          height: 2 * halfHeight,
          rx: 1,
          'pointer-events': 'none',
        }),
        text,
      );
      return {
        group,
        text,
        size,
        name,
        center: { x, y },
        projects: [project],
        visibleProjects: [],
        positions,
        generationOnly: true,
      };
    });

  const allWords = [...allContributorWords, ...generationOnlyWords];
  const wordByElement = new Map(allWords.map((word) => [word.group, word]));
  const generationWords = allWords.filter((word) =>
    generationStudy.bandByProject.has(word.projects[0].id),
  );
  for (const word of generationWords) {
    word.group.dataset.generation = generationStudy.bandByProject.get(word.projects[0].id);
    word.group.style.setProperty(
      '--generation-label-scale',
      word.size <= 3 ? 1.5 : word.size <= 5.1 ? 1.24 : 1.12,
    );
  }

  root.citywidePlacementAudit = audit.sort((a, b) => a.id - b.id);
  root.dataset.citywidePlacementStudy = 'true';

  function citywideRelatedLabelBoxes(borough) {
    return contributorWords
      .filter((word) => word.box && word.boroughs.length > 1 && word.boroughs.includes(borough))
      .map((word) => word.box);
  }

  return {
    wordLayer,
    contributorWords,
    crossingWords,
    generationOnlyWords,
    generationWords,
    wordByElement,
    citywideRelatedLabelBoxes,
  };
}

function rotatedBox({ x, y }, angle, width, height) {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const rotatedWidth = width * cos + height * sin;
  const rotatedHeight = width * sin + height * cos;
  return {
    x: x - rotatedWidth / 2,
    y: y - rotatedHeight / 2,
    width: rotatedWidth,
    height: rotatedHeight,
  };
}
