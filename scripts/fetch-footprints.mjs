import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../public/data/projects-data.js', import.meta.url), 'utf8');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(source, context);
const projects = context.window.PROJECTS_DATA;

const isInfrastructure = (project) => /bridge|rail|road|tunnel|infrastructure/i.test(`${project.category} ${project.name}`);
const isFootprintCandidate = (project) => !project.special && !isInfrastructure(project) && !/monument|garden/i.test(project.category);

function pointInRing(point, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersects = ((yi > point[1]) !== (yj > point[1]))
      && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function contains(feature, point) {
  const polygons = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates];
  return polygons.some((polygon) => pointInRing(point, polygon[0]));
}

function centroid(feature) {
  const polygons = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates];
  const ring = polygons[0][0];
  const total = ring.reduce((sum, coordinate) => [sum[0] + coordinate[0], sum[1] + coordinate[1]], [0, 0]);
  return [total[0] / ring.length, total[1] / ring.length];
}

function distanceMeters(a, b) {
  const latitudeScale = 111_320;
  const longitudeScale = Math.cos((a[1] * Math.PI) / 180) * latitudeScale;
  return Math.hypot((a[0] - b[0]) * longitudeScale, (a[1] - b[1]) * latitudeScale);
}

const features = [];
for (const project of projects.filter(isFootprintCandidate)) {
  const endpoint = new URL('https://data.cityofnewyork.us/resource/5zhs-2jue.geojson');
  endpoint.searchParams.set('$limit', '40');
  endpoint.searchParams.set('$where', `within_circle(the_geom, ${project.latitude}, ${project.longitude}, 140)`);
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`${project.name}: ${response.status} ${response.statusText}`);
  const collection = await response.json();
  const point = [project.longitude, project.latitude];
  const ranked = collection.features
    .map((feature) => {
      const year = Number(feature.properties.construction_year) || project.year;
      const distance = distanceMeters(centroid(feature), point);
      const yearPenalty = Math.min(80, Math.abs(year - project.year) * 1.4);
      return { feature, score: (contains(feature, point) ? -500 : 0) + distance + yearPenalty };
    })
    .sort((a, b) => a.score - b.score);
  if (!ranked.length) continue;
  const chosen = ranked[0].feature;
  const heightFeet = Number(chosen.properties.height_roof) || 80;
  chosen.properties = {
    projectId: project.id,
    projectName: project.name,
    projectYear: project.year,
    source: 'NYC Open Data Building Footprints',
    sourceObjectId: chosen.properties.objectid,
    constructionYear: Number(chosen.properties.construction_year) || null,
    heightMeters: Math.max(8, Math.min(420, heightFeet * 0.3048)),
  };
  features.push(chosen);
  process.stdout.write(`Matched ${project.name}\n`);
}

await writeFile(
  new URL('../public/data/project-footprints.geojson', import.meta.url),
  JSON.stringify({ type: 'FeatureCollection', features }),
);
process.stdout.write(`Saved ${features.length} official project footprints.\n`);
