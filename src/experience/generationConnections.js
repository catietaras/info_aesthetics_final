import { svg } from './svg';

export function setupGenerationConnections(
  root,
  { generationStudy, generationWords, wordLayer, getAtlasView },
) {
  const lookup = (selector) => root.querySelector(selector);

  const connectionLayer = lookup('.generation-connections');
  const connectionStatus = lookup('.generation-connection-status');
  const connectionCount = lookup('.generation-connection-count');
  const connectionChart = lookup('.generation-mini-chart');
  let connectedCase = null;
  let connectedWords = [];
  let pinnedCase = null;
  let miniChartCase = null;
  let miniChartInteractive = false;

  function caseForWord(word) {
    return word?.visibleProjects.length
      ? generationStudy.caseForProject(word.projects[0].id)
      : null;
  }

  function drawGenerationChart(group) {
    const interactive = group === pinnedCase;
    if (group !== miniChartCase || interactive !== miniChartInteractive) {
      miniChartCase = group;
      miniChartInteractive = interactive;
      const periods = generationStudy.periodsForCase(group);
      connectionChart.replaceChildren(
        ...periods.map(({ index, label, count }, i) => {
          const cell = document.createElement('li');
          cell.className = 'generation-mini-cell';
          cell.dataset.generation = index;
          cell.classList.toggle('is-empty', !count);
          cell.classList.toggle('links-before', Boolean(count && periods[i - 1]?.count));
          cell.classList.toggle('links-after', Boolean(count && periods[i + 1]?.count));
          const name = `${label}, ${count} ${count === 1 ? 'project' : 'projects'}`;
          const canJump = interactive && count > 0;
          const choice = document.createElement(canJump ? 'button' : 'span');
          choice.className = 'generation-mini-choice';
          if (canJump) {
            choice.type = 'button';
            choice.dataset.period = index;
            choice.setAttribute('aria-label', `Jump to ${name}`);
            choice.setAttribute('aria-controls', 'bbh-atlas-map');
            choice.addEventListener('click', () => generationStudy.showPeriod(index));
          } else cell.setAttribute('aria-label', name);
          const dot = document.createElement('span');
          dot.className = 'generation-mini-dot';
          dot.textContent = count || '—';
          dot.setAttribute('aria-hidden', 'true');
          const period = document.createElement('span');
          period.className = 'generation-mini-period';
          period.setAttribute('aria-hidden', 'true');
          const [start, end] = label.split('–');
          period.append(start + '–', document.createElement('wbr'), end);
          choice.append(dot, period);
          cell.append(choice);
          return cell;
        }),
      );
    }
    for (const button of connectionChart.querySelectorAll('button')) {
      if (Number(button.dataset.period) === generationStudy.currentPeriod())
        button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }
  }

  function showGenerationConnections(nextCase, { refresh = false } = {}) {
    if (nextCase === connectedCase && !refresh) return;
    for (const previous of connectedWords) previous.group.classList.remove('generation-connected');
    connectedCase = nextCase;
    connectedWords = nextCase
      ? generationWords.filter(
          (candidate) =>
            candidate.visibleProjects.length &&
            generationStudy.caseForProject(candidate.projects[0].id) === nextCase,
        )
      : [];
    wordLayer.classList.toggle('has-connections', connectedWords.length > 0);
    connectionLayer.replaceChildren();
    connectionStatus.hidden = !nextCase;
    if (!nextCase) return;
    for (const related of connectedWords) related.group.classList.add('generation-connected');
    connectionStatus.querySelector('strong').textContent = nextCase.name;
    connectionCount.textContent = `${connectedWords.length} ${connectedWords.length === 1 ? 'project' : 'projects'} shown`;
    drawGenerationChart(nextCase);
    if (connectedWords.length < 2) return;
    const toMap = lookup('#bbh-atlas-map').getScreenCTM().inverse();
    const points = connectedWords.map((related) => {
      const bounds = related.text.getBoundingClientRect();
      return new DOMPoint(
        bounds.left + bounds.width / 2,
        bounds.top + bounds.height / 2,
      ).matrixTransform(toMap);
    });
    // Join each project to its nearest connection in the growing group.
    // One line per added project keeps the larger case studies readable.
    const linked = [points.shift()];
    while (points.length) {
      let closest = { distance: Infinity };
      for (const from of linked) {
        points.forEach((to, index) => {
          const distance = (from.x - to.x) ** 2 + (from.y - to.y) ** 2;
          if (distance < closest.distance) closest = { from, to, index, distance };
        });
      }
      const { from, to, index } = closest;
      connectionLayer.append(svg('line', { x1: from.x, y1: from.y, x2: to.x, y2: to.y }));
      linked.push(...points.splice(index, 1));
    }
  }

  function previewGenerationConnections(word) {
    if (!pinnedCase) showGenerationConnections(caseForWord(word));
  }

  function pinGenerationConnections(word) {
    pinnedCase = caseForWord(word);
    updateGenerationPressedStates();
    showGenerationConnections(pinnedCase, { refresh: true });
  }

  function clearGenerationConnections() {
    if (pinnedCase) {
      pinnedCase = null;
      updateGenerationPressedStates();
    }
    showGenerationConnections(null);
  }

  function updateGenerationPressedStates() {
    for (const word of generationWords) {
      if (getAtlasView() === 'generations') {
        word.group.setAttribute(
          'aria-pressed',
          generationStudy.caseForProject(word.projects[0].id) === pinnedCase,
        );
      } else word.group.removeAttribute('aria-pressed');
    }
  }

  function refresh() {
    showGenerationConnections(pinnedCase, { refresh: true });
  }

  return {
    preview: previewGenerationConnections,
    pin: pinGenerationConnections,
    clear: clearGenerationConnections,
    updatePressedStates: updateGenerationPressedStates,
    refresh,
  };
}
