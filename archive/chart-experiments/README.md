# Ugly chart exploration set

These are deliberately plain, reproducible exploration charts for assignment 01A. They are not a final visual system and should not be submitted as unaided human design work.

1. `01-present-day-reach.svg` compares four selected annual visitor/attendance estimates. The definitions and dates differ, so the chart explicitly does **not** sum them. Its data file preserves source URLs and limitations.
   `01b-reach-since-opening-scenario.svg` multiplies those annual estimates by years from a project opening/completion milestone through 2020. It is a constant-rate scenario, not observed lifetime attendance or attributable total impact.
2. `02-projects-by-borough.svg` counts distinct documented projects for every borough listed on a contribution record. A multi-borough project counts once in each listed borough.
3. `03-continuity-by-decade.svg` counts a project in a period only when a dated contribution point or a closed documented contribution span overlaps that period. Undated records are excluded. The 2020 column is one year, not a decade.

Rebuild from the repository root:

```sh
python3 scripts/make_ugly_charts.py
```

Before using the charts in class, verify the plotted values against the chart-data CSVs, read the source pages for Chart 1, and record the AI-supported chart generation in the required process log.
