"""Assemble aligned project photographs from NYC OTI's historical map tiles.

Run with Python 3 and Pillow from the repository root. Each project's frames
reuse one Web Mercator crop even when the archival survey date changes.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import sys
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from PIL import Image

TILE_SIZE = 256
FRAME_SIZE = (1000, 650)
EARTH_CIRCUMFERENCE = 40_075_016.686
BASE = 'https://tiles.arcgis.com/tiles/yG5s3afENB5iO9fj/arcgis/rest/services'
LAYERS = {
    1924: 'Ortho_1924_Mosaic', 1951: 'NYC_Orthos_1951', 1996: 'Ortho_1996_Mosaic',
    2004: 'NYC_Ortho_2004', 2006: 'NYC_Orthos_2006', 2008: 'NYC_Orthos_2008',
    2010: 'NYC_Orthos_2010', 2012: 'NYC_Orthos_2012', 2014: 'NYC_Orthos_2014',
    2016: 'NYC_Orthos_2016', 2018: 'NYC_Orthos_2018',
    2020: 'NYC_Orthos_-_2020', 2022: 'NYC_Orthos_2022',
}
ROOT = Path(__file__).resolve().parents[1]


def frame_geometry(settings):
    latitude, longitude, width_meters = settings
    radians = math.radians(latitude)
    zoom = round(math.log2(1000 * EARTH_CIRCUMFERENCE * math.cos(radians) / (256 * width_meters)))
    scale = TILE_SIZE * (2 ** zoom)
    x = (longitude + 180) / 360 * scale
    y = (1 - math.asinh(math.tan(radians)) / math.pi) / 2 * scale
    width = round(width_meters * scale / (EARTH_CIRCUMFERENCE * math.cos(radians)))
    height = round(width * FRAME_SIZE[1] / FRAME_SIZE[0])
    left, top = round(x - width / 2), round(y - height / 2)
    return zoom, left, top, width, height


def fetch(tile):
    year, zoom, x, y = tile
    url = f'{BASE}/{LAYERS[year]}/MapServer/tile/{zoom}/{y}/{x}'
    request = Request(url, headers={'User-Agent': 'Built by Hand NYC archival project'})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=14) as response:
                with Image.open(BytesIO(response.read())) as image:
                    if image.size != (TILE_SIZE, TILE_SIZE):
                        raise ValueError(f'Unexpected tile dimensions: {image.size}')
                    return image.convert('RGBA')
        except (OSError, ValueError) as error:
            if isinstance(error, HTTPError) and error.code == 404:
                return None
            if attempt == 2:
                print(f'Tile {tile}: {error}', file=sys.stderr)
                return None


def main():
    manifest = json.loads((ROOT / 'src/data/projectPhotoMilestones.json').read_text())
    selected_ids = set(sys.argv[1:])
    output = ROOT / 'public/assets/project-timelines'
    output.mkdir(parents=True, exist_ok=True)
    frames = {}
    for project_id, project in manifest.items():
        if selected_ids and project_id not in selected_ids:
            continue
        zoom, left, top, width, height = frame_geometry(project['frame'])
        for event in project['events']:
            year = event['year']
            if str(year) in project.get('photographs', {}):
                continue
            tiles = [
                (year, zoom, x, y)
                for x in range(left // TILE_SIZE, (left + width - 1) // TILE_SIZE + 1)
                for y in range(top // TILE_SIZE, (top + height - 1) // TILE_SIZE + 1)
            ]
            frames[project_id, year] = left, top, width, height, tiles

    tiles = sorted({tile for *_, tiles in frames.values() for tile in tiles})
    print(f'Retrieving {len(tiles)} tiles for {len(frames)} photographs.', flush=True)
    with ThreadPoolExecutor(max_workers=18) as pool:
        downloaded = dict(zip(tiles, pool.map(fetch, tiles)))
    all_hashes = {}
    failures = []
    for (project_id, year), (left, top, width, height, tiles) in frames.items():
        canvas = Image.new('RGBA', (width, height))
        for tile in tiles:
            _, _, x, y = tile
            if downloaded[tile] is not None:
                canvas.paste(downloaded[tile], (x * TILE_SIZE - left, y * TILE_SIZE - top))
        pixels = canvas.getchannel('A')
        coverage = sum(pixels.histogram()[1:]) / (width * height)
        if coverage < 0.55:
            failures.append((project_id, year, round(coverage, 2)))
            continue
        if coverage < 0.98:
            print(f'{project_id} {year}: survey coverage {coverage:.0%}', flush=True)
        frame = Image.new('RGB', canvas.size, '#f3f0e7')
        frame.paste(canvas, mask=canvas.getchannel('A'))
        frame = frame.resize(FRAME_SIZE, Image.Resampling.LANCZOS)
        digest = sha256(frame.tobytes()).hexdigest()
        if digest in all_hashes.get(project_id, set()):
            raise ValueError(f'{project_id}: survey {year} repeats an earlier frame')
        all_hashes.setdefault(project_id, set()).add(digest)
        frame.save(output / f'{project_id.lower()}-{year}.webp', quality=87)
    if failures:
        raise SystemExit(f'Missing frames: {failures}')
    print(f'Saved {len(frames)} distinct, consistently framed photographs.', flush=True)


if __name__ == '__main__':
    main()
