import conciseHoverCards from '../data/hover-cards.json';
import { fullContributorName } from './contributorNames';
import { projectIllustration } from './projectDrawings';

export function setupProjectPreview(
  root,
  { generationStudy, projectById, projectPositions, getAtlasView },
) {
  const lookup = (selector) => root.querySelector(selector);

  const mapFigure = lookup('.map');
  const hoverLabel = lookup('.project-label');
  const hoverName = lookup('.word-card-project');
  const hoverDetail = lookup('.project-label-detail');
  const hoverYear = lookup('.word-card-year');
  const hoverCredit = lookup('.word-card-credit');
  const hoverWork = lookup('.word-card-work');
  const hoverReferences = lookup('.word-card-references');
  const hoverDrawing = lookup('.hover-drawing');
  const hoverArt = hoverDrawing.querySelector('.art');
  const wordCardActions = lookup('.word-card-actions');
  const cardPrevious = lookup('.word-card-previous');
  const cardNext = lookup('.word-card-next');

  let wordCard;
  let wordCardDismissTimer;
  const wordCardCopyHeights = new Map();

  function cancelWordCardDismiss() {
    clearTimeout(wordCardDismissTimer);
  }

  function deferWordCardDismiss() {
    cancelWordCardDismiss();
    if (!wordCard?.pinned) wordCardDismissTimer = setTimeout(closeWordCard, 220);
  }

  function closeWordCard() {
    cancelWordCardDismiss();
    wordCard = undefined;
    hoverLabel.hidden = true;
    hoverLabel.classList.remove('is-pinned');
    hoverLabel.setAttribute('aria-hidden', 'true');
    wordCardActions.hidden = true;
  }

  // Measure the card copy before sizing and positioning the illustration.

  function maximumWordCardCopyHeight(width) {
    const key = `${width}:${hoverLabel.classList.contains('is-wide-card')}:${getComputedStyle(hoverName).font}:${getComputedStyle(hoverWork).font}`;
    if (wordCardCopyHeights.has(key)) return wordCardCopyHeights.get(key);
    // Measure the longest copy at this width once. Every project then gets
    // the same illustration canvas, with room for all of its photo links.
    const probe = hoverLabel.cloneNode(true);
    probe.hidden = false;
    probe.setAttribute('aria-hidden', 'true');
    Object.assign(probe.style, {
      visibility: 'hidden',
      pointerEvents: 'none',
      width: `${width}px`,
      maxWidth: 'none',
      maxHeight: 'none',
      left: '0',
      top: '0',
    });
    probe.querySelector('.hover-drawing').remove();
    probe.querySelector('.word-card-actions').hidden = true;
    mapFigure.append(probe);
    let maximum = 0,
      referenceHeight = 0;
    for (const [id, content] of Object.entries(conciseHoverCards)) {
      const project = projectById.get(Number(id));
      probe.querySelector('.word-card-credit').textContent = fullContributorName(project).replace(
        /\bfamily\b/g,
        'Family',
      );
      probe.querySelector('.word-card-project').textContent = project.name;
      probe.querySelector('.word-card-year').textContent = String(project.year);
      probe.querySelector('.project-label-detail').textContent =
        [
          ...new Set(
            (projectPositions.get(project.id) ?? [])
              .map((site) => site.locationLabel)
              .filter(Boolean),
          ),
        ].join(' / ') || 'Address unavailable';
      probe.querySelector('.word-card-work').textContent = content.details;
      probe.querySelector('.word-card-references').replaceChildren(
        ...content.references.map((reference) => {
          const link = document.createElement('a');
          link.textContent = reference.label;
          return link;
        }),
      );
      maximum = Math.max(maximum, probe.getBoundingClientRect().height);
      referenceHeight = Math.max(
        referenceHeight,
        probe.querySelector('.word-card-references').getBoundingClientRect().height,
      );
    }
    probe.remove();
    const result = { height: maximum, referenceHeight };
    wordCardCopyHeights.set(key, result);
    return result;
  }

  function positionWordCard() {
    if (!wordCard) return;
    const { word } = wordCard;
    const figure = mapFigure.getBoundingClientRect();
    const frame = lookup('.map-stage').getBoundingClientRect();
    const mark = (word.label ?? word.group).getBoundingClientRect();
    const wide = frame.height < 360 && frame.width >= 600;
    hoverLabel.classList.toggle('is-wide-card', wide);
    const left = Math.max(frame.left + 6, 8),
      right = Math.min(frame.right - 6, window.innerWidth - 8);
    const top = frame.top + 6,
      bottom = frame.bottom - 6;
    hoverLabel.style.maxHeight = 'none';
    hoverDrawing.style.width = '0px';
    hoverDrawing.style.height = '0px';
    hoverLabel.style.maxWidth = `${Math.max(0, right - left)}px`;
    const { height: copyHeight, referenceHeight } = maximumWordCardCopyHeight(
      hoverLabel.getBoundingClientRect().width,
    );
    const style = getComputedStyle(hoverLabel);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + 2;
    const visibleTop = Math.max(top, 8),
      visibleBottom = Math.min(bottom, window.innerHeight - 8);
    const visibleHeight = Math.max(0, visibleBottom - visibleTop);
    const minimumHeight = wide
      ? Math.max(copyHeight, padding + referenceHeight + 64)
      : copyHeight + 64;
    const maximumHeight =
      visibleHeight >= minimumHeight
        ? visibleHeight
        : Math.min(bottom - top, window.innerHeight - 16);
    hoverLabel.style.maxHeight = `${maximumHeight}px`;
    const artMargin = parseFloat(getComputedStyle(hoverDrawing).marginTop);
    const columnWidth = wide
      ? parseFloat(style.gridTemplateColumns.split(' ').at(-1))
      : hoverLabel.clientWidth - 28;
    const reserved = wide
      ? padding + referenceHeight + parseFloat(getComputedStyle(hoverReferences).marginTop)
      : copyHeight + artMargin;
    const side = Math.max(0, Math.min(224, columnWidth, maximumHeight - reserved - 2));
    hoverDrawing.style.width = `${side}px`;
    hoverDrawing.style.height = `${side}px`;
    const size = hoverLabel.getBoundingClientRect();
    const minY = visibleHeight >= size.height ? visibleTop : top;
    const maxY = visibleHeight >= size.height ? visibleBottom : bottom;
    const centerX = mark.left + mark.width / 2,
      centerY = mark.top + mark.height / 2;
    // Prefer a clear side of the name. Clamping a tall card below a name
    // can otherwise put the card over the name and intercept its click.
    const positions = [
      { x: centerX - size.width / 2, y: mark.top - size.height - 9 },
      { x: centerX - size.width / 2, y: mark.bottom + 9 },
      { x: mark.right + 9, y: centerY - size.height / 2 },
      { x: mark.left - size.width - 9, y: centerY - size.height / 2 },
    ]
      .map((position, priority) => {
        const x = Math.max(left, Math.min(right - size.width, position.x));
        const y = Math.max(minY, Math.min(maxY - size.height, position.y));
        const overlapWidth = Math.max(
          0,
          Math.min(x + size.width, mark.right + 2) - Math.max(x, mark.left - 2),
        );
        const overlapHeight = Math.max(
          0,
          Math.min(y + size.height, mark.bottom + 2) - Math.max(y, mark.top - 2),
        );
        return { x, y, overlap: overlapWidth * overlapHeight, priority };
      })
      .sort((a, b) => a.overlap - b.overlap || a.priority - b.priority);
    const { x, y } = positions[0];
    hoverLabel.style.left = `${x - figure.left}px`;
    hoverLabel.style.top = `${y - figure.top}px`;
  }

  // Populate the card and move between projects that share a label.

  function showWordCard(word, index = 0, pinned = false) {
    const project = word.visibleProjects[index];
    if (!project) return;
    cancelWordCardDismiss();
    wordCard = { word, index, pinned };
    const locations = word.positions ?? projectPositions.get(project.id) ?? [];
    const addresses = new Set(locations.map((location) => location.locationLabel).filter(Boolean));
    const content = conciseHoverCards[project.id] ?? {
      details: project.work,
      references: [{ label: 'Project source', title: project.name, url: project.source }],
    };
    hoverCredit.textContent = fullContributorName(project).replace(/\bfamily\b/g, 'Family');
    hoverName.textContent = project.name;
    hoverYear.textContent =
      getAtlasView() === 'generations'
        ? `${project.year} · ${generationStudy.periodLabel(project.id)}`
        : String(project.year);
    hoverYear.dateTime = String(project.year);
    hoverDetail.textContent = [...addresses].join(' / ') || 'Address unavailable';
    const count = word.visibleProjects.length;
    hoverWork.textContent = content.details;
    hoverReferences.replaceChildren(
      ...content.references.map((reference) => {
        const link = document.createElement('a');
        link.textContent = reference.label;
        link.href = reference.url;
        link.title = reference.title;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        return link;
      }),
    );
    hoverDrawing.removeAttribute('hidden');
    hoverDrawing.setAttribute('aria-label', `Pen-and-ink illustration of ${project.name}`);
    hoverLabel.hidden = false;
    hoverLabel.classList.toggle('is-pinned', pinned);
    hoverLabel.setAttribute('aria-hidden', 'false');
    wordCardActions.hidden = count < 2;
    cardPrevious.hidden = count < 2;
    cardNext.hidden = count < 2;
    const { viewBox, artwork } = projectIllustration(project);
    hoverDrawing.setAttribute('viewBox', viewBox);
    hoverArt.innerHTML = artwork;
    hoverLabel.scrollTop = 0;
    positionWordCard();
  }

  function dismissWordCard() {
    if (wordCard?.pinned) wordCard.word.group.focus({ preventScroll: true });
    closeWordCard();
  }

  function changePreviewProject(step) {
    const { word, index } = wordCard;
    const count = word.visibleProjects.length;
    showWordCard(word, (index + step + count) % count, true);
  }

  cardPrevious.addEventListener('click', () => changePreviewProject(-1));
  cardNext.addEventListener('click', () => changePreviewProject(1));
  lookup('.word-card-close').addEventListener('click', dismissWordCard);
  window.addEventListener('resize', () => {
    if (wordCard) showWordCard(wordCard.word, wordCard.index, wordCard.pinned);
  });
  window.addEventListener('scroll', positionWordCard, { passive: true });
  new ResizeObserver(() => {
    if (wordCard) positionWordCard();
  }).observe(lookup('.map-stage'));

  hoverLabel.addEventListener('pointerenter', cancelWordCardDismiss);
  hoverLabel.addEventListener('pointerleave', deferWordCardDismiss);
  hoverLabel.addEventListener('focusin', cancelWordCardDismiss);
  hoverLabel.addEventListener('focusout', (event) => {
    if (!(event.relatedTarget instanceof Element && hoverLabel.contains(event.relatedTarget)))
      deferWordCardDismiss();
  });

  return {
    get active() {
      return wordCard;
    },
    show: showWordCard,
    close: closeWordCard,
    dismiss: dismissWordCard,
    contains: (element) => hoverLabel.contains(element),
    cancelDismiss: cancelWordCardDismiss,
    deferDismiss: deferWordCardDismiss,
    focusReference: () => hoverReferences.querySelector('a').focus({ preventScroll: true }),
  };
}
