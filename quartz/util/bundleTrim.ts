import fs from "fs"
import type { Plugin } from "esbuild"

/** Removes comments, indentation and blank lines from GLSL. Line breaks stay for `#` directives. */
export function minifyGlsl(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n\s*/g, "\n")
}

export function minifyShaderModule(source: string): string {
  return source.replace(/`[^`]*`/g, minifyGlsl)
}

/** The only built-in chunks three.js adds to a plain ShaderMaterial. */
const NEEDED_CHUNKS = new Set(["colorspace_pars_fragment", "tonemapping_pars_fragment"])

/**
 * Empties the shaders of three.js's built-in materials, a third of its size. The hero only uses
 * ShaderMaterial with its own GLSL, so none of them is ever compiled.
 */
export function dropBuiltInShaders(source: string): string {
  return source.replace(
    /^(var|const) ([\w$]+) = "(?:[^"\\\n]|\\.)*";$/gm,
    (statement, keyword, name) => {
      const isShader = statement.length > 80 && /\\n|void main/.test(statement)
      return isShader && !NEEDED_CHUNKS.has(name) ? `${keyword} ${name} = "";` : statement
    },
  )
}

export const trimHeroBundle: Plugin = {
  name: "trim-hero-bundle",
  setup(build) {
    build.onLoad({ filter: /hero[\\/]shaders\.ts$/ }, async ({ path }) => ({
      contents: minifyShaderModule(await fs.promises.readFile(path, "utf8")),
      loader: "ts",
    }))
    build.onLoad({ filter: /three[\\/]build[\\/]three\.module\.js$/ }, async ({ path }) => ({
      contents: dropBuiltInShaders(await fs.promises.readFile(path, "utf8")),
      loader: "js",
    }))
  },
}
