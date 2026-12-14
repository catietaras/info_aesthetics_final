import atlasRecords from '../data/atlas.json';
import projectSizeMeasurements from '../data/project-size-measurements.json';
import { setupGenerationConnections } from './generationConnections';
import { setupGenerationStudy } from './generationStudy';
import { setupImmigrationMap } from './setupImmigrationMap';
import { setupMapCamera } from './mapCamera';
import { placeContributorLabels } from './placeContributorLabels';
import { setupProjectPreview } from './projectPreview';
import { setupShorelines } from './shorelines';
import { svg } from './svg';

// These records lack a qualifying named contributor or a reviewed size.
const timelineOmissions = new Set([51, 201, 13, 16, 20, 21, 29, 61, 134, 139, 159, 217]);
const decadeStarts = Array.from({ length: 15 }, (_, index) => 1880 + index * 10);
const periodStart = (year) => Math.floor(year / 10) * 10;
const chartEndHoldMs = 3000;

export function setupAtlas(root) {
  const lookup = (selector) => root.querySelector(selector);
  const generations = lookup('#bbh-generations');
  const mapFigure = lookup('.map');
  const intro = lookup('.atlas-intro');
  const introPlay = lookup('.intro-play');
  const openingOutlineScreen = lookup('.opening-outline-screen');
  const yearControl = lookup('#bbh-map-year');
  const finalYear = Number(yearControl.max);
  const date = lookup('#bbh-map-year-label');
  const periodJump = lookup('.period-jump');
  const timeline = lookup('.timeline');
  const yearTicks = root.querySelectorAll('.ticks button');
  const viewSwitch = lookup('.atlas-view-switch');
  const viewButtons = viewSwitch.querySelectorAll('button');

  let year = 1880;
  let selectedDecade = null;
  let timelineCompleted = false;
  let timer = null;
  let introTimer = null;
  let chartIndex = -1;
  let atlasView = 'timeline';
  let lastPreviewPeriod;

  const getAtlasView = () => atlasView;
  const census = setupImmigrationMap(root, () => {
    if (chartIndex === 0) pausePlayback();
  });

  // Generations uses the complete research list, including its case-study exceptions.
  const generationStudy = setupGenerationStudy(root, atlasRecords, ({ manual }) => {
    preview.close();
    render();
    if (manual) pausePlayback();
  });
  const atlas = {
    ...atlasRecords,
    projects: atlasRecords.projects.filter(({ id }) => !timelineOmissions.has(id)),
    placements: atlasRecords.placements.filter(({ project }) => !timelineOmissions.has(project)),
  };
  if (
    atlas.projects.length !== 215 ||
    atlas.projects.some(({ id }) => !projectSizeMeasurements[id])
  ) {
    throw new Error('Every displayed project must have a reviewed measurement');
  }

  const projectById = new Map(atlas.projects.map((project) => [project.id, project]));
  const projectPositions = new Map();
  const sites = atlas.placements.map((position) => {
    const project = projectById.get(position.project);
    if (position.anchor) {
      const positions = projectPositions.get(project.id) ?? [];
      positions.push(position);
      projectPositions.set(project.id, positions);
    }
    return { project, position };
  });

  // Set up the borough outlines before placing and wiring contributor labels.
  const clipDefs = lookup('.borough-clips');
  const boroughs = new Map(
    Object.entries(atlas.geography).map(([name, path], index) => {
      const id = `bbh-map-time-land-${index}`;
      const clip = svg('clipPath', { id, clipPathUnits: 'userSpaceOnUse' });
      const outline = svg('path', { d: path, 'clip-rule': 'evenodd' });
      clip.append(outline);
      clipDefs.append(clip);
      return [name, { id, outline }];
    }),
  );
  const renderShorelines = setupShorelines(lookup('.shorelines'), atlas.geography, sites);
  const {
    wordLayer,
    contributorWords,
    crossingWords,
    generationOnlyWords,
    generationWords,
    wordByElement,
    citywideRelatedLabelBoxes,
  } = placeContributorLabels(root, { atlas, generationStudy, projectById, projectPositions });

  const preview = setupProjectPreview(root, {
    generationStudy,
    projectById,
    projectPositions,
    getAtlasView,
  });
  const connections = setupGenerationConnections(root, {
    generationStudy,
    generationWords,
    wordLayer,
    getAtlasView,
  });
  const camera = setupMapCamera(root, {
    boroughs,
    crossingWords,
    citywideRelatedLabelBoxes,
    closeWordCard: preview.close,
    canExploreTimeline: () => chartIndex === 1 && root.dataset.playerPhase === 'map',
  });

  periodJump.add(new Option('Decades', ''));
  for (const start of decadeStarts) {
    periodJump.add(new Option(start === finalYear ? String(start) : `${start}s`, start));
  }

  // Contributor input

  function wordAt(target) {
    return target instanceof Element
      ? wordByElement.get(target.closest('.contributor-word'))
      : undefined;
  }

  wordLayer.addEventListener('pointerover', (event) => {
    const word = wordAt(event.target);
    if (atlasView === 'generations') {
      if (event.pointerType !== 'touch') connections.preview(word);
      return;
    }
    if (word) preview.cancelDismiss();
    if (
      word &&
      event.pointerType !== 'touch' &&
      !preview.active?.pinned &&
      preview.active?.word !== word
    )
      preview.show(word);
  });

  wordLayer.addEventListener('pointerout', (event) => {
    if (atlasView === 'generations') {
      if (event.pointerType !== 'touch') connections.preview(wordAt(event.relatedTarget));
      return;
    }
    if (
      preview.active?.pinned ||
      (event.relatedTarget instanceof Element &&
        (preview.contains(event.relatedTarget) ||
          wordAt(event.relatedTarget) === preview.active?.word))
    )
      return;
    preview.deferDismiss();
  });

  wordLayer.addEventListener('focusin', (event) => {
    const word = wordAt(event.target);
    if (word) pausePlayback();
    if (atlasView === 'generations') {
      connections.preview(word);
      return;
    }
    if (word && !preview.active?.pinned) {
      if (word.group.matches(':focus-visible')) camera.revealZoomedWord(word);
      preview.show(word);
    }
  });

  wordLayer.addEventListener('focusout', (event) => {
    if (atlasView === 'generations') {
      connections.preview(wordAt(event.relatedTarget));
      return;
    }
    if (!(event.relatedTarget instanceof Element && preview.contains(event.relatedTarget)))
      preview.deferDismiss();
  });

  // Click and keyboard activation pin the current preview or case study.
  wordLayer.addEventListener('click', (event) => {
    const word = wordAt(event.target);
    if (!word) return;
    pausePlayback();
    if (atlasView === 'generations') connections.pin(word);
    else preview.show(word, 0, true);
  });

  wordLayer.addEventListener('keydown', (event) => {
    const word = wordAt(event.target);
    if (!word || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    pausePlayback();
    if (atlasView === 'generations') {
      connections.pin(word);
      return;
    }
    preview.show(word, 0, true);
    preview.focusReference();
  });

  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (preview.active) preview.dismiss();
    else connections.clear();
  });

  root.addEventListener('click', (event) => {
    if (
      atlasView === 'generations' &&
      !event.target.closest('.contributor-word,button,input,select,a,summary,label')
    ) {
      connections.clear();
    }
  });

  // Map and timeline rendering

  function render() {
    const showingGenerations = atlasView === 'generations';
    const comparingTimeline = chartIndex === 2 && !showingGenerations;
    const mapYear = comparingTimeline ? finalYear : year;
    const mapDecade = comparingTimeline ? null : selectedDecade;

    function renderWord(word) {
      word.visibleProjects = word.projects.filter((project) =>
        showingGenerations
          ? generationStudy.isVisible(project.id)
          : !word.generationOnly &&
            project.year <= mapYear &&
            (mapDecade === null || project.year >= mapDecade),
      );
      const count = word.visibleProjects.length;
      word.group.style.display = count ? '' : 'none';
      word.group.classList.toggle(
        'generation-muted',
        showingGenerations && generationStudy.isMuted(word.projects[0].id),
      );
      if (count && showingGenerations) {
        const project = word.visibleProjects[0];
        word.group.setAttribute(
          'aria-label',
          `${word.name}, ${project.name}, ${generationStudy.periodLabel(project.id)}`,
        );
      }
      return count;
    }

    for (const word of [...contributorWords, ...generationOnlyWords]) {
      const count = renderWord(word);
      if (!count) continue;
      // A project's band stays constant throughout autoplay and decade filtering.
      const visibleSize = word.size;
      word.text.setAttribute('font-size', visibleSize);
      [...word.text.children].forEach((line, index) => {
        if (line.localName === 'textPath') return;
        line.setAttribute('y', visibleSize * (index - (word.text.children.length - 1) / 2 + 0.3));
      });
      if (!showingGenerations)
        word.group.setAttribute(
          'aria-label',
          `${word.name}, ${count} ${count === 1 ? 'project' : 'projects'}`,
        );
    }

    for (const crossing of crossingWords) {
      if (renderWord(crossing) && !showingGenerations) {
        crossing.group.setAttribute('aria-label', `${crossing.name}, ${crossing.projects[0].name}`);
      }
    }

    const complete = year === finalYear;
    const showCompletedOutlines = mapYear === finalYear || timelineCompleted || showingGenerations;
    renderShorelines(mapYear, showCompletedOutlines);

    yearControl.value = year;
    yearControl.style.setProperty('--timeline-progress', `${((year - 1880) / 140) * 100}%`);
    const dateText =
      selectedDecade === null || selectedDecade === 2020 ? String(year) : `${selectedDecade}s`;
    yearControl.setAttribute(
      'aria-valuetext',
      selectedDecade !== null
        ? `Projects added in ${dateText}`
        : complete
          ? '2020, complete borough outlines'
          : dateText,
    );
    date.value = dateText;

    const previewPeriod = `${selectedDecade ?? 'all'}:${year}`;
    if (previewPeriod !== lastPreviewPeriod) {
      lastPreviewPeriod = previewPeriod;
      preview.close();
    }

    if (showingGenerations) {
      generationStudy.updateControls();
      connections.refresh();
    }
  }

  // Year selection and playback state

  function save() {
    window.openai
      ?.setWidgetState?.({ modelContent: { year, selectedDecade }, privateContent: null })
      ?.catch(() => {});
  }

  function restore(saved) {
    if (chartIndex !== 1 || timer !== null) return;
    const value = saved?.modelContent?.year;
    const decade = saved?.modelContent?.selectedDecade;
    if (Number.isInteger(value) && value >= 1880 && value <= 2020) {
      year = value;
      selectedDecade =
        decade === periodStart(year) && year === Math.min(2020, decade + 9) ? decade : null;
    }
    render();
    updatePlaybackControls();
  }

  // Screen transitions

  function setPlayerPhase(phase) {
    const exploring = phase === 'map';
    root.dataset.playerPhase = phase;
    generations.hidden = !exploring || chartIndex !== 2;
    viewSwitch.hidden = generations.hidden;
    const showingOpeningOutline = phase === 'fading' || phase === 'opening-map';
    openingOutlineScreen.hidden = !showingOpeningOutline;
    openingOutlineScreen.inert = phase !== 'opening-map';
    mapFigure.hidden = !exploring;
    intro.inert = phase !== 'opening';
    timeline.hidden = !exploring || chartIndex !== 1;
    if (!exploring) camera.endMapPan();
    camera.updateZoomControls();
    if (!exploring) preview.close();
  }

  function setAtlasView(view) {
    camera.endInteraction();
    preview.close();
    connections.clear();
    atlasView = view;
    root.dataset.atlasView = view;
    const showingGenerations = view === 'generations';
    const fullMap = chartIndex === 2;
    camera.switchView(fullMap);
    for (const word of generationOnlyWords) {
      if (showingGenerations) wordLayer.append(word.group);
      else word.group.remove();
    }
    connections.updatePressedStates();
    viewButtons.forEach((button) =>
      button.setAttribute('aria-pressed', button.dataset.atlasView === view),
    );
    if (!showingGenerations) camera.restoreTimelineView({ fullMap });
  }

  // Timeline controls

  yearControl.addEventListener('input', () => {
    selectedDecade = null;
    year = Number(yearControl.value);
    render();
    pausePlayback();
  });
  yearControl.addEventListener('change', save);

  periodJump.addEventListener('change', () => {
    if (!periodJump.value) return;
    selectedDecade = Number(periodJump.value);
    year = Math.min(2020, selectedDecade + 9);
    periodJump.value = '';
    render();
    pausePlayback();
    save();
  });

  yearTicks.forEach((button) =>
    button.addEventListener('click', () => {
      selectedDecade = button.dataset.decade ? Number(button.dataset.decade) : null;
      year = Number(button.value);
      render();
      pausePlayback();
      save();
    }),
  );

  // One timer drives the three charts. Each chart keeps its current frame when hidden.
  const charts = [
    {
      ...census,
      id: 'census',
      title: 'the census map',
      screen: openingOutlineScreen,
    },
    {
      id: 'timeline',
      title: 'the surname map',
      screen: timeline,
      delay: 180,
      hasNext: () => year < finalYear,
      advance() {
        year += 1;
        timelineCompleted = year === finalYear;
        render();
        if (timelineCompleted) save();
      },
      reset() {
        selectedDecade = null;
        year = Number(yearControl.min);
        timelineCompleted = false;
        camera.reset();
      },
      resume() {
        selectedDecade = null;
        render();
      },
    },
    {
      id: 'generations',
      title: 'the Generations map',
      screen: generations,
      delay: 3500,
      hasNext: () => generationStudy.currentPeriod() < generationStudy.lastPeriod,
      advance: () => generationStudy.showPeriod(generationStudy.currentPeriod() + 1, { manual: false }),
      reset: () => generationStudy.showPeriod(0, { manual: false }),
    },
  ];

  function updatePlaybackControls() {
    const chart = charts[chartIndex];
    if (!chart) return;
    const playing = timer !== null;
    const nextChart = charts[chartIndex + 1];
    const canResume = !playing && chart.hasNext();
    chart.pauseButton.setAttribute('aria-disabled', String(!playing));
    chart.continueButton.setAttribute('aria-disabled', String(!canResume && !nextChart));
    chart.continueButton.title = !canResume && nextChart
      ? `Continue to ${nextChart.title}`
      : 'Resume playback';
  }

  function pausePlayback() {
    clearTimeout(timer);
    timer = null;
    charts[chartIndex]?.pause?.();
    updatePlaybackControls();
  }

  function schedulePlayback() {
    const chart = charts[chartIndex];
    const hasNextFrame = chart.hasNext();
    const delay = hasNextFrame ? chart.delay : chartEndHoldMs + (chart.settleTime?.() ?? 0);
    timer = window.setTimeout(() => {
      if (hasNextFrame) {
        chart.advance();
        schedulePlayback();
      } else if (charts[chartIndex + 1]) {
        advanceChart();
      } else {
        pausePlayback();
      }
    }, delay);
  }

  function startPlayback() {
    charts[chartIndex].resume?.();
    schedulePlayback();
    updatePlaybackControls();
  }

  function showChart(index, { autoplay = false, restart = false, focus } = {}) {
    const previous = charts[chartIndex];
    const moveFocus = previous?.screen.contains(document.activeElement);
    pausePlayback();
    clearTimeout(introTimer);
    introTimer = null;
    if (previous?.id === 'census' && index !== chartIndex) census.settle();
    chartIndex = index;
    const chart = charts[index];
    if (index === 0) {
      setPlayerPhase('opening-map');
    } else {
      setAtlasView(chart.id);
      setPlayerPhase('map');
    }
    if (restart) chart.reset();
    if (index > 0) render();

    if (chart.id !== 'generations' && isGenerationsLink()) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    if (autoplay) startPlayback();
    else updatePlaybackControls();

    if (focus === 'back') chart.backButton.focus({ preventScroll: true });
    else if (focus || moveFocus) chart.pauseButton.focus({ preventScroll: true });
  }

  function advanceChart() {
    showChart(chartIndex + 1, { autoplay: true, restart: true });
  }

  function back() {
    if (chartIndex > 0) {
      showChart(chartIndex - 1, { focus: 'back' });
    } else {
      showOpening({ autoplay: false });
      introPlay.focus({ preventScroll: true });
    }
  }

  charts.forEach((chart, index) => {
    const controls = lookup(`[data-map-playback="${chart.id}"]`);
    chart.backButton = controls.querySelector('[data-playback-action="back"]');
    chart.pauseButton = controls.querySelector('[data-playback-action="pause"]');
    chart.continueButton = controls.querySelector('[data-playback-action="continue"]');
    chart.backButton.title = index > 0 ? `Back to ${charts[index - 1].title}` : 'Back to the introduction';
    chart.backButton.addEventListener('click', back);
    chart.pauseButton.addEventListener('click', pausePlayback);
    chart.continueButton.addEventListener('click', () => {
      if (timer === null && chart.hasNext()) startPlayback();
      else if (charts[index + 1]) advanceChart();
    });
  });

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const view = button.dataset.atlasView;
      if (chartIndex !== 2 || view === atlasView) return;
      pausePlayback();
      setAtlasView(view);
      generationStudy.showPeriod(generationStudy.lastPeriod, { manual: false });
      updatePlaybackControls();
    });
  });

  lookup('.borough-zoom').addEventListener('change', pausePlayback);
  lookup('.map-zoom-out').addEventListener('click', pausePlayback);
  lookup('.map-zoom-in').addEventListener('click', pausePlayback);

  // Opening controls and bookmarks

  function showOpening({ autoplay = true } = {}) {
    pausePlayback();
    clearTimeout(introTimer);
    chartIndex = -1;
    setPlayerPhase('opening');
    window.scrollTo(0, 0);
    introTimer = autoplay ? window.setTimeout(enterCensus, 10_000) : null;
  }

  function enterCensus(fromPlayButton = false) {
    clearTimeout(introTimer);
    setPlayerPhase('fading');
    const duration = parseFloat(getComputedStyle(intro).transitionDuration) * 1000;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => showChart(0, {
      autoplay: fromPlayButton || !reducedMotion,
      restart: true,
      focus: fromPlayButton,
    });
    if (duration > 0) introTimer = window.setTimeout(finish, duration);
    else finish();
  }

  function pauseOpening() {
    if (root.dataset.playerPhase !== 'opening') return;
    clearTimeout(introTimer);
    introTimer = null;
  }

  introPlay.addEventListener('click', () => enterCensus(true));
  intro.addEventListener('focusin', pauseOpening);
  lookup('.atlas-citation').addEventListener('toggle', (event) => {
    if (event.currentTarget.open) pauseOpening();
  });
  window.addEventListener('openai:set_globals', (event) =>
    restore(event.detail?.globals?.widgetState),
  );

  function openGenerationsFromLink() {
    if (root.dataset.playerPhase !== 'map') year = finalYear;
    showChart(2);
    if (location.hash === '#bbh-generations') {
      requestAnimationFrame(() => mapFigure.scrollIntoView({ block: 'start' }));
    }
  }

  function isGenerationsLink(hash = location.hash) {
    return ['#generations', '#bbh-generations'].includes(hash);
  }

  window.addEventListener('hashchange', (event) => {
    if (isGenerationsLink()) openGenerationsFromLink();
    else if (!location.hash && isGenerationsLink(new URL(event.oldURL).hash)) showOpening();
  });
  root.dataset.atlasView = atlasView;
  if (isGenerationsLink()) {
    openGenerationsFromLink();
  } else {
    showOpening();
  }
}
