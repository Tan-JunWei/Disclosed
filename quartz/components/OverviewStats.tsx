import { PostEntry } from "../util/posts"
import { OverviewIcon, Section } from "../util/sections"
import { overviewStats } from "../util/overviewStats"

/** Line icons on a 24 unit grid. */
const ICONS: Record<OverviewIcon, string> = {
  shield: "M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6zM9 12l2 2 4-4",
  flag: "M6 21V4M6 5c4-2.5 7 2 12 0v9c-5 2-8-2.5-12 0",
  box: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  bug: "M9 8a3 3 0 0 1 6 0M8 10h8v5a4 4 0 0 1-8 0zM4 8l4 3M20 8l-4 3M3 14h5M16 14h5M5 20l3.5-2.5M19 20l-3.5-2.5",
  link: "M10 14l4-4M8.5 11.5L6 14a3.5 3.5 0 0 0 5 5l2-2M15.5 12.5L18 10a3.5 3.5 0 0 0-5-5l-2 2",
  grid: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  wrench:
    "M14.5 6.5a4.5 4.5 0 0 1 5.6-1.2l-3 3 .6 2 2 .6 1-1a4.5 4.5 0 0 1-6.2 4.6L8 21a2.1 2.1 0 0 1-3-3l6.5-6.5a4.5 4.5 0 0 1 3-5z",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
  network: "M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4",
  log: "M6 3h9l4 4v14H6zM14.5 3v5H19M9.5 12h6M9.5 16h6",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  gauge: "M4.5 18a9 9 0 1 1 15 0M12 14l4-5M12 14h.01",
}

/** The panel of figures between a landing page's intro and its list of posts. */
export function OverviewStats({ section, entries }: { section: Section; entries: PostEntry[] }) {
  return (
    <ul class="wc-stats" aria-label="Collection statistics">
      {overviewStats(section, entries).map(({ value, label, icon }) => (
        <li key={label}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS[icon]} />
          </svg>
          <div>
            <strong>{value}</strong> <span>{label}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
