export type Project = {
  id: string;
  name: string;
  borough: string;
  year: number;
  decade: string;
  category: string;
  location: string;
  latitude: number;
  longitude: number;
  x: number;
  y: number;
  coordinateQuality: string;
  connectionCount: number;
  contributors: string;
  workDetails: string;
  sourceUrl: string;
  special: boolean;
  timelineYear?: number | null;
  contributionDate?: string;
  contributionPeriods?: { start: number; end: number; label: string }[];
  evidenceType?: 'named' | 'heritage';
  evidenceNote?: string;
  sources?: { label: string; url: string }[];
};

declare global {
  interface Window {
    PROJECTS_DATA: Project[];
    NYC_BOROUGH_MAP: {
      source: string;
      sourceUrl: string;
      labels: Record<string, [number, number]>;
      paths: Record<string, string>;
    };
  }
}

export {};
