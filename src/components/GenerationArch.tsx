import type { Project } from '../types';
import { timelineYear } from '../lib/projectTimeline';

const ranges = [
  { generation: 1, label: '1880–1909', start: 1880, end: 1909 },
  { generation: 2, label: '1910–1939', start: 1910, end: 1939 },
  { generation: 3, label: '1940–1969', start: 1940, end: 1969 },
  { generation: 4, label: '1970–1999', start: 1970, end: 1999 },
  { generation: 5, label: '2000–2020', start: 2000, end: 2020 },
];

const decadeColors = ['#754f3b', '#9b5f39', '#bd7339', '#d58d3f', '#e2a849', '#d7bd4c', '#aebe4d', '#77ad57', '#46966a', '#2c7d76', '#28667b', '#36517a', '#514575', '#753e6c', '#a4385b'];
const stoneXs = [82, 98, 264, 280, 114, 248, 130, 232, 146, 216];

export default function GenerationArch({ projects }: { projects: Project[] }) {
  const datedProjects = projects.filter(project => timelineYear(project) !== null);
  const inGeneration = (project: Project, start: number, end: number) => {
    const year = timelineYear(project)!;
    return year >= start && year <= end;
  };
  return (
    <section className="generation-chart" aria-labelledby="generation-chart-title">
      <div className="chart-heading">
        <span id="generation-chart-title">Generations in the Arch</span>
        <span>1880–2020</span>
      </div>
      <svg viewBox="0 0 360 300" role="img" aria-label="Five generational levels with one stone for each documented project">
        <defs>
          <clipPath id="arch-clip">
            <path d="M42 278V112h20V82h40V54h156v28h40v30h20v166H42Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#arch-clip)">
          {ranges.map((range, index) => {
            const records = datedProjects.filter(project => inGeneration(project, range.start, range.end));
            const y = 234 - index * 44;
            return (
              <g key={range.generation}>
                <rect x="42" y={y} width="276" height="44" fill={index % 2 === 0 ? '#e7dac0' : '#ede1c9'} stroke="var(--line)" />
                {records.map((project, stoneIndex) => (
                  <rect
                    key={project.id}
                    x={stoneXs[stoneIndex % stoneXs.length]}
                    y={y + 24 + Math.floor(stoneIndex / stoneXs.length) * 9}
                    width="11"
                    height="7"
                    rx="1"
                    fill={decadeColors[Math.max(0, Math.min(14, Math.floor((timelineYear(project)! - 1880) / 10)))]}
                    stroke="#141a13"
                  />
                ))}
              </g>
            );
          })}
        </g>
        <path className="arch-outline" d="M42 278V112h20V82h40V54h156v28h40v30h20v166H42Z" />
        <path className="arch-opening" d="M116 278v-72c0-45 28-77 64-77s64 32 64 77v72H116Z" />
        {ranges.map((range, index) => {
          const count = datedProjects.filter(project => inGeneration(project, range.start, range.end)).length;
          const y = 234 - index * 44;
          return (
            <g key={`label-${range.generation}`} className="arch-label">
              <text x="48" y={y + 13}>GEN {range.generation}  {range.label}</text>
              <text className="arch-total" x="312" y={y + 14} textAnchor="end">{count}</text>
            </g>
          );
        })}
      </svg>
      <p>One stone per dated project at its first recorded milestone or contribution · {projects.length - datedProjects.length} undated excluded</p>
    </section>
  );
}
