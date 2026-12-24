type Point = [number, number, number]

// Morton ordering keeps corresponding particles in nearby spatial regions.
function spread(value: number) {
  let n = value & 1023
  n = (n | (n << 16)) & 0x030000ff
  n = (n | (n << 8)) & 0x0300f00f
  n = (n | (n << 4)) & 0x030c30c3
  return (n | (n << 2)) & 0x09249249
}

export function morton(point: Point) {
  const quantize = (v: number) => Math.max(0, Math.min(1023, Math.round(((v + 1.5) / 3) * 1023)))
  return (
    (spread(quantize(point[0])) |
      (spread(quantize(point[1])) << 1) |
      (spread(quantize(point[2])) << 2)) >>>
    0
  )
}

// Refine the spatial ordering with local nearest-neighbour assignment. This runs once per
// transition, never per frame. Each target is used exactly once, retaining exact wire geometry.
export function matchCloud(source: Float32Array, target: Float32Array): Float32Array {
  if (source.length !== target.length) throw new Error("Particle clouds must have equal sizes")
  const count = source.length / 3
  const order = Array.from({ length: count }, (_, i) => i)
  const keys = Uint32Array.from(order, (i) =>
    morton([source[i * 3], source[i * 3 + 1], source[i * 3 + 2]]),
  )
  order.sort((a, b) => keys[a] - keys[b])
  const result = new Float32Array(target.length)
  const block = 32
  for (let start = 0; start < count; start += block) {
    const available = Array.from({ length: Math.min(block, count - start) }, (_, i) => start + i)
    for (let j = start; j < Math.min(start + block, count); j++) {
      const sourceIndex = order[j]
      let best = 0,
        distance = Infinity
      for (let k = 0; k < available.length; k++) {
        const at = available[k] * 3,
          from = sourceIndex * 3
        const candidate =
          (source[from] - target[at]) ** 2 +
          (source[from + 1] - target[at + 1]) ** 2 +
          (source[from + 2] - target[at + 2]) ** 2
        if (candidate < distance) {
          distance = candidate
          best = k
        }
      }
      const targetIndex = available.splice(best, 1)[0]
      result.set(target.subarray(targetIndex * 3, targetIndex * 3 + 3), sourceIndex * 3)
    }
  }
  return result
}
