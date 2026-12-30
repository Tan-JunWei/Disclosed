const MARK =
  "M0 9A6 6 0 0 1 6 3L20 3L20 105L0 117.4ZM102 3L130 3L130 16.5L117.9 16.5L103.9 30.5L102 30.5Z"
const LETTERS =
  "M20 3L46 3A45 45 0 0 1 91 48L91 52A45 45 0 0 1 46 97L20 97L20 76L76.13 76L55.94 50L76.13 24L20 24ZM130 31.5L130 97L102 97L102 45.5L110.1 45.5L124.1 31.5ZM174 3L205 3L205 24L182.36 24A12.5 12.5 0 1 0 182.36 38L205 38L205 64A33 33 0 0 1 172 97L141 97L141 76L163.64 76A12.5 12.5 0 1 0 163.64 62L141 62L141 36A33 33 0 0 1 174 3ZM261 3L284 3L284 29L265.76 29L250 44.76L250 55.24L265.76 71L284 71L284 97L261 97A45 45 0 0 1 216 52L216 48A45 45 0 0 1 261 3ZM295 3L323 3L323 41A49 49 0 0 0 410 71.94L410 97L295 97ZM372 3A38 38 0 1 1 372 79A38 38 0 1 1 372 3ZM364 43.69L364 66.34L380 58.96L380 43.69A15 15 0 1 0 364 43.69ZM454 3L485 3L485 24L462.36 24A12.5 12.5 0 1 0 462.36 38L485 38L485 64A33 33 0 0 1 452 97L421 97L421 76L443.64 76A12.5 12.5 0 1 0 443.64 62L421 62L421 36A33 33 0 0 1 454 3ZM496 3L556 3L556 24L537.36 24A12.5 12.5 0 1 0 537.36 38L556 38L556 62L537.36 62A12.5 12.5 0 1 0 537.36 76L556 76L556 97L496 97ZM567 3L600 3A45 45 0 0 1 645 48L645 52A45 45 0 0 1 600 97L567 97ZM589.6 25.4L580.4 34.6L592.81 47L580.4 59.4L589.6 68.6L611.19 47ZM602.5 62.5L602.5 75.5L629.5 75.5L629.5 62.5Z"
const TRACES =
  "M205 29.2L177.2 29.2A5.5 5.5 0 1 0 177.2 32.8L205 32.8ZM141 70.8L168.8 70.8A5.5 5.5 0 1 0 168.8 67.2L141 67.2ZM485 29.2L457.2 29.2A5.5 5.5 0 1 0 457.2 32.8L485 32.8ZM421 70.8L448.8 70.8A5.5 5.5 0 1 0 448.8 67.2L421 67.2ZM556 29.2L532.2 29.2A5.5 5.5 0 1 0 532.2 32.8L556 32.8ZM556 67.2L532.2 67.2A5.5 5.5 0 1 0 532.2 70.8L556 70.8ZM102 36.2L106.25 36.2L120.25 22.2L130 22.2L130 25.8L121.75 25.8L107.75 39.8L102 39.8Z"
const CHEVRON = "M589.6 25.4L580.4 34.6L592.81 47L580.4 59.4L589.6 68.6L611.19 47Z"
const CURSOR = "M602.5 62.5L602.5 75.5L629.5 75.5L629.5 62.5Z"

// the round "O" with its keyhole, a copy of that part of LETTERS
const LOCK =
  "M372 3A38 38 0 1 1 372 79A38 38 0 1 1 372 3ZM364 43.69L364 66.34L380 58.96L380 43.69A15 15 0 1 0 364 43.69Z"

/**
 * The wordmark from static/logo.svg, inlined so its parts can move on their own: signals run along
 * the circuit traces into their nodes, the "O" turns to brass like a lock and catches the light, and the
 * terminal prompt cut out of
 * the last letter glows softly. The motion is all in hero.scss, and the colours follow the theme.
 */
export function HeroLogo({ title }: { title: string }) {
  return (
    <svg class="lab-logo" viewBox="0 0 648 121" role="img" aria-label={title}>
      <path class="lab-logo-mark" d={MARK} />
      <path class="lab-logo-letters" d={LETTERS} />
      <defs>
        <clipPath id="lab-logo-lock-clip">
          <path d={LOCK} />
        </clipPath>
        <linearGradient id="lab-logo-brass" x1="0" y1="0" x2="1" y2="1">
          <stop class="lab-logo-brass-light" offset="0" />
          <stop class="lab-logo-brass-mid" offset="0.5" />
          <stop class="lab-logo-brass-dark" offset="1" />
        </linearGradient>
        <linearGradient id="lab-logo-shine">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="0.5" stop-color="#fff" stop-opacity="0.55" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path class="lab-logo-lock" d={LOCK} fill="url(#lab-logo-brass)" />
      <g clip-path="url(#lab-logo-lock-clip)">
        <g transform="rotate(45 372 41)">
          <rect
            class="lab-logo-shine"
            x="308"
            y="-10"
            width="22"
            height="102"
            fill="url(#lab-logo-shine)"
          />
        </g>
      </g>
      <path class="lab-logo-trace" d={TRACES} />
      <g class="lab-logo-pulses">
        <path d="M205 31H172" pathLength="100" style={{ animationDelay: "-0.00s" }} />
        <path d="M141 69H174" pathLength="100" style={{ animationDelay: "-0.55s" }} />
        <path d="M485 31H452" pathLength="100" style={{ animationDelay: "-1.10s" }} />
        <path d="M421 69H454" pathLength="100" style={{ animationDelay: "-1.65s" }} />
        <path d="M556 31H527" pathLength="100" style={{ animationDelay: "-2.20s" }} />
        <path d="M556 69H527" pathLength="100" style={{ animationDelay: "-2.75s" }} />
      </g>
      <g class="lab-logo-nodes">
        <circle cx="172" cy="31" r="5.5" style={{ animationDelay: "-0.00s" }} />
        <circle cx="174" cy="69" r="5.5" style={{ animationDelay: "-0.55s" }} />
        <circle cx="452" cy="31" r="5.5" style={{ animationDelay: "-1.10s" }} />
        <circle cx="454" cy="69" r="5.5" style={{ animationDelay: "-1.65s" }} />
        <circle cx="527" cy="31" r="5.5" style={{ animationDelay: "-2.20s" }} />
        <circle cx="527" cy="69" r="5.5" style={{ animationDelay: "-2.75s" }} />
      </g>
      <path class="lab-logo-chevron" d={CHEVRON} />
      <path class="lab-logo-cursor" d={CURSOR} />
    </svg>
  )
}
