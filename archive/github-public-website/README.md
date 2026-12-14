# Built by Hand

Built by Hand is an interactive visual essay and atlas about documented Italian American contributions to New York City’s buildings and infrastructure. It follows immigrant laborers, craftspeople, and family firms from the late nineteenth century through 2020, then looks at how two of the sites were used in 2025.

[Open the public prototype](https://catietaras.github.io/info_aesthetics_final/) · [Run locally](#run-locally)

## Research and data

I started with a borough-by-decade inventory of New York projects, then traced who did the work, which part of each project they worked on, and when. The review separated documented contributions from research leads and distinguished the date of the credited work from the opening date of the building or structure. The atlas includes 62 records across the five boroughs. The historical counts use 61 dated projects. The undated United Nations stonework credit appears in the full atlas.

The opening pairs a Library of Congress statistic about New York’s public works laborers in 1890 with national Italian-arrivals figures. The next charts show the borough distribution and group projects by their earliest documented work. The closing chart shows 2025 observatory visits and Mets home-game attendance as separate measures.

## Design and prototyping

- **Early explorations.** I tested views of project counts, work across generations, and present-day reach. In-class sketches and a revised storyboard set the sequence from the historical hook to the map and the final takeaway. The digital wireframe brought the map and project photo views together.
- **Visual direction.** The moodboard drew on archival street photographs, historical aerials, and editorial data stories. An atlas-inspired style guide established warm paper, ruled borders, serif headlines, monospaced labels, and a consistent color for each borough.
- **Critique and revision.** Feedback moved the context charts ahead of the map. The prototype became a single scrolling story. I removed the separate detailed 3D map view and kept the five-borough atlas for independent exploration after the guided tour.
- **Current prototype.** A full-screen 1901 photograph of Washington Square Arch fades into the opening data as the reader scrolls. The guided map then moves through five stops, each with an inline photo slider. The full atlas includes decade playback, borough focus, project records, and filters for cumulative projects or contributions active in a selected decade. On phones, each tour stop has its own map. The introduction also supports reduced-motion preferences.

## Guided stops

1. **Washington Square Arch** — the Piccirilli Brothers’ marble ornament and later statuary.
2. **Brooklyn Museum** — the same workshop’s work on the museum’s façade sculpture.
3. **Citi Field** — concrete placement during construction beside the former Shea Stadium.
4. **Verrazzano–Narrows Bridge** — the 2017 upper-deck replacement.
5. **One Vanderbilt** — excavation, foundations, and transit work beside Grand Central.

## Code and sources

The prototype uses React, TypeScript, and Vite, with SVG mapping and CSS charts. The map and project charts read from [the published project records](public/data/projects-data.js). The workforce statistic, arrivals chart, and attendance chart read from [story context data](src/data/storyContext.json), which includes the original source links. [Photo milestone data](src/data/projectPhotoMilestones.json) supplies dates and captions for the archive and aerial comparisons. The photo views include credits and source links. Borough outlines are credited to NYC Planning, and aerial imagery to the NYC Office of Technology & Innovation. The [cover photograph](https://www.loc.gov/item/2016808162/) is credited to Detroit Publishing Co. via the Library of Congress.

AI assisted with source discovery, early chart and style experiments, and prototype implementation. The prototype links back to the underlying historical, project, and photo sources so readers can check the claims and credits.

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The production build and project-timeline checks run with these commands.

```sh
npm run build
node scripts/check-project-timeline.mjs
```

GitHub Pages serves the production files from the `gh-pages` branch. Run `npm run build:pages` to build for the repository URL.
