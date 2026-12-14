export function setupMapCamera(
  root,
  { boroughs, crossingWords, citywideRelatedLabelBoxes, closeWordCard, canExploreTimeline },
) {
  const lookup = (selector) => root.querySelector(selector);

  const mapArt = lookup('.atlas-map');
  const boroughZoom = lookup('.borough-zoom');
  const zoomIn = lookup('.map-zoom-in');
  const zoomOut = lookup('.map-zoom-out');
  const zoomLevel = lookup('.map-zoom-level');
  const zoomHint = lookup('.map-zoom-hint');
  const boroughSelectCopy = lookup('.borough-select-copy');

  const cityView = mapView();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const detailLevels = [1, 2, 3, 4, 6, 8];
  const smallZoomViewport = window.matchMedia('(max-width:600px), (max-height:500px)');

  let detailLevelIndex = 0;
  let boroughView = [...cityView];
  let cameraTarget = [...cityView];
  let zoomFrame = 0;

  let panGesture;
  let suppressPanClick = false;
  let suppressPanHoverUntil = 0;

  for (const name of boroughs.keys()) {
    boroughZoom.add(new Option(name, name));
  }

  // Viewport and borough selection

  function mapView() {
    const { x, y, width, height } = mapArt.viewBox.baseVal;
    return [x, y, width, height];
  }

  function setBoroughVisibility(name) {
    for (const element of mapArt.querySelectorAll('[data-borough],[data-boroughs]')) {
      const names = element.dataset.boroughs?.split('|') ?? [element.dataset.borough];
      const faded = Boolean(name && !names.includes(name));
      element.classList.toggle('borough-faded', faded);
      if (element.hasAttribute('tabindex')) {
        element.setAttribute('tabindex', faded ? '-1' : '0');
        if (faded) element.setAttribute('aria-hidden', 'true');
        else element.removeAttribute('aria-hidden');
      }
    }
  }

  function moveMapCamera(target, { animate = true, duration = 420 } = {}) {
    cancelAnimationFrame(zoomFrame);
    zoomFrame = 0;
    cameraTarget = [...target];
    if (!animate || reducedMotion.matches) {
      mapArt.setAttribute('viewBox', target.join(' '));
      return;
    }

    const from = mapView();
    const began = performance.now();
    const zoom = (now) => {
      const progress = Math.max(0, Math.min(1, (now - began) / duration));
      const eased = progress * progress * (3 - 2 * progress);
      mapArt.setAttribute(
        'viewBox',
        target.map((value, index) => from[index] + (value - from[index]) * eased).join(' '),
      );
      zoomFrame = progress === 1 ? 0 : requestAnimationFrame(zoom);
    };
    zoomFrame = requestAnimationFrame(zoom);
  }

  function maximumDetailLevelIndex() {
    return smallZoomViewport.matches ? detailLevels.length - 1 : detailLevels.indexOf(4);
  }

  function updateZoomControls() {
    const exploring = canExploreTimeline();
    const selected = Boolean(boroughZoom.value);
    const level = detailLevels[detailLevelIndex];
    zoomIn.disabled = !exploring || !selected || detailLevelIndex >= maximumDetailLevelIndex();
    zoomOut.disabled = !exploring || !selected || detailLevelIndex === 0;
    zoomIn.title = selected ? 'Zoom In to Read Names' : 'Select a Borough First';
    zoomOut.title = selected ? 'Zoom Out' : 'Select a Borough First';
    zoomLevel.value = `${level}×`;
    zoomHint.textContent = !selected
      ? 'Choose Borough'
      : level === 1
        ? 'Use + to Zoom'
        : 'Drag to Pan';
    boroughSelectCopy.textContent = boroughZoom.selectedOptions[0]?.textContent ?? 'All Boroughs';
    const canPan = exploring && selected && level > 1;
    mapArt.toggleAttribute('data-magnified', canPan);
    if (canPan) {
      mapArt.setAttribute('tabindex', '0');
      mapArt.setAttribute(
        'aria-description',
        'Drag to pan, or focus the map and use the arrow keys. Select All Boroughs to restore the full map.',
      );
    } else {
      mapArt.removeAttribute('tabindex');
      mapArt.removeAttribute('aria-description');
    }
  }

  function frameBorough(name, { animate = true } = {}) {
    endMapPan();
    suppressPanClick = false;
    closeWordCard();
    const outline = boroughs.get(name)?.outline;
    let target = cityView;
    if (outline) {
      const { x, y, width, height } = outline.getBBox();
      const labelBoxes = [
        ...crossingWords
          .filter((crossing) => crossing.boroughs.includes(name))
          .map((crossing) => crossing.box),
        ...citywideRelatedLabelBoxes(name),
      ];
      const left = Math.min(x, ...labelBoxes.map((box) => box.x));
      const right = Math.max(x + width, ...labelBoxes.map((box) => box.x + box.width));
      const top = Math.min(y, ...labelBoxes.map((box) => box.y));
      const bottom = Math.max(y + height, ...labelBoxes.map((box) => box.y + box.height));
      const padding = Math.max(width, height) * 0.085;
      target = [
        left - padding,
        top - padding,
        right - left + 2 * padding,
        bottom - top + 2 * padding,
      ];
    }
    detailLevelIndex = 0;
    boroughView = [...target];
    setBoroughVisibility(name);
    mapArt.toggleAttribute('data-zoomed', Boolean(outline));
    mapArt.setAttribute(
      'aria-label',
      outline
        ? `Contributors to projects in ${name}`
        : 'Project contributors accumulating across the five boroughs',
    );
    updateZoomControls();
    moveMapCamera(target, { animate });
  }

  function boundedDetailView(view) {
    const [x, y, width, height] = view;
    const left = boroughView[0],
      top = boroughView[1];
    return [
      Math.max(left, Math.min(left + boroughView[2] - width, x)),
      Math.max(top, Math.min(top + boroughView[3] - height, y)),
      width,
      height,
    ];
  }

  function revealZoomedWord(word) {
    if (!mapArt.hasAttribute('data-magnified')) return;
    const mark = (word.label ?? word.group).getBoundingClientRect();
    const frame = mapArt.getBoundingClientRect();
    if (
      mark.left >= frame.left + 12 &&
      mark.right <= frame.right - 12 &&
      mark.top >= frame.top + 12 &&
      mark.bottom <= frame.bottom - 12
    )
      return;
    const center = word.routeAudit?.center ?? word.letteringBounds ?? word.layout.box;
    const [, , width, height] = cameraTarget;
    moveMapCamera(boundedDetailView([center.x - width / 2, center.y - height / 2, width, height]), {
      animate: false,
    });
  }

  function changeDetailZoom(step) {
    if (!canExploreTimeline() || !boroughZoom.value) return;
    const next = Math.max(0, Math.min(maximumDetailLevelIndex(), detailLevelIndex + step));
    if (next === detailLevelIndex) return;
    endMapPan();
    closeWordCard();
    const [x, y, width, height] = cameraTarget;
    detailLevelIndex = next;
    const level = detailLevels[next];
    const nextWidth = boroughView[2] / level,
      nextHeight = boroughView[3] / level;
    const target = boundedDetailView([
      x + (width - nextWidth) / 2,
      y + (height - nextHeight) / 2,
      nextWidth,
      nextHeight,
    ]);
    updateZoomControls();
    moveMapCamera(target, { duration: 240 });
  }

  zoomIn.addEventListener('click', () => changeDetailZoom(1));
  zoomOut.addEventListener('click', () => changeDetailZoom(-1));
  boroughZoom.addEventListener('change', () => frameBorough(boroughZoom.value));
  window.addEventListener('resize', () => {
    endMapPan();
    if (!canExploreTimeline()) return;
    const maximum = maximumDetailLevelIndex();
    if (detailLevelIndex > maximum) changeDetailZoom(maximum - detailLevelIndex);
    else updateZoomControls();
  });

  // Pointer and keyboard panning

  function endMapPan(event) {
    if (!panGesture || (event && event.pointerId !== panGesture.pointerId)) return;
    const gesture = panGesture;
    panGesture = undefined;
    mapArt.classList.remove('is-panning');
    if (gesture.moved) {
      suppressPanClick = true;
      suppressPanHoverUntil = performance.now() + 200;
    }
    if (mapArt.hasPointerCapture(gesture.pointerId))
      mapArt.releasePointerCapture(gesture.pointerId);
  }

  mapArt.addEventListener('pointerdown', (event) => {
    suppressPanClick = false;
    if (!mapArt.hasAttribute('data-magnified') || !event.isPrimary || event.button !== 0) return;
    if (zoomFrame) moveMapCamera(cameraTarget, { animate: false });
    panGesture = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      view: mapView(),
      inverse: mapArt.getScreenCTM().inverse(),
      moved: false,
    };
  });
  mapArt.addEventListener('pointermove', (event) => {
    if (!panGesture || event.pointerId !== panGesture.pointerId) return;
    const dx = event.clientX - panGesture.x,
      dy = event.clientY - panGesture.y;
    if (!panGesture.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      panGesture.moved = true;
      closeWordCard();
      mapArt.classList.add('is-panning');
      mapArt.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    const { inverse, view } = panGesture;
    const x = view[0] - dx * inverse.a - dy * inverse.c;
    const y = view[1] - dx * inverse.b - dy * inverse.d;
    moveMapCamera(boundedDetailView([x, y, view[2], view[3]]), { animate: false });
  });
  mapArt.addEventListener('pointerup', endMapPan);
  mapArt.addEventListener('pointercancel', endMapPan);
  mapArt.addEventListener('lostpointercapture', endMapPan);
  mapArt.addEventListener(
    'pointerover',
    (event) => {
      if (panGesture?.moved || performance.now() < suppressPanHoverUntil) event.stopPropagation();
    },
    true,
  );
  mapArt.addEventListener(
    'click',
    (event) => {
      if (!suppressPanClick) return;
      suppressPanClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );
  mapArt.addEventListener('keydown', (event) => {
    if (event.target !== mapArt || !mapArt.hasAttribute('data-magnified')) return;
    const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    closeWordCard();
    const [x, y, width, height] = cameraTarget;
    moveMapCamera(
      boundedDetailView([x + step[0] * width * 0.15, y + step[1] * height * 0.15, width, height]),
      { duration: 160 },
    );
  });

  mapArt.addEventListener('click', (event) => {
    if (root.dataset.playerPhase !== 'map') return;
    if (event.target.closest('.contributor-word')) return;
    closeWordCard();
  });

  // Timeline and Generations share the same SVG viewport.

  function endInteraction() {
    endMapPan();
    suppressPanClick = false;
  }

  function switchView(fullMap) {
    const borough = boroughZoom.value;
    cancelAnimationFrame(zoomFrame);
    zoomFrame = 0;
    mapArt.setAttribute('viewBox', (fullMap ? cityView : cameraTarget).join(' '));
    mapArt.toggleAttribute('data-zoomed', !fullMap && Boolean(borough));
    setBoroughVisibility(fullMap ? '' : borough);
  }

  function restoreTimelineView({ fullMap }) {
    if (fullMap) {
      mapArt.setAttribute('aria-label', 'Completed map of project contributors across the five boroughs');
      return;
    }
    const borough = boroughZoom.value;
    mapArt.setAttribute(
      'aria-label',
      borough
        ? `Contributors to projects in ${borough}`
        : 'Project contributors accumulating across the five boroughs',
    );
    const maximum = maximumDetailLevelIndex();
    if (detailLevelIndex > maximum) changeDetailZoom(maximum - detailLevelIndex);
  }

  function reset() {
    boroughZoom.value = '';
    frameBorough('', { animate: false });
  }

  return {
    endInteraction,
    endMapPan,
    reset,
    restoreTimelineView,
    revealZoomedWord,
    switchView,
    updateZoomControls,
  };
}
