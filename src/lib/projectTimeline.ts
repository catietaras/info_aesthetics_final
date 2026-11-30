import type { Project } from '../types';

// Existing records retain their original milestone. Reviewed additions use the
// documented contribution phase, never the parent building's opening date.
export function timelineYear(project: Project): number | null {
  return project.timelineYear === undefined ? project.year : project.timelineYear;
}

export function activeInDecade(project: Project, decade: number): boolean {
  if (project.contributionPeriods) {
    return project.contributionPeriods.some(period => period.start < decade + 10 && period.end >= decade);
  }
  const year = timelineYear(project);
  return year !== null && year >= decade && year < decade + 10;
}

export function accumulatedByDecade(project: Project, decade: number): boolean {
  const year = timelineYear(project);
  return year !== null && year < decade + 10;
}

export function dateLabel(project: Project): string {
  return project.contributionDate ?? String(project.year);
}
