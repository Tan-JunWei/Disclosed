import test from "node:test"
import assert from "node:assert/strict"
import path from "node:path"
import { GlobalConfiguration } from "../cfg"
import { QuartzPluginData } from "../plugins/vfile"
import { FilePath, slugifyFilePath } from "./path"
import { overviewStats } from "./overviewStats"
import { buildPostEntries } from "./posts"
import { SECTIONS, findSection } from "./sections"

const cfg = { defaultDateType: "created" } as GlobalConfiguration

function post(relativePath: string, frontmatter: Record<string, unknown>): QuartzPluginData {
  return {
    slug: slugifyFilePath(relativePath as FilePath),
    relativePath: relativePath as FilePath,
    filePath: `content/${relativePath}` as FilePath,
    frontmatter: { title: path.basename(relativePath, ".md"), tags: [], ...frontmatter },
  } as QuartzPluginData
}

const figures = (folder: string, files: QuartzPluginData[]) =>
  overviewStats(findSection(folder)!, buildPostEntries(cfg, files)).map(
    ({ value, label }) => `${value} ${label}`,
  )

test("every collection has three figures beside its post count", () => {
  for (const section of SECTIONS) assert.equal(section.overview.length, 3, section.folder)
})

test("research figures count each project, CVE and weakness once", () => {
  assert.deepEqual(
    figures("Vulnerability Research", [
      post("Vulnerability Research/Auth/A.md", { cve: "CVE-2026-1111", project: "o/a", cwe: 287 }),
      post("Vulnerability Research/Auth/B.md", { cve: "CVE-2026-1111", project: "o/a", cwe: 79 }),
      post("Vulnerability Research/Auth/C.md", { project: "o/b", cwe: "CWE-79" }),
      post("PicoCTF/Web/D.md", { tags: ["easy"] }),
    ]),
    ["3 advisories", "2 projects", "1 CVE", "2 weakness types"],
  )
})

test("CTF figures cover categories, techniques, tags and difficulty", () => {
  assert.deepEqual(
    figures("PicoCTF", [
      post("PicoCTF/Cryptography/A.md", { tags: ["Cryptography", "easy", "Python", "XOR"] }),
      post("PicoCTF/Forensics/B.md", { tags: ["Forensics", "medium", "Python"] }),
    ]),
    ["2 writeups", "2 categories", "2 tools and techniques", "2 using Python"],
  )
  assert.deepEqual(
    figures("Challenge Creation", [
      post("Challenge Creation/Web/A.md", { tags: ["easy"] }),
      post("Challenge Creation/Web/B.md", { tags: ["medium"] }),
      post("Challenge Creation/OSINT/C.md", { tags: ["hard"] }),
    ]),
    ["3 challenges", "2 categories", "2 medium or harder"],
  )
})
