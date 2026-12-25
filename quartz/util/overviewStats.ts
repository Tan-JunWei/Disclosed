import { PostEntry } from "./posts"
import { DIFFICULTY_ORDER } from "./ratings"
import { OverviewFigure, OverviewIcon, Section } from "./sections"
import { isTechniqueTag } from "./techniques"

/** One figure in the row at the top of a collection's landing page, read as "36 advisories". */
export interface OverviewStat {
  value: number
  label: string
  icon: OverviewIcon
}

const distinct = (values: string[]) => new Set(values).size

function buildStat(figure: OverviewFigure, posts: PostEntry[]): OverviewStat {
  const count = (icon: OverviewIcon, value: number, one: string, many: string) => ({
    icon,
    value,
    label: value === 1 ? one : many,
  })

  if (typeof figure === "object") {
    const tag = figure.tag.toLowerCase()
    const value = posts.filter((post) => post.tags.some((t) => t.toLowerCase() === tag)).length
    return { value, label: figure.label, icon: figure.icon }
  }

  switch (figure) {
    case "categories":
      return count("grid", distinct(posts.map((post) => post.category)), "category", "categories")
    case "techniques":
      return count(
        "wrench",
        distinct(posts.flatMap((post) => post.tags.filter(isTechniqueTag))),
        "tool or technique",
        "tools and techniques",
      )
    case "mediumOrHarder": {
      const from = DIFFICULTY_ORDER.indexOf("medium")
      const value = posts.filter(
        ({ difficulty }) => difficulty && DIFFICULTY_ORDER.indexOf(difficulty) >= from,
      ).length
      return { value, label: "medium or harder", icon: "gauge" }
    }
    case "projects":
      return count(
        "box",
        distinct(posts.flatMap((post) => post.project ?? [])),
        "project",
        "projects",
      )
    case "cves":
      return count("bug", distinct(posts.flatMap((post) => post.cve)), "CVE", "CVEs")
    case "weaknesses":
      return count(
        "link",
        distinct(posts.flatMap((post) => post.cwe)),
        "weakness type",
        "weakness types",
      )
  }
}

/** The post count followed by the figures chosen for the section. Figures of zero are left out. */
export function overviewStats(section: Section, entries: PostEntry[]): OverviewStat[] {
  const posts = entries.filter((entry) => entry.section === section.folder)
  const { one, many } = section.noun
  return [
    {
      value: posts.length,
      label: posts.length === 1 ? one : many,
      icon: section.kind === "research" ? "shield" : "flag",
    } as const,
    ...section.overview.map((figure) => buildStat(figure, posts)),
  ].filter((stat) => stat.value > 0)
}
