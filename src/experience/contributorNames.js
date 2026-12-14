const wordAliases = new Map([
  ['DeMatteis Organization', 'DeMatteis'],
  ['Peter Scalamandre & Sons and Hendrickson Bros.', 'Scalamandre & Hendrickson'],
  ['Gilmore D. Clarke and Michael Rapuano', 'Michael Rapuano'],
  ['Gilmore D. Clarke & Michael Rapuano', 'Michael Rapuano'],
  ['Clarke & Rapuano / Michael Rapuano', 'Michael Rapuano'],
  ['Port Morris Tile & Terrazzo, working with Atlas Tile and Marble', 'Port Morris Tile'],
  ['Port Morris Tile & Marble Corp.', 'Port Morris Tile'],
  ['Port Morris Tile & Marble', 'Port Morris Tile'],
  ['Perini / Perini North River Associates', 'Perini'],
  ['Cavaglieri & Sultan', 'Giorgio Cavaglieri'],
  ['Petrillo Stone Corporation / Petrillo family', 'Petrillo family'],
  ['Darling, Innocenti & Webel / Umberto Innocenti', 'Darling, Innocenti & Webel'],
  ['Thomas “Marsie” Tedesco / Our Lady of Mount Carmel Society', 'Thomas Tedesco'],
  ['De Paoli Company, L. Del Turco & Brothers, and V. Foscato', 'De Paoli / Del Turco / Foscato'],
  ['Sciame Construction', 'Sciame'],
  ['F.J. Sciame Construction', 'Sciame'],
  ['Posillico Inc.', 'Posillico'],
  ['Posillico Environmental', 'Posillico'],
  ['Posillico Civil / Tully Construction joint venture', 'Posillico'],
  ['Perini and joint-venture partners', 'Perini'],
  ['Tutor Perini Civil', 'Perini'],
  ['Perini Corporation, Air Rail Transit Consortium member', 'Perini'],
  ['Grow-Perini', 'Perini'],
  ['Perini / O&G joint venture', 'Perini'],
  ['Tutor Perini Corporation', 'Perini'],
  ['Tutor Perini / Perini Management Services', 'Perini'],
  ['Piccirilli Brothers Marble Carving Studios', 'Piccirilli Brothers'],
  ['Attilio Piccirilli and the Piccirilli Brothers', 'Attilio Piccirilli'],
  ['Port Morris Tile & Terrazzo', 'Port Morris Tile'],
  ['Campagna Construction and the Paterno family', 'Campagna & Paterno'],
  ['Clarke and Rapuano', 'Clarke & Rapuano'],
  ['Michael Rapuano and Gilmore D. Clarke', 'Michael Rapuano'],
  [
    'Michael Rapuano, with Gilmore D. Clarke and the associated architectural team',
    'Michael Rapuano',
  ],
  ['Joseph P. Pollia', 'Joseph Pollia'],
  ['Giovanni Turini; Italian community fundraising committee', 'Giovanni Turini'],
  [
    'Adriano Armezzani; Antonio Federici and sons; Italian immigrant craftspeople',
    'Armezzani & Federici',
  ],
  [
    'Belmont Italian immigrant parishioners; Father Joseph (Giuseppe) Caffuzzi',
    'Giuseppe Caffuzzi',
  ],
  ['Pietro Belluschi, with Emery Roth & Sons and Walter Gropius', 'Pietro Belluschi'],
  ['Giorgio Cavaglieri / Cavaglieri and Gran Architects', 'Giorgio Cavaglieri'],
  ['Yonkers Contracting / Petrillo family', 'Petrillo family'],
  ['Yonkers Contracting Company; Scalamandre/Oliveira JV', 'Scalamandre / Oliveira'],
  [
    'Travisanutto Mosaics · glass mosaic fabrication; Miotto Mosaic Art Studios · mosaic collaboration and installation supervision',
    'Travisanutto & Miotto',
  ],
]);

export function projectName(project) {
  return (
    project.mapCredit?.name ??
    project.namedCredit?.name ??
    (project.id === 54
      ? 'Michael Rapuano'
      : (wordAliases.get(project.contributor) ?? project.contributor))
  );
}
export function fullContributorName(project) {
  // Both given names are already recorded in the original project credit.
  if (project.id === 62) return 'Adriano Armezzani & Antonio Federici';
  return projectName(project);
}
const compactNames = new Map([
  ['Ferruccio Vitale with Alfred Geiffert Jr.', 'Vitale'],
  ['Piccirilli Brothers', 'Piccirilli'],
  ['Ferruccio Mariutto & Pietro Vescovi', 'Mariutto & Vescovi'],
  ['Frederick & Alfonso DeMatteis', 'DeMatteis'],
  ['August & John Petrillo', 'Petrillo'],
  ['Travisanutto & Miotto', 'Travisanutto & Miotto'],
]);
export function compactProjectName(name) {
  if (compactNames.has(name)) return compactNames.get(name);
  if (name.endsWith(' family')) return name.replace(/ family$/, '');
  if (/[&/]/.test(name)) return name;
  const personal = name.replace(/,.*$/, '').replace(/\s+Jr\.?$/, '');
  return personal.match(/\b(?:De|Di|Del|Della|Da|La)\s+\S+$/)?.[0] ?? personal.split(' ').at(-1);
}
