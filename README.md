# Who Built New York?

*Who Built New York?* is an interactive map about the work Italian immigrants and Italian Americans did on New York City’s buildings and infrastructure from 1880 to 2020. It begins with a census timeline, then zooms in on the people, workshops, and firms behind individual projects across the five boroughs.

[Open *Who Built New York?* on GitHub Pages](https://catietaras.github.io/info_aesthetics_final/)

## How the app was built

The app grew out of a [standalone HTML prototype](output/built-by-hand-contributor-cloud.html). I moved the page into React, kept the map interactions in JavaScript, and pulled the data and artwork into their own files. The visualization data lives in JSON in [`src/data`](src/data/), and Vite bundles it with the app. The photographs and illustrations are served as static files from [`public/assets`](public/assets/).

Both maps are drawn in SVG. The five borough outlines come from the NYC Department of City Planning’s shoreline-clipped boundary dataset, release 26C. The geographic shapes were converted to SVG paths ahead of time, so the browser can draw them directly. [NYC Open Data borough boundaries](https://data.cityofnewyork.us/City-Government/Borough-Boundaries/gthc-hcne)

The Timeline places contributors’ surnames on the map as their projects appear. Selecting a name brings up an illustration, a short account of the work, and its sources. The Generations view follows five workshops, firms, and groups of collaborators across time so readers can explore their work project by project.

### Design and prototyping

- **Early explorations.** I tested views of project counts, work across generations, and present-day reach. In-class sketches and a revised storyboard set the sequence from the historical hook to the map and the final takeaway. The digital wireframe brought the map and project photo views together. [Early chart studies](archive/chart-experiments/)
- **Visual direction.** The moodboard drew on archival street photographs, historical aerials, and editorial data stories. An atlas-inspired style guide established warm paper, ruled borders, serif headlines, monospaced labels, and a consistent color for each borough.
- **Critique and revision.** Feedback moved the context charts ahead of the map. The prototype became a single scrolling story. I removed the separate detailed 3D map view and kept the five-borough atlas for independent exploration after the guided tour.
- **First interactive prototype.** A full-screen 1901 photograph of Washington Square Arch faded into the opening data as the reader scrolled. The guided map moved through five stops, each with an inline photo slider. The full atlas included decade playback, borough focus, project records, and filters for cumulative projects or contributions active in a selected decade. On phones, each tour stop had its own map. The introduction also supported reduced-motion preferences. [Earlier prototype notes](archive/github-public-website/README.md#design-and-prototyping)
- **From collages to contributor names.** I tried a cut-paper map of Manhattan, then tested project collages across all five boroughs, a timeline that added project illustrations over time, and an overhead drawing study. I eventually used contributors’ surnames as the map labels and put the illustrations in project cards, where there was room for the full credit, the work performed, and source links. [Manhattan collage](archive/prototypes/manhattan-paper-collage.html) · [Overhead drawing study](archive/prototypes/built-by-hand-overhead-study.html)
- **Placing and sizing the names.** I tested how labels fit along routes in Queens before working through the rest of the city. Labels are placed using a project’s documented site, route, or area, with small offsets where names would otherwise overlap. Documented project dimensions determine three type sizes. I also checked whether readers could zoom in to read the names and open project cards on desktop and phones. [Queens route study](archive/prototypes/built-by-hand-contributor-cloud-queens-routes.html) · [Bridge and tunnel review](output/project-placement-system/crossing-label-check/review.md)
- **Reworking the opening.** I tried the five-borough outline on its own, then used it to show six census snapshots of Italian-born New Yorkers. The opening now moves from Lewis Hine’s photograph of street laborers to the census map, then into the project timeline. I tested the census fill and source panel at desktop and phone sizes. [Census map study](output/opening-map/)
- **Bringing Generations into the atlas.** I added a Generations view to the same map as the Timeline. Readers can select a case to see which projects are connected, then step through the periods to see when that workshop, firm, or group worked. I carried both views, the census introduction, and the project cards into the React build. [Generations in the HTML prototype](output/built-by-hand-contributor-cloud.html#generations)

### Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. `npm run build` writes the production site to `dist/`, and `npm run preview` serves that build locally.

GitHub Pages serves the production build from the `gh-pages` branch.

## How the data was collected and processed

### Census map

I used six U.S. decennial census counts from 1880 to 1930 to show how New York’s Italian-born population changed during and just after the peak decades of Italian immigration to the United States. Each figure counts people born in Italy who were living in New York on the census date. [Library of Congress background on Italian immigration](https://www.loc.gov/classroom-materials/immigration/italian/the-great-arrival/)

For 1880 and 1890, I added the separately published totals for the cities of New York and Brooklyn. From 1900 on, the figures cover all five boroughs after the 1898 consolidation. On the opening map, the area filled in each year is proportional to that year’s count divided by the 1930 total of 440,250 residents. [Census tables and calculation notes](public/immigration-research/census-statistics.html) · [Census data used in the app](src/data/census.json)

### Name Map

I started with a borough-by-decade inventory and built a database connecting construction projects across the five boroughs to the Italian immigrants and Italian Americans credited with the work. I reviewed city and state records, including landmark designation reports and historic surveys, as well as construction records, court cases, archival collections, oral histories, museum catalogs, newspapers, trade publications, scholarly research, and contractor portfolios and company histories. I also consulted historic photographs, aerial images, and plans to identify sites and illustrate the projects. The SQLite image database is part of the local research archive. [Research workbook](research/NYC_Buildings_Infrastructure_1880-2020.xlsx) · [Contributor records and source links](research/NYC_Documented_Italian_Connections.csv)

I used these criteria to decide which contributions qualified for the map.

- **Place and period.** The work took place in one of New York City’s five boroughs between 1880 and 2020.
- **Work on a built project.** The credit had to describe a specific contribution to a building, piece of infrastructure, landscape, or landmark. This could include architectural or engineering design for built work, construction management, trade work, fabrication, materials supply for a documented project, or restoration. Permanent monuments and artwork integrated into buildings or infrastructure also qualified.
- **Evidence for the credit.** The sources had to establish the site, date or project phase, and the contributor’s specific role. Where the exact work date was unresolved, I recorded the documented milestone and explained what it dated.
- **Evidence for the Italian connection.** I used biographies, oral histories, family histories, and other sources to verify the Italian immigrant or Italian American connection independently of the surname. The records also identify Italy-based collaborators. [Construction inclusion audit](output/NYC_Construction_Inclusion_Audit_1880-2020.csv)

I used contributors’ surnames to represent the projects on the map. Each label needed a documented name, location, and project measurement. I used GIS data, including building footprints, site boundaries, and street and route geometry, to place each name near its documented site, along its route, or within its project area. The cards give the full credit and describe the specific work. [Atlas data](src/data/atlas.json) · [Placement review](output/project-placement-system/placement-table.html)

I used the physical scale of the associated building, site, or route to set the size of the type. I recorded dimensions in feet and miles using published measurements, GIS, and scaled plans. The map uses three type sizes for projects under 250 feet, projects from 250 to less than 1,000 feet, and projects 1,000 feet or larger. [Project measurements](src/data/project-size-measurements.json) · [Size tier review](output/project-scale-research/three-size-tiers-validation.json)

### Generations view

I grouped the project dates into roughly 30-year periods to represent generations, starting with 1880–1909. The last period begins in 2000 and runs through the dataset’s 2020 cutoff. I chose five case studies from the database and grouped their projects by period. They follow the Piccirilli workshop, Rapuano and collaborators, the DeMatteis Organization, Perini firms and partners, and Sciame Construction. Taken together, the projects show how Italian immigrants and Italian Americans continued building New York City across multiple generations. [Generations in the HTML prototype](output/built-by-hand-contributor-cloud.html#generations)

### Bibliography

The bibliography uses Chicago notes and bibliography style. It includes the project datasets, census tables, records behind the construction and contributor credits, GIS sources, photographs, and design precedents. [Read the bibliography](research/BIBLIOGRAPHY.md) · [Zotero import file](research/built-by-hand-zotero.json)

## AI statement

I used Codex to help research sources, try out chart and map ideas, build and test the app, and edit the README and bibliography. I chose the research questions, set the criteria for which projects to include, and decided how to tell the story through the maps. My process log describes how I used AI and what I changed along the way.

[Read the AI process log (PDF)](output/pdf/Built-by-Hand-AI-Process-Log.pdf)
