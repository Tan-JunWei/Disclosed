import { FilePath, FullSlug, joinSegments } from "../../util/path"
import { QuartzEmitterPlugin } from "../types"
import { write } from "./helpers"
import DepGraph from "../../depgraph"
import { buildPostEntries } from "../../util/posts"
import { absoluteUrl } from "../../util/siteUrl"

export const ResearchFeed: QuartzEmitterPlugin = () => {
  const slug = "static/research" as FullSlug
  return {
    name: "ResearchFeed",
    getQuartzComponents: () => [],
    async getDependencyGraph(ctx, content) {
      const graph = new DepGraph<FilePath>()
      for (const [, file] of content) {
        graph.addEdge(
          file.data.filePath!,
          joinSegments(ctx.argv.output, `${slug}.json`) as FilePath,
        )
      }
      return graph
    },
    async emit(ctx, content) {
      const cfg = ctx.cfg.configuration
      const entries = buildPostEntries(
        cfg,
        content.map(([, file]) => file.data),
      )
        .filter((entry) => entry.kind === "research")
        .map((entry) => ({
          title: entry.title,
          url: absoluteUrl(cfg.baseUrl, entry.slug),
          category: entry.category,
          project: entry.project,
          severity: entry.severity,
          cvss: entry.cvss,
          cve: entry.cve,
          cwe: entry.cwe,
          advisory: entry.advisory,
          date: entry.date?.toISOString().slice(0, 10),
        }))
        .sort((a, b) => a.url.localeCompare(b.url))

      return [
        await write({
          ctx,
          slug,
          ext: ".json",
          content: JSON.stringify({ version: 1, entries }, null, 2) + "\n",
        }),
      ]
    },
  }
}
