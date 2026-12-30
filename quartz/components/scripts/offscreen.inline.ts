// Endless decorative animations repaint every frame even when nobody can see them, which kept an
// idle page busy. They are paused while off screen (see `[data-offscreen]` in custom.scss).
const ANIMATED = ".footer-scene, .lab-route[data-accent='compass'], .lab-logo, [data-attack-path]"

document.addEventListener("nav", () => {
  if (!("IntersectionObserver" in window)) return
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries)
        target.toggleAttribute("data-offscreen", !isIntersecting)
    },
    { rootMargin: "80px" },
  )
  document.querySelectorAll(ANIMATED).forEach((element) => observer.observe(element))
  window.addCleanup(() => observer.disconnect())
})
