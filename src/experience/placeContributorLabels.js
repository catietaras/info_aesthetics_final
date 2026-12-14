import projectSizeMeasurements from '../data/project-size-measurements.json';
import mappedCorridors from '../data/mapped-corridors.json';
import citywidePlacementPlans from '../data/citywide-placement-plans.json';
import { compactProjectName, fullContributorName, projectName } from './contributorNames';
import { svg } from './svg';

const projectSizeBands = {
  B1: {
    fontSize: 3,
    fontWeight: 400,
    tier: 'small',
  },
  B2: {
    fontSize: 3,
    fontWeight: 400,
    tier: 'small',
  },
  B3: {
    fontSize: 5.1,
    fontWeight: 400,
    tier: 'medium',
  },
  B4: {
    fontSize: 9,
    fontWeight: 700,
    tier: 'large',
  },
  B5: {
    fontSize: 9,
    fontWeight: 700,
    tier: 'large',
  },
};

export function placeContributorLabels(
  root,
  { atlas, generationStudy, projectById, projectPositions },
) {
  const lookup = (selector) => root.querySelector(selector);

  // One label per project. Font size is an ordinal physical-size band;
  // location, contributor frequency and available space never change it.
  const wordLayer = lookup('.contributor-words');
  const crossingLabelPlans = new Map([
    [3, { offset: 0, span: [485.29, 134.17, 25] }],
    [9, { offset: -9, along: 17, span: [435, 339.5, 53] }],
    [14, { offset: 14 }],
    [18, { offset: -11, span: [475.1, 268.8, 29] }],
    [24, { offset: -12 }],
    [26, { offset: -11, span: [648.8, 126.5, 17] }],
    [57, { offset: 13 }],
    [63, { offset: 10, along: 20 }],
    [121, { offset: -15, toward: 'Queens' }],
    [162, { offset: -13 }],
  ]);
  const labelFont = document.createElement('canvas').getContext('2d');

  function measureLabel(name, size, weight = 700) {
    labelFont.font = `${weight} ${size}px Georgia`;
    return {
      halfWidth: labelFont.measureText(name).width / 2 + size * 0.1 + 0.35,
      halfHeight: size * 0.6 + 0.35,
    };
  }
  function measuredAttributes(project, name) {
    const measurement = projectSizeMeasurements[project.id];
    const band = projectSizeBands[measurement.band];
    return {
      'data-project-id': project.id,
      'data-map-name': name,
      'data-size-band': measurement.band,
      'data-size-feet': measurement.feet,
      'data-size-tier': band.tier ?? measurement.band,
      'data-font-size': band.fontSize,
      'data-font-weight': band.fontWeight ?? 700,
      style: `--name-weight:${band.fontWeight ?? 700}`,
    };
  }

  // Pack actual ink and its white halo, rather than reserving the empty
  // corners of every rotated text rectangle. This keeps fixed size bands
  // readable in dense neighborhoods without shrinking individual names.
  const maskResolution = 4,
    maskPadding = 64;
  const maskView = lookup('.atlas-map').getAttribute('viewBox').trim().split(/[ ,]+/).map(Number);
  const maskWidth = Math.ceil((maskView[2] + maskPadding * 2) * maskResolution);
  const maskHeight = Math.ceil((maskView[3] + maskPadding * 2) * maskResolution);
  const inkOccupancy = new Uint8Array(maskWidth * maskHeight);
  function letteringMask(label, size, angle, weight = 700) {
    const { halfWidth, halfHeight } = measureLabel(label, size, weight);
    const radians = (angle * Math.PI) / 180,
      cos = Math.cos(radians),
      sin = Math.sin(radians);
    const width = Math.ceil(
      (2 * (halfWidth * Math.abs(cos) + halfHeight * Math.abs(sin)) + 2) * maskResolution,
    );
    const height = Math.ceil(
      (2 * (halfWidth * Math.abs(sin) + halfHeight * Math.abs(cos)) + 2) * maskResolution,
    );
    const bitmap = document.createElement('canvas');
    bitmap.width = width;
    bitmap.height = height;
    const context = bitmap.getContext('2d', { willReadFrequently: true });
    const cx = Math.floor(width / 2),
      cy = Math.floor(height / 2);
    context.setTransform(maskResolution, 0, 0, maskResolution, cx, cy);
    context.rotate(radians);
    context.font = `${weight} ${size}px Georgia`;
    context.textAlign = 'center';
    context.lineJoin = 'round';
    context.lineWidth = size * 0.18 + 0.22;
    context.strokeText(label, 0, size * 0.3);
    context.fillText(label, 0, size * 0.3);
    const pixels = context.getImageData(0, 0, width, height).data,
      offsets = [];
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        if (pixels[(y * width + x) * 4 + 3] > 12) offsets.push((y - cy) * maskWidth + x - cx);
      }
    return Int32Array.from(offsets);
  }
  function maskAnchor(point) {
    return (
      Math.round((point.y - maskView[1] + maskPadding) * maskResolution) * maskWidth +
      Math.round((point.x - maskView[0] + maskPadding) * maskResolution)
    );
  }
  function inkFits(point, mask) {
    const anchor = maskAnchor(point);
    for (const offset of mask) if (inkOccupancy[anchor + offset]) return false;
    return true;
  }
  function registerInk(point, mask, value = 1) {
    const anchor = maskAnchor(point);
    for (const offset of mask) inkOccupancy[anchor + offset] = value;
  }

  // Place names for bridges and tunnels using their mapped approaches.
  const crossingWords = [...crossingLabelPlans].map(([id, { offset, along = 0, toward, span }]) => {
    const project = projectById.get(id),
      name = projectName(project);
    const size = projectSizeBands[projectSizeMeasurements[id].band].fontSize;
    const weight = projectSizeBands[projectSizeMeasurements[id].band].fontWeight ?? 700;
    const displayName = compactProjectName(name);
    const approaches = projectPositions.get(id);
    const hub = approaches.find((site) => site.borough === 'Manhattan') ?? approaches[0];
    const far = approaches.filter((site) => site !== hub);
    const boroughs = [...new Set(approaches.map((site) => site.borough))];
    let centerX, centerY, angle;
    if (span) {
      [centerX, centerY] = span;
      angle = (span[2] * Math.PI) / 180;
    } else {
      const end = far.find((site) => site.borough === toward) ?? far[0];
      const [from, to] = hub.x < end.x ? [hub, end] : [end, hub];
      centerX = (from.x + to.x) / 2;
      centerY = (from.y + to.y) / 2;
      angle = Math.atan2(to.y - from.y, to.x - from.x);
    }
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    const x = centerX + along * cos - offset * sin,
      y = centerY + along * sin + offset * cos;
    const { halfWidth, halfHeight } = measureLabel(displayName, size, weight);
    const width = 2 * (halfWidth * Math.abs(cos) + halfHeight * Math.abs(sin));
    const height = 2 * (halfWidth * Math.abs(sin) + halfHeight * Math.abs(cos));
    const group = svg('g', {
      class: `contributor-word crossing-word ${id === 63 ? 'tunnel' : 'bridge'}-word`,
      ...measuredAttributes(project, name),
      'data-boroughs': boroughs.join('|'),
      'data-crossing': id,
      'aria-label': `${name}, ${project.name}`,
      role: 'button',
      tabindex: '0',
    });
    const lettering = svg('g', {
      class: 'crossing-lettering',
      transform: `translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`,
    });
    const label = svg('rect', {
      class: 'crossing-label-paper',
      x: -halfWidth,
      y: -halfHeight,
      width: 2 * halfWidth,
      height: 2 * halfHeight,
      rx: 2,
    });
    const text = svg('text', {
      y: size * 0.3,
      'font-size': size,
      'aria-hidden': 'true',
      'pointer-events': 'none',
    });
    text.textContent = displayName;
    lettering.append(label, text);
    group.append(lettering);
    return {
      group,
      text,
      size,
      weight,
      name,
      box: { x: x - width / 2, y: y - height / 2, width, height },
      label,
      boroughs,
      letteringBounds: { x, y, cos, sin, halfWidth, halfHeight },
      projects: [project],
      visibleProjects: [],
    };
  });
  for (const word of crossingWords) {
    const { x, y, cos, sin } = word.letteringBounds;
    word.mask = letteringMask(
      compactProjectName(word.name),
      word.size,
      (Math.atan2(sin, cos) * 180) / Math.PI,
      word.weight,
    );
    registerInk({ x, y }, word.mask);
  }

  // Whole-project routes reserve their ink before nearby site labels are packed.
  // Geometry is an invisible placement guide; no new lines or symbols are drawn.
  function createCitywideRouteWords() {
    const result = [];
    const canvas = document.createElement('canvas').getContext('2d');
    function angleDistance(a, b) {
      return Math.abs(((a - b + 540) % 360) - 180);
    }
    function curveMask(word) {
      const bounds = word.text.getBBox(),
        padding = word.size * 0.12 + 0.8;
      const left = Math.floor((bounds.x - padding) * maskResolution) / maskResolution;
      const top = Math.floor((bounds.y - padding) * maskResolution) / maskResolution;
      const width = Math.ceil((bounds.x + bounds.width + padding - left) * maskResolution);
      const height = Math.ceil((bounds.y + bounds.height + padding - top) * maskResolution);
      if (width < 1 || height < 1) return null;
      const bitmap = document.createElement('canvas');
      bitmap.width = width;
      bitmap.height = height;
      const ctx = bitmap.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(
        maskResolution,
        0,
        0,
        maskResolution,
        -left * maskResolution,
        -top * maskResolution,
      );
      ctx.font = `${word.group.dataset.fontWeight} ${word.size}px Georgia`;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.lineJoin = 'round';
      ctx.lineWidth = word.size * 0.18 + 1.4;
      const rotations = [],
        label = word.text.textContent;
      for (let i = 0; i < label.length; i++) {
        const p = word.text.getStartPositionOfChar(i),
          a = word.text.getRotationOfChar(i);
        rotations.push(a);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((a * Math.PI) / 180);
        ctx.strokeText(label[i], 0, 0);
        ctx.fillText(label[i], 0, 0);
        ctx.restore();
      }
      const pixels = ctx.getImageData(0, 0, width, height).data,
        offsets = [];
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++)
          if (pixels[(y * width + x) * 4 + 3] > 12) offsets.push(y * maskWidth + x);
      return { anchor: { x: left, y: top }, mask: Int32Array.from(offsets), bounds, rotations };
    }
    for (const id of [44, 17, 39].filter((id) => citywidePlacementPlans[id].rule === 'route')) {
      const project = projectById.get(id),
        site = projectPositions.get(id)[0],
        record = mappedCorridors[id];
      const name = projectName(project),
        label = compactProjectName(name);
      const band = projectSizeBands[projectSizeMeasurements[id].band],
        size = band.fontSize;
      const group = svg('g', {
        class: 'contributor-word route-word',
        ...measuredAttributes(project, name),
        'data-borough': site.borough,
        'data-boroughs': site.borough,
        'data-anchor-x': site.x,
        'data-anchor-y': site.y,
        'aria-label': `${name}, ${project.name}`,
        role: 'button',
        tabindex: '0',
      });
      const text = svg('text', { 'font-size': size, 'letter-spacing': 'normal' });
      text.textContent = label;
      group.append(text);
      wordLayer.append(group);
      const naturalLength = text.getComputedTextLength();
      const path = svg('path', { id: `bbh-citywide-name-route-${id}` });
      lookup('.atlas-map defs').append(path);
      const lettering = svg('textPath', {
        href: `#${path.id}`,
        'text-anchor': 'middle',
        method: 'align',
        spacing: 'exact',
      });
      lettering.textContent = label;
      text.replaceChildren(lettering);
      const word = { group, text, size, name, projects: [project], visibleProjects: [] };
      const land = new Path2D(atlas.geography[site.borough]);
      let best;
      for (const [lineIndex, sourceLine] of record.lines.entries())
        for (const reversed of [false, true]) {
          if (sourceLine.length < 2) continue;
          const line = reversed ? [...sourceLine].reverse() : sourceLine,
            d = `M${line.map((p) => p.join(' ')).join('L')}`;
          path.setAttribute('d', d);
          const length = path.getTotalLength(),
            margin = naturalLength / 2 + 0.6;
          if (length < 2 * margin) continue;
          const offsets = [];
          for (let offset = margin; offset <= length - margin; offset += 1.5) offsets.push(offset);
          offsets.push(length / 2, length - margin);
          for (const offset of offsets)
            for (const normalOffsetEm of [0, -1, 1]) {
              lettering.setAttribute('startOffset', offset);
              text.setAttribute('dy', size * (0.3 + normalOffsetEm));
              const curve = curveMask(word);
              if (!curve) continue;
              const maxTurn = Math.max(
                0,
                ...curve.rotations.slice(1).map((a, i) => angleDistance(a, curve.rotations[i])),
              );
              if (
                maxTurn > 28 ||
                curve.rotations.some((a) => Math.abs(((a + 540) % 360) - 180) > 100)
              )
                continue;
              const b = curve.bounds,
                pad = size * 0.09;
              if (
                [b.x - pad, b.x + b.width / 2, b.x + b.width + pad].some((x) =>
                  [b.y - pad, b.y + b.height / 2, b.y + b.height + pad].some(
                    (y) => !canvas.isPointInPath(land, x, y, 'evenodd'),
                  ),
                )
              )
                continue;
              if (!inkFits(curve.anchor, curve.mask)) continue;
              const center = path.getPointAtLength(offset),
                distance = Math.hypot(center.x - site.x, center.y - site.y);
              const candidate = {
                ...curve,
                d,
                lineIndex,
                reversed,
                offset,
                length,
                center: { x: center.x, y: center.y },
                normalOffsetEm,
                maxTurn,
                score: distance + maxTurn * 0.2 + Math.abs(normalOffsetEm) * size,
                naturalLength,
              };
              if (!best || candidate.score < best.score) best = candidate;
            }
        }
      if (!best) {
        group.remove();
        path.remove();
        continue;
      }
      path.setAttribute('d', best.d);
      lettering.setAttribute('startOffset', best.offset);
      text.setAttribute('dy', size * (0.3 + best.normalOffsetEm));
      registerInk(best.anchor, best.mask);
      const bounds = text.getBBox(),
        pad = size * 0.12 + 0.35;
      const rect = svg('rect', {
        x: bounds.x - pad,
        y: bounds.y - pad,
        width: bounds.width + 2 * pad,
        height: bounds.height + 2 * pad,
        'pointer-events': 'none',
      });
      const hitPoints = [],
        begin = Math.max(0, best.offset - naturalLength / 2 - 1),
        end = Math.min(best.length, best.offset + naturalLength / 2 + 1);
      function hitPoint(offset) {
        const p = path.getPointAtLength(offset),
          a = path.getPointAtLength(Math.max(0, offset - 0.1)),
          b = path.getPointAtLength(Math.min(best.length, offset + 0.1));
        const dx = b.x - a.x,
          dy = b.y - a.y,
          l = Math.hypot(dx, dy) || 1,
          normal = size * best.normalOffsetEm;
        return [p.x - (dy / l) * normal, p.y + (dx / l) * normal];
      }
      for (let offset = begin; offset < end; offset += 0.75) hitPoints.push(hitPoint(offset));
      hitPoints.push(hitPoint(end));
      const hit = svg('path', {
        class: 'route-label-hit',
        d: `M${hitPoints.map((p) => p.join(' ')).join('L')}`,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': size * 1.3,
        'pointer-events': 'stroke',
      });
      group.prepend(rect, hit);
      word.label = rect;
      group.dataset.routeSource = record.source;
      group.dataset.routeLine = best.lineIndex;
      group.dataset.routeOffset = best.offset;
      group.dataset.routeNormalOffsetEm = best.normalOffsetEm;
      word.routeAudit = {
        source: record.source,
        lineIndex: best.lineIndex,
        reversed: best.reversed,
        offset: best.offset,
        normalOffsetEm: best.normalOffsetEm,
        naturalLength,
        pathLength: best.length,
        center: best.center,
        maximumAdjacentGlyphTurn: best.maxTurn,
      };
      result.push(word);
    }
    return result;
  }

  function placeContributorWords() {
    const canvas = document.createElement('canvas').getContext('2d');
    const landSections = new Map(
      Object.entries(atlas.geography).map(([borough, path]) => [
        borough,
        (path.match(/M[^M]*/g) ?? []).map((section, index) => ({
          index,
          path: new Path2D(section),
        })),
      ]),
    );
    const occupied = crossingWords.map((word) => word.letteringBounds);
    const routeWords = createCitywideRouteWords();
    const routeIds = new Set(routeWords.map((w) => w.projects[0].id));
    const result = [...routeWords];
    const words = [];
    for (const [id, positions] of projectPositions) {
      if (crossingLabelPlans.has(id) || routeIds.has(id)) continue;
      const project = projectById.get(id),
        name = projectName(project);
      if (project.unnamedContributor || project.nameLabelPending)
        throw new Error(`Missing qualifying name: ${id}`);
      // Keep the recorded site; never average a project across boroughs.
      const site = positions[0],
        plan = citywidePlacementPlans[id];
      const center = { ...site, ...plan.anchor },
        borough = plan.placement_borough;
      const size = projectSizeBands[projectSizeMeasurements[id].band].fontSize;
      const weight = projectSizeBands[projectSizeMeasurements[id].band].fontWeight ?? 700;
      const label = compactProjectName(name);
      const dimensions = measureLabel(label, size, weight);
      words.push({
        project,
        name,
        size,
        weight,
        label,
        center,
        borough,
        positions,
        anchored: [19, 59, 213].includes(id),
        ...dimensions,
      });
    }
    // Place constrained Manhattan sites before the more spacious boroughs.
    // Large measured labels get first choice within each borough.
    const boroughOrder = ['Manhattan', 'Bronx', 'Brooklyn', 'Queens', 'Staten Island'];
    words.sort(
      (a, b) =>
        Number(b.anchored) - Number(a.anchored) ||
        Number(citywidePlacementPlans[b.project.id].resolved) -
          Number(citywidePlacementPlans[a.project.id].resolved) ||
        boroughOrder.indexOf(a.borough) - boroughOrder.indexOf(b.borough) ||
        b.halfWidth * b.halfHeight - a.halfWidth * a.halfHeight ||
        a.project.id - b.project.id,
    );
    for (const word of words) {
      const {
        project,
        name,
        size,
        weight,
        label,
        center,
        borough,
        positions,
        halfWidth,
        halfHeight,
      } = word;
      // A borough can contain several islands. Keep a site's lettering on
      // its own land section, even when another island offers empty space.
      const section = landSections
        .get(borough)
        .find((section) => canvas.isPointInPath(section.path, center.x, center.y, 'evenodd'));
      if (!section) throw new Error(`No land section for project ${project.id}`);
      const land = section.path;
      const anchored = [19, 59, 213].includes(project.id);
      const candidates = [{ x: center.x, y: center.y, distance: 0 }];
      if (!anchored)
        for (let dy = -90; dy <= 90; dy += 1.5)
          for (let dx = -90; dx <= 90; dx += 1.5) {
            const distance = Math.hypot(dx, dy);
            if (distance > 0 && distance <= 90)
              candidates.push({ x: center.x + dx, y: center.y + dy, distance });
          }
      const rankedSlots = candidates
        .filter((point) => canvas.isPointInPath(land, point.x, point.y, 'evenodd'))
        .sort((a, b) => a.distance - b.distance || a.y - b.y || a.x - b.x);
      const defaults =
        borough === 'Manhattan'
          ? [-59, 31, 0]
          : borough === 'Queens' && center.y > 490 && !anchored
            ? [-18, 0]
            : [0];
      const plan = citywidePlacementPlans[project.id],
        guideAngle = plan.angle;
      const angles = plan.force_route_angle
        ? [guideAngle]
        : [...new Set([...(guideAngle === null ? [] : [guideAngle]), ...defaults])];
      const masks = new Map(
        angles.map((angle) => [angle, letteringMask(label, size, angle, weight)]),
      );
      let placement;
      function findPlacement(radius, keepInside) {
        for (const point of rankedSlots) {
          if (point.distance > radius + 0.001) break;
          for (const angle of angles) {
            const radians = (angle * Math.PI) / 180,
              cos = Math.cos(radians),
              sin = Math.sin(radians);
            if (!inkFits(point, masks.get(angle))) continue;
            if (
              keepInside &&
              [-halfWidth, 0, halfWidth].some((u) =>
                [-halfHeight, 0, halfHeight].some(
                  (v) =>
                    !canvas.isPointInPath(
                      land,
                      point.x + u * cos - v * sin,
                      point.y + u * sin + v * cos,
                      'evenodd',
                    ),
                ),
              )
            )
              continue;
            return { ...point, angle, cos, sin, keepInside };
          }
        }
      }
      for (const radius of anchored ? [0] : [0, 3, 6, 10, 16, 24, 32, 48, 60, 90]) {
        placement = findPlacement(radius, true);
        if (placement) break;
      }
      if (!placement) placement = findPlacement(anchored ? 0 : 24, false);
      if (!placement) placement = findPlacement(90, false);
      if (!placement) {
        throw new Error(
          `No measured-size map position for ${project.id}: ${project.name} (${size}px, ${result.length} placed)`,
        );
      }
      const { x, y, cos, sin, angle } = placement;
      const box = { x, y, cos, sin, halfWidth, halfHeight };
      occupied.push(box);
      registerInk({ x, y }, masks.get(angle));
      const boroughs = [...new Set(positions.map((site) => site.borough))];
      const group = svg('g', {
        class: 'contributor-word',
        ...measuredAttributes(project, name),
        'data-borough': borough,
        'data-boroughs': boroughs.join('|'),
        'aria-label': `${name}, ${project.name}`,
        'data-anchor-x': center.x,
        'data-anchor-y': center.y,
        'data-offset-m': Math.round(placement.distance * 78.2),
        'data-land-section': section.index,
        'data-shore-overlap': String(!placement.keepInside),
        role: 'button',
        tabindex: '0',
        transform: `translate(${x} ${y}) rotate(${angle})`,
      });
      const text = svg('text', { 'font-size': size });
      const line = svg('tspan', { x: 0, y: size * 0.3 });
      line.textContent = label;
      text.append(line);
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
      wordLayer.append(group);
      result.push({
        group,
        text,
        size,
        name,
        projects: [project],
        visibleProjects: [],
        layout: {
          box,
          rankedSlots,
          land,
          angle,
          angles,
          masks,
          center,
          mask: masks.get(angle),
          keepInside: placement.keepInside,
        },
      });
    }
    // Move toward actual sites only when the fixed-size lettering still fits.
    for (let pass = 0; pass < 6; pass++) {
      let moved = 0;
      for (const word of result) {
        if (!word.layout) continue;
        const { box, rankedSlots, land, angles, masks, center, mask, keepInside } = word.layout;
        const distance = Math.hypot(box.x - center.x, box.y - center.y);
        if (distance < 0.1) continue;
        registerInk(box, mask, 0);
        let point;
        for (const slot of rankedSlots) {
          if (slot.distance + 0.1 >= distance) break;
          for (const angle of angles) {
            const radians = (angle * Math.PI) / 180,
              cos = Math.cos(radians),
              sin = Math.sin(radians),
              candidateMask = masks.get(angle);
            if (!inkFits(slot, candidateMask)) continue;
            if (
              keepInside &&
              [-box.halfWidth, 0, box.halfWidth].some((u) =>
                [-box.halfHeight, 0, box.halfHeight].some(
                  (v) =>
                    !canvas.isPointInPath(
                      land,
                      slot.x + u * cos - v * sin,
                      slot.y + u * sin + v * cos,
                      'evenodd',
                    ),
                ),
              )
            )
              continue;
            point = { ...slot, angle, cos, sin, mask: candidateMask };
            break;
          }
          if (point) break;
        }
        if (!point) {
          registerInk(box, mask);
          continue;
        }
        Object.assign(box, { x: point.x, y: point.y, cos: point.cos, sin: point.sin });
        moved++;
        word.layout.angle = point.angle;
        word.layout.mask = point.mask;
        registerInk(box, point.mask);
        word.group.setAttribute('transform', `translate(${box.x} ${box.y}) rotate(${point.angle})`);
        word.group.dataset.offsetM = Math.round(point.distance * 78.2);
      }
      if (!moved) break;
    }
    return result;
  }
  const contributorWords = placeContributorWords();
  // Apply reviewed crossing positions after the existing packing pass so
  // surrounding names keep their established positions and measured sizes.
  const reviewedCrossingPositions = new Map([
    [14, [376.97164121, 481.82376836, -23.21643163]],
    [18, [488.84474457, 264.90773569, 29.41039451]],
    [24, [609.4926923, 203.74400647, 63.89964313]],
    [26, [648.75076506, 126.6061432, 24.87740404]],
    [57, [426.54387511, 353.53906776, 44.10482629]],
    [63, [480.44086132, 300.62545947, 13.20884437]],
    [121, [503.02144915, 224.48178553, -56.21989072]],
    [162, [470.48200295, 324.26552085, 21.79186557]],
  ]);
  for (const word of crossingWords) {
    const position = reviewedCrossingPositions.get(word.projects[0].id);
    if (!position) continue;
    const [x, y, degrees] = position,
      angle = (degrees * Math.PI) / 180,
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    const bounds = word.letteringBounds;
    Object.assign(bounds, { x, y, cos, sin });
    word.mask = letteringMask(compactProjectName(word.name), word.size, degrees, word.weight);
    const width = 2 * (bounds.halfWidth * Math.abs(cos) + bounds.halfHeight * Math.abs(sin));
    const height = 2 * (bounds.halfWidth * Math.abs(sin) + bounds.halfHeight * Math.abs(cos));
    word.box = { x: x - width / 2, y: y - height / 2, width, height };
    word.group
      .querySelector('.crossing-lettering')
      .setAttribute('transform', `translate(${x} ${y}) rotate(${degrees})`);
    word.group.dataset.crossingPlacement = 'reviewed-crossing';
  }
  // Smaller lettering stays selectable when its glyphs fit within the
  // open space around a larger name. Spanning connections retain priority.
  wordLayer.append(
    ...[...contributorWords].sort((a, b) => b.size - a.size).map((word) => word.group),
    ...crossingWords.map((word) => word.group),
  );
  const wordByElement = new Map(
    [...contributorWords, ...crossingWords].map((word) => [word.group, word]),
  );

  // Surnames stay on the map at every zoom level. The full documented
  // person or family credit belongs in the hover card, never a zoom variant.
  const allContributorWords = [...contributorWords, ...crossingWords];

  // Add case-study labels that only appear in Generations.
  // A documented case-study site can lack a reviewed timeline size tier.
  const generationOnlyWords = generationStudy.projects
    .filter(({ id }) => !projectById.has(id))
    .map((project) => {
      const positions = generationStudy.placements.filter(({ project: id }) => id === project.id);
      const { x, y, borough } = positions[0];
      const name = projectName(project);
      const label = compactProjectName(name);
      const size = 5.1;
      const { halfWidth, halfHeight } = measureLabel(label, size);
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
      text.textContent = label;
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
      const word = {
        group,
        text,
        size,
        name,
        projects: [project],
        visibleProjects: [],
        positions,
        generationOnly: true,
      };
      wordByElement.set(group, word);
      return word;
    });
  for (const word of allContributorWords) {
    word.group.dataset.displayName = word.text.textContent;
    word.group.dataset.nameFormat = 'surname';
    word.group.dataset.fullName = fullContributorName(word.projects[0]);
  }
  const generationWords = [...allContributorWords, ...generationOnlyWords].filter((word) =>
    generationStudy.bandByProject.has(word.projects[0].id),
  );
  for (const word of generationWords) {
    const index = generationStudy.bandByProject.get(word.projects[0].id);
    word.group.dataset.generation = index;
    word.group.style.setProperty(
      '--generation-label-scale',
      word.size <= 3 ? 1.5 : word.size <= 5.1 ? 1.24 : 1.12,
    );
  }

  // Keep a complete rendered placement record available to the external audit.
  root.citywidePlacementAudit = allContributorWords
    .map((word) => {
      const id = word.projects[0].id,
        plan = citywidePlacementPlans[id],
        site = projectPositions.get(id)[0];
      const center = word.routeAudit?.center ?? word.layout?.box ?? word.letteringBounds;
      const angle =
        word.layout?.angle ??
        (word.letteringBounds
          ? (Math.atan2(word.letteringBounds.sin, word.letteringBounds.cos) * 180) / Math.PI
          : null);
      let rule = word.routeAudit ? 'route' : plan.rule;
      let fallback = '';
      if (plan.rule === 'route' && !word.routeAudit) {
        rule = 'site_fallback';
        fallback = 'No readable route segment at the unchanged measured font size.';
      }
      if (plan.rule === 'route_tangent' && Math.abs(angle - plan.angle) > 1) {
        rule = 'site_fallback';
        fallback =
          'The route-aligned angle could not be packed legibly at the unchanged measured font size.';
      }
      const distance = Math.hypot(center.x - site.x, center.y - site.y);
      word.group.dataset.spatialType = plan.type;
      word.group.dataset.placementRule = rule;
      word.group.dataset.offsetM = Math.round(distance * 78.2);
      return {
        id,
        surname: word.text.textContent,
        full_credit: fullContributorName(word.projects[0]),
        spatial_type: plan.type,
        planned_rule: plan.rule,
        rendered_rule: rule,
        center: { x: center.x, y: center.y },
        angle,
        approximate_displacement_feet: Math.round((distance * 78.2 * 3.280839895) / 25) * 25,
        planned_anchor: plan.anchor,
        fallback_reason: fallback,
        route: word.routeAudit ?? null,
        font_size: word.size,
        font_weight: +word.group.dataset.fontWeight,
        measurement_band: word.group.dataset.sizeBand,
        shore_overlap: word.group.dataset.shoreOverlap === 'true',
      };
    })
    .sort((a, b) => a.id - b.id);
  root.dataset.citywidePlacementStudy = 'true';
  function citywideRelatedLabelBoxes(borough) {
    return contributorWords
      .filter((word) => {
        const names = word.group.dataset.boroughs?.split('|') ?? [];
        return names.length > 1 && names.includes(borough) && word.layout;
      })
      .map((word) => {
        const b = word.layout.box;
        const width = 2 * (Math.abs(b.cos) * b.halfWidth + Math.abs(b.sin) * b.halfHeight);
        const height = 2 * (Math.abs(b.sin) * b.halfWidth + Math.abs(b.cos) * b.halfHeight);
        return { x: b.x - width / 2, y: b.y - height / 2, width, height };
      });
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
