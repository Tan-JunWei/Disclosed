import test, { describe } from "node:test"
import assert from "node:assert"
import fs from "fs"
import { dropBuiltInShaders, minifyGlsl, minifyShaderModule } from "./bundleTrim"

describe("minifyGlsl", () => {
  test("drops comments and indentation but keeps directives on their own lines", () => {
    const source = "\n  #define A 1 // one\n  /* two\n lines */\n  float b = a / 2.0;\n"
    assert.strictEqual(minifyGlsl(source), "\n#define A 1\nfloat b = a / 2.0;\n")
  })
  test("the hero shaders have no nested template literals, which the module pass cannot read", () => {
    const source = fs.readFileSync("quartz/components/scripts/hero/shaders.ts", "utf8")
    for (const [, expression] of source.matchAll(/\$\{([^}]*)\}/g)) {
      assert.match(expression, /^\w+$/)
    }
    assert.ok(minifyShaderModule(source).length < source.length)
  })
})

describe("dropBuiltInShaders", () => {
  const three = fs.readFileSync("node_modules/three/build/three.module.js", "utf8")
  const trimmed = dropBuiltInShaders(three)

  test("removes most built-in GLSL and keeps what every ShaderMaterial needs", () => {
    assert.ok(three.length - trimmed.length > 100_000)
    assert.match(trimmed, /var colorspace_pars_fragment = "vec4 /)
    assert.match(trimmed, /var tonemapping_pars_fragment = "[^"]{100}/)
  })
  test("the hero shaders include no three.js chunk", () => {
    const source = fs.readFileSync("quartz/components/scripts/hero/shaders.ts", "utf8")
    assert.doesNotMatch(source, /#include\s*</)
  })
})
