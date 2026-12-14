export function setupGenerationStudy(root, atlas, onChange) {
  const lookup = (selector) => root.querySelector(selector);
  const generations = lookup('#bbh-generations');

  const cases = [
    { id: 'piccirilli', name: 'Piccirilli workshop', projects: [1, 2, 4, 8, 9, 33, 34] },
    { id: 'rapuano', name: 'Rapuano and collaborators', projects: [36, 44, 48, 49, 54] },
    { id: 'dematteis', name: 'DeMatteis Organization', projects: [10, 25, 29, 37, 38, 50, 56] },
    { id: 'perini', name: 'Perini firms and partners', projects: [11, 14, 17, 24, 26, 30] },
    { id: 'sciame', name: 'Sciame Construction', projects: [6, 7, 12, 40] },
  ];
  const cutoff = Number(lookup('#bbh-map-year').max);
  const bands = [
    { start: 1880, end: 1909, label: '1880–1909' },
    { start: 1910, end: 1939, label: '1910–1939' },
    { start: 1940, end: 1969, label: '1940–1969' },
    { start: 1970, end: 1999, label: '1970–1999' },
    { start: 2000, end: cutoff, label: '2000–Present' },
  ];
  const caseByProject = new Map(cases.flatMap((group) => group.projects.map((id) => [id, group])));
  const projects = atlas.projects
    .filter(({ id }) => caseByProject.has(id))
    .sort((a, b) => a.year - b.year || a.name.localeCompare(b.name));
  const bandByProject = new Map(
    projects.map(({ id, year }) => [
      id,
      bands.findIndex(({ start, end }) => year >= start && year <= end),
    ]),
  );
  const projectsByCasePeriod = new Map(
    cases.map((group) => [
      group,
      bands.map((_, index) =>
        projects.filter(
          ({ id }) => caseByProject.get(id) === group && bandByProject.get(id) === index,
        ),
      ),
    ]),
  );
  const placements = atlas.placements.filter(({ project }) => caseByProject.has(project));
  const slider = lookup('#bbh-generation-slider');
  const dateLabel = lookup('#bbh-generation-date');
  const table = generations.querySelector('table');
  const detail = generations.querySelector('.generation-projects');
  const detailTitle = detail.querySelector('h3');
  const detailList = detail.querySelector('ul');
  const periodControls = generations.querySelector('.generation-periods');
  let activePeriod = bands.length - 1;
  let activeCount = null;
  let activeCase = null;

  const periodButtons = bands.map((band, index) => {
    const heading = document.createElement('th');
    heading.scope = 'col';
    heading.className = 'generation-date mono';
    heading.textContent = band.label;
    table.tHead.rows[0].append(heading);

    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.generation = index;
    button.style.setProperty('--generation-stop', (100 * index) / (bands.length - 1) + '%');
    const [start, end] = band.label.split('–');
    button.append(start + '–', document.createElement('wbr'), end);
    button.setAttribute('aria-controls', 'bbh-atlas-map');
    button.addEventListener('click', () => showPeriod(index));
    periodControls.append(button);
    return button;
  });
  slider.addEventListener('input', () => showPeriod(Number(slider.value)));

  function clearCount() {
    activeCount?.setAttribute('aria-expanded', 'false');
    activeCount = null;
    activeCase = null;
    detail.hidden = true;
  }

  function showPeriod(index, { manual = true } = {}) {
    clearCount();
    activePeriod = index;
    onChange({ manual });
  }

  function updateControls() {
    const band = bands[activePeriod];
    slider.value = activePeriod;
    slider.dataset.generation = activePeriod;
    slider.style.setProperty(
      '--timeline-progress',
      (100 * activePeriod) / (bands.length - 1) + '%',
    );
    slider.setAttribute('aria-valuetext', band.label);
    dateLabel.value = band.label;
    periodButtons.forEach((button, index) => {
      if (index === activePeriod) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    for (const row of table.rows) {
      Array.from(row.cells).forEach((cell, index) =>
        cell.classList.toggle('generation-current', index === activePeriod + 1),
      );
    }
    const count = projects.filter((project) => isVisible(project.id)).length;
    const label = count + ' case-study projects shown';
    const mapLabel =
      band.label + ' · ' + label + (band.end === cutoff ? ' · records through ' + cutoff : '');
    lookup('#bbh-atlas-map').setAttribute(
      'aria-label',
      activeCase ? mapLabel + ' · ' + activeCase.name + ' highlighted' : mapLabel,
    );
  }

  function isVisible(id) {
    const index = bandByProject.get(id);
    return index >= 0 && index <= activePeriod;
  }

  function periodsForCase(group) {
    const counts = projectsByCasePeriod.get(group).map((period) => period.length);
    const first = counts.findIndex((count) => count > 0);
    const last = counts.findLastIndex((count) => count > 0);
    return bands
      .map(({ label }, index) => ({
        index,
        label,
        count: counts[index],
      }))
      .slice(first, last + 1);
  }

  for (const group of cases) {
    const row = table.tBodies[0].insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.className = 'generation-label';
    heading.textContent = group.name;
    row.append(heading);
    const byBand = projectsByCasePeriod.get(group);
    byBand.forEach((selected, index) => {
      const cell = row.insertCell();
      cell.className = 'generation-count-cell';
      if (!selected.length) {
        cell.classList.add('generation-empty');
        cell.textContent = '—';
        return;
      }
      if (byBand[index - 1]?.length) cell.classList.add('linked-before');
      if (byBand[index + 1]?.length) cell.classList.add('linked-after');
      const band = bands[index];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'generation-count mono';
      button.dataset.generation = index;
      button.textContent = selected.length;
      button.setAttribute(
        'aria-label',
        group.name +
          ', ' +
          band.label +
          ', ' +
          selected.length +
          (selected.length === 1 ? ' project' : ' projects'),
      );
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', detail.id);
      button.addEventListener('click', () => {
        const opening = button !== activeCount;
        clearCount();
        activePeriod = index;
        if (opening) {
          activeCount = button;
          activeCase = group;
          detail.hidden = false;
          button.setAttribute('aria-expanded', 'true');
          detailTitle.textContent = group.name + ' · ' + band.label;
          detailList.replaceChildren(
            ...selected.map(({ name, year }) => {
              const item = document.createElement('li');
              const yearLabel = document.createElement('time');
              yearLabel.dateTime = year;
              yearLabel.textContent = year;
              item.append(yearLabel, name);
              return item;
            }),
          );
        }
        onChange({ manual: true });
      });
      cell.append(button);
    });
  }
  return {
    projects,
    placements,
    bandByProject,
    isVisible,
    updateControls,
    showPeriod,
    currentPeriod: () => activePeriod,
    lastPeriod: bands.length - 1,
    periodsForCase,
    caseForProject: (id) => caseByProject.get(id),
    periodLabel: (id) => bands[bandByProject.get(id)]?.label,
    isMuted: (id) =>
      Boolean(
        activeCase &&
        (caseByProject.get(id) !== activeCase || bandByProject.get(id) !== activePeriod),
      ),
  };
}
