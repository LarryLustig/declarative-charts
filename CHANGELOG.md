# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **CONTRIBUTING → Releasing records what the 0.4.0 release ran into.** Run the whole gate before
  `npm version`; publish from a real terminal when the npm second factor is a passkey; check CDNs
  with pinned URLs; write release notes from the whole CHANGELOG section; and how a consumer who
  vendors the library should upgrade

## [0.4.0] - 2026-12-03

### Added

- **A second value axis: `axis="right"` on a series.** A `<dc-chart>` could already hold bars and
  lines on one category axis, but they shared a single value range, so a rate between 0 and 1 drawn
  beside counts in the hundreds was a flat line on the baseline. A `<dc-line>`, `<dc-area>`,
  `<dc-scatter>` or `<dc-reference>` that names the opposite side — `right` on a vertical chart,
  `top` on a horizontal one — is now measured against a second axis drawn there, with its own range.
  It is configured the way the first is, with `<dc-axis position="right">`

  This is what a **pareto chart** needs, and it is built from existing parts rather than a
  `<dc-pareto>` element: sorted bars and a line of running shares, which the template computes where
  it emits the bars. See API.md → A Second Value Axis, and the new `examples/dual-axis.html`. The README's
  feature line mentions it

  Four decisions worth recording:

  - *The attribute takes a side, not `"secondary"`.* `<dc-axis position="right">` already existed,
    so the series points at the axis by the word that configures it.
  - *The second axis does not pick its own ticks.* The grid lines are the first axis's, so the
    second chooses a range that puts round numbers on the lines already there — 0.87 on a five-step
    grid becomes 0 to 1. Stating `tick-count`, `tick-interval` or `tick-values` opts out.
  - *Bars and bubbles stay on the first axis.* Two sets of bars on two scales invite a comparison of
    heights that are not comparable. `axis` on one is reported rather than ignored.
  - *Each axis sees only its own series* — for its range, for area stacking, and for the
    screen-reader description, which now says there are two axes and who is on the second. Bar
    insights no longer measure bars against a reference that sits on the other axis

  New diagnostic `DC119` for an `axis` that names something other than one of the chart's two value
  axes, or sits on an element that cannot move

- **`value-format` on `<dc-line>` and `<dc-area>` reaches their points.** It was declared on both
  and read by neither: only a point's own `value-format` counted. The order is now point, then
  series, then — for a series on the second value axis — that axis's format, then the chart's

- **A "Live Data" section on the interactive examples page**, covering the two shapes a
  self-updating chart takes: a line chart that appends a `<dc-point>` every five seconds, and a bar
  chart whose fixed bars have their `value` re-set on the same timer. Neither script calls back
  into the library — the point is that appending a child and re-setting an attribute are both
  picked up by the MutationObserver a chart already runs over its own children, so there is no
  `redraw()`, `setData()` or `requestUpdate()` in either

  The streaming series accumulates rather than scrolling: the points pack tighter as it runs, which
  is the behaviour the example is for. The axis thins its own tick labels once they collide, and
  `show-value="false"` keeps a number off every point, which at that density is unreadable

  The bar chart is smoothed with a CSS transition on `::part(bar)`. That works because Lit reuses
  the same `<rect>` across a re-render, so the geometry properties have something to animate from.
  The streaming line deliberately is not smoothed: appending a point changes the path's command
  count and `d` will not interpolate across that, and a point's positioned `<circle>` sits inside
  the `<g part="point">` where `::part` cannot reach it. Value labels are off on the bar chart for
  the same class of reason — `<text>` has no CSS `y`, so a number would snap while its bar was
  still moving

- **The interactive examples page is grouped and paired.** Its examples were one-per-section, and a
  grid with a single cell fills the row, so most of the page was full-width charts. They are now
  four groups — Pop-Ups, Links, Dynamic Updates, Live Data — each with at least two cells, so
  everything sits two-to-a-line on a desktop. Charts sharing a grid were resized to a common
  500x350, per the examples convention

- **A social preview card generator, `npm run build:card`.** Renders `docs/img/social-card.png`
  (1200x630, for `og:image`) and `docs/img/social-card-github.png` (1280x640, for the repository's
  social preview), which is the thumbnail every shared link shows. PNG rather than SVG because most
  link crawlers will not rasterise SVG, so it screenshots a composed card instead of going through
  `prepareSvgForExport()` the way the README images do

  The code panel and the chart beside it are rendered from one markup string, so the card cannot
  show a snippet that disagrees with its own picture, and it carries the same NaN guard the README
  images do — a bad card would be cached by every social platform at once

### Changed

- **The two README images were regenerated.** Whitespace only: the chart template gained a line
  for the second value axis, which an exported SVG carries as three blank lines even when no second
  axis is drawn. The publish gate's stale-image check caught it

- **The README opens with What, Why and When.** What the library is, the four reasons a chart
  belongs in the document as markup, and when a traditional charting library is the better choice

- **An open review is recorded in `docs/review-2026-12.md`**, and ROADMAP → Known gaps points at
  it. `docs/review.md` is closed history; this one is a to-do list of what a December 2026 read of
  the code found and nothing has yet fixed, plus three defects met while building the second value
  axis. The combo-charts example page now links to the dual-axis one

- **Value-to-pixel mapping on the value axis is written once.** Lines, areas, bubbles, scatter
  markers, references and the scatter focus ring each carried their own copy of the same
  arithmetic; they now share `AxisChart.valueCoordinate()`, and `getNiceRange()` takes the data
  extent it should cover as an argument instead of always reading the whole chart's. No output
  changes — the unit suite and the screenshot baselines are identical before and after. It is the
  groundwork for a second value axis, where a series must be handed its own range

- **BREAKING: the built-in palette `default` is now called `tableau`.** It is the Tableau 10 set,
  and the old name promised something the library does not do: the actual default — what a chart
  draws with when no `palette` is named — has always been the generated fallback in
  `ColorResolver`, never this palette. Nothing in the library ever read the registry entry called
  `default`, so the name described a role it did not hold. `palette="default"` now reports `DC201`
  (palette not found) rather than resolving, which is the existing behaviour for any unknown name

### Changed

- **Auto-generated colours are generated in OKLCH instead of HSL, which is a correctness fix and
  not a restyling.** HSL lightness is not perceptual: held at a fixed 55%, blue lands near 0.45
  perceptual lightness and yellow-green near 0.85, so contrast against a white chart swung by more
  than 4x across the hue circle and some generated colours were effectively invisible.
  `hsl(120.98, 70%, 55%)` — the *second* colour the generator ever produced — sits at **1.8:1**
  against white, and it was the middle bar of the README's own hero image

  The golden-angle rotation is unchanged, so everything that depended on it holds: the sequence is
  deterministic, adding a series does not recolour the ones already there, and nothing repeats.
  Rotating in OKLCH at a fixed lightness and chroma means contrast is uniform by construction, so
  every generated colour clears the WCAG 3:1 non-text minimum whatever hue it lands on — asserted
  across 1–8 series in `test/unit/generated-colors.test.ts` rather than left to the luck of the hue

  Colour alone stops separating series somewhere around eight however they are chosen, since
  red-green pairs collapse under the common colour vision deficiencies whatever the spacing. The
  count is not capped, because the resolver cannot know whether the author is also using patterns
  or direct labels, but that is this fallback's honest limit and API.md now says so

  **Every chart that names no palette and sets no `fill` changes colour.** Six visual baselines and
  the README's hero image were regenerated; two component tests that asserted the colour *format*
  rather than a colour *property* now assert the property

### Fixed

- **The screenshot suite no longer depends on the machine's time zone.** The two time-axis
  baselines passed and failed by turns within one afternoon and blocked this release, with nothing
  changed: a time axis places its ticks on UTC boundaries, so the date labels move about a pixel per
  hour of the host's UTC offset, and this machine's zone was being set automatically.
  `playwright.config.ts` now pins `timezoneId` to the zone the baselines were made in. The tick
  placement itself is recorded as an open defect in `docs/review-2026-12.md` §5.4

- **"Randomize Colors" on the interactive examples page did nothing.** It set the `color`
  attribute, which was the pre-1.0 spelling and was removed in 0.3.0, so the button wrote an
  attribute nothing reads and the chart correctly ignored it. `addBar()` had the same bug, which is
  why added bars never took the colour they were given. Both now set `fill`

- **A snippet on that page disagreed with the chart beside it** — a different `<dc-title>` and a
  missing line of popup text. `example-code.spec.ts` compares tags, attributes and child counts but
  not text, so this class of drift is invisible to it

- **A high-contrast test was not discriminating anything.** `os-high-contrast.test.ts` decided
  "is this chart on the ordinary palette?" by asking whether every bar fill started with `hsl(`.
  Under high contrast the fills are `url(#...)` pattern references and not colours at all, so the
  check returned the right answers for the wrong reason: it would have passed just as happily
  against an implementation that returned the ordinary colours in any other notation. It now asks
  whether the fill is a pattern reference, which is the actual signal, and no longer depends on how
  a colour happens to be spelled

## [0.3.0] - 2026-08-20

**Correctness release.** Eight defects that a chart could not report on itself, most of them found
by auditing for one shape of duplication and following it: a designated hook that some callers
bypassed with a parallel implementation. Every one failed silently — the markup looked right, the
picture looked right, and the wrong thing happened anyway.

### Added

- **A legend entry can be a link.** Reported by a consumer; the legend rendered no interactive
  element of any kind before this. Two spellings, because a legend has two sources

  **`legend-href`** goes on the element the entry describes — `<dc-bar>`, `<dc-bar-segment>`,
  `<dc-line>`, `<dc-area>`, `<dc-bubble>`, `<dc-scatter>`, `<dc-pie-slice>`, `<dc-funnel-stage>`,
  `<dc-stage>`, `<dc-radar-series>` — with `legend-target` beside it. This is the one that covers
  the legend the chart derives from your data, which `<dc-legend-item href>` cannot: declaring any
  custom item replaces the derived legend wholesale, so linking one series that way means
  hand-writing them all

  **`href` on `<dc-legend-item>`** covers the legend you write yourself — a threshold key, which has
  no single element to hang off

  **Deliberately not inherited from `href`.** A chart whose bars link somewhere did not thereby ask
  its legend to navigate too, and the two often want different destinations — the bar to a record,
  the legend to a definition. A legend that silently starts navigating is worse than one that never
  does

  Rendered as a real SVG `<a>`, so middle-click, open-in-new-tab and copy-address all work and the
  entry is keyboard reachable — none of which a click handler would have given. The whole entry is
  wrapped, swatch and value included, because a link covering only the words is a smaller target
  than it looks. New `::part(legend-link)` for styling

- **`DC118`** — when several elements claim one legend entry and disagree about where it links. A
  stacked chart has one entry per segment *label*, but that label appears once per bar, so more than
  one element can claim it. First non-empty wins; a real disagreement is named rather than settled
  silently, because the reader cannot tell which of two destinations they were given

  Reported once per render. `getLegendItems()` runs more than once in a cycle — the padding pass
  sizes the legend before the render draws it — and an uncached warning fired three times for one
  mistake

- **`shape="none"` and `point-shape="none"` draw no marker.** Reported by a consumer, and there was
  no way to do it at all before: markers are drawn unconditionally at a hardcoded radius and
  `<dc-point>` has no `size`, so a line chart always carried a marker per datum. At any density
  that stops describing the data and starts hiding it

  Works at all three levels of the existing cascade — chart `point-shape`, line `point-shape`,
  point `shape` — and on `<dc-scatter>`, which shares the vocabulary. Value labels are unaffected,
  since those do not come from the shape renderer. A point with no marker has nothing to hover or
  click, so per-point popups, `href` and `dc-click` go with it; the line itself stays interactive

  `shape=""` now means the same thing. It used to fall through and emit an empty `<text>` per
  point — invisible, but a node with handlers attached — and was the only way to suppress a marker
  before this existed

- **The recipe for an invisible marker that is still live.** `shape="none"` removes the hit target
  with the marker, so the documented alternative is a circle with a transparent fill — in API.md,
  and demonstrated on `linecharts.html` with a hoverable chart whose markers cannot be seen

  It has to be **`fill="transparent"`, not `fill="none"`**, and the two are indistinguishable on
  screen. SVG's default `pointer-events: visiblePainted` counts painted area only, so `none` paints
  nothing, the hover falls through to the line, and you silently get the line's popup where you
  wanted the point's. Measured rather than reasoned: hovering the same marker yields
  `Bravo / Value: 30.00` with a transparent fill and `TheLine / Points: 3` with `none`

  Guarded in `examples.spec.ts`, which needs a real browser — happy-dom does no hit-testing, and
  dispatching the event straight at the element is the very step that would pass whether or not a
  browser would ever deliver it there. The check asserts both directions and that the page still
  authors the spelling that works

- **`<dc-point>` now documents the marker vocabulary in full**, in a *Marker shapes* table naming
  all eight values, what a single character does, what happens to anything else, and that `none`
  leaves no target for per-point popups, `href` or `dc-click`. The `point-shape` bullets on
  `<dc-chart>` and `<dc-line>` and the `shape` bullet on `<dc-scatter>` now point at it instead of
  each carrying a different, partial list — one of them omitted `star`

- **Two documented patterns for pages where JavaScript does not run.** A `<dc-chart>` whose module
  never loads is an unknown tag with no text of its own, so the page shows nothing — the one thing
  a pure-CSS library like Charts.css does better, and previously unanswered anywhere in the docs.
  Neither pattern needs an attribute or an API; both are plain HTML

  `<noscript>` covers scripting being disabled and never flashes, because the browser resolves it
  at parse time. A fallback table placed *inside* the chart and hidden with
  `dc-chart:defined .dc-fallback { display: none }` also covers a bundle that was blocked, 404'd or
  rejected by CSP, at the cost of one paint before the swap. The two cannot be combined: covering a
  request that failed means rendering optimistically and retracting, which is a paint by
  construction

  The stylesheet rule turns out to be required rather than decorative, which is the opposite of
  what the first design assumed. `BaseChart.render()` ends with an unconditional catch-all `<slot>`,
  so **every** light-DOM child is projected and painted; the data elements are invisible only
  because they render nothing themselves. A `<table>` is assigned to that slot and drawn below the
  chart until the author hides it

- **The release process, written down in CONTRIBUTING.md.** It existed only as habit, which is how
  a tag and a tarball drift apart. Records the sequence, why `npm version` rather than a
  hand-edited `package.json` (it makes the commit and tag together, and npm's `gitHead` lets the
  two be checked — for 0.2.0 both are `1479a6e`), and why publishing cannot move to CI: the
  screenshot baselines are `-chromium-win32`, so the `prepublishOnly` gate only runs on a
  maintainer's machine, and releases therefore carry no provenance attestation

  Also records the two things easiest to forget — that the npm README and `description` are
  snapshots taken at publish time rather than mirrors of the repository, and that a version number
  is burned permanently once used

- **A browser check for the fallback, in `examples.spec.ts`** — the only thing in the repo that
  exercises the library with scripting off. It needs a real browser twice over: happy-dom evaluates
  `:defined` as false even for a registered element, so no component test can check the hiding rule,
  and nothing else can check what a reader gets when the module never runs. Asserts both halves,
  because each failure is bad in a different way — a fallback that stays visible prints a table
  under every chart, and one that hides without JavaScript leaves a blank page that looks
  deliberate. Mutation-tested by inverting the `display` rule

- **`DC116`** — bars that do not fit the plot are no longer silent. Bar width has a floor of one
  unit, so past roughly 800 bars in a 900-unit plot the surplus is drawn beyond the right edge
  where it cannot be seen. `DC107` already reported the gutter compression, but it fires from a
  hundred bars upward where nothing is wrong, so it could not carry this meaning too

  The count is exact — walked, not estimated from a ratio, because the message states a number
  and a ratio was off by three or four

- **A scrolling recipe on the large-datasets page.** Giving a chart the width its data needs and
  wrapping it in `overflow-x: auto` needs nothing from the library: the `<svg>` is already
  `width: 100%` of its host, so a host wider than the page overflows and the wrapper scrolls it.
  Verified at 1,000 bars in a 4,000-unit chart with none off-plot

  Documented with its limitation: the value axis scrolls away with everything else, and SVG has
  no sticky-header equivalent, so freezing it means a second element pinned over the scroller

- **`examples/large-datasets.html`** — renders 100 / 1,000 / 5,000 / 10,000 points on demand and
  times it on *your* device, which is the only number that answers "is this fast enough for me".
  Instrumented with `dc-render`, so it doubles as a worked example of that event

  Measured on one laptop, painted: bars 67 ms / 233 ms / 882 ms / 1,562 ms; lines 132 ms / 166 ms
  / 581 ms / 1,166 ms. Element cost per datapoint is 1 for a bar, 2 for a line, 3 for a scatter —
  so ten thousand scatter points is thirty thousand SVG elements

- **The README shows charts, not just markup.** A chart library whose front page never shows its
  output asks the reader to take the picture on faith, and the picture is the product. Two
  rendered SVGs now sit beside the markup that produces them

  GitHub strips inline `<svg>` from Markdown, so the only route is an `<img>` at a committed
  file. They are referenced by absolute URL and served from Pages, because npmjs.com does not
  resolve relative image paths and that page is where people decide whether to install

  `npm run build:images` generates them through the library's **own** `prepareSvgForExport()` —
  the call `downloadSvg()` makes — rather than a parallel serializer, so a break in that
  documented feature breaks the images too

- **`test/visual/readme-images.spec.ts`** re-renders and compares, so the images cannot go stale
  the way the CLAUDE.md coverage table did. It also checks they are self-contained: an
  `<img>`-loaded SVG gets no external CSS, no script and no network, so a missing `font-family`
  would silently render every label in the viewer's default serif. Local-only alongside the
  screenshots, for the same reason — text positions come from `measureText`, which is
  font-dependent — and bound into `prepublishOnly`

### Changed

- **Every chart now renders its legend from `getLegendItems()`.** `<dc-chart>` and `<dc-radar-chart>`
  did; pie, funnel and stage built a second list inline in `render()` and used `getLegendItems()`
  only to size the padding. Two constructions of the same list, from different data, with nothing
  holding them together

  The duplication was latent rather than active - all 30 screenshot baselines pass unchanged, so
  the two paths did agree today. What it cost was the next change: anything added to
  `getLegendItems()` reached the padding pass and never the picture

  `getLegendItems()` still must not call the layout, which is what created the split - the legend is
  sized inside `getChartPadding()`, so calling `calculateSliceLayout()` from it recurses. Rendering
  *from* it is fine, and is what the other two charts already did

- **Visual baselines now allow 100 differing pixels, absolute, instead of 1% of the image.** A
  ratio sounds small and is not: 1% of a 1240x923 baseline is 11,445 pixels — a whole axis label
  or a moved legend. It hid real changes three times, including one where every y-axis tick
  drifted from 12/24/36/48 to 10/20/30/40/50 at 0.986% of pixels, just under the threshold

  Chosen by measurement rather than instinct. Against a deliberate 2-unit nudge to every category
  label, which changed nine charts by 339 to 10,505 pixels: the old `0.01` caught none of them,
  `0.001` caught two, and 100 absolute pixels caught all nine. A ratio is the wrong shape —
  it gives the largest images the largest blind spot, and those are the charts with the most to
  get wrong. Four consecutive runs pass on unchanged code

- **The README's performance claim is corrected and no longer the main point.** It quoted
  `npm run bench` figures (620 ms for 1,000 bars) beside a page that measures 233 ms for what
  looks like the same thing; the harness loads markup as a fresh HTML document and counts the
  parse, while the page updates an open one. Both are now labelled

  More importantly, **for bar charts the binding limit is geometric, not speed**. Bar width floors
  at one unit, so a 900-unit chart runs out of room at about 800 bars and draws the surplus off
  its own right edge: at 2,000 bars 1,190 are off the plot, at 5,000 bars 4,190 are. That ceiling
  arrives long before any timing becomes uncomfortable, and the README now leads with it

- **README: a Jinja2 example, and updates shown without a framework.** Jinja2 leads the template
  examples; the Django one now uses a Django filter rather than repeating a byte-identical loop

  The dynamic-update section led with an htmx swap, which made a general mechanism look like an
  integration. It now shows plain `fetch` + `innerHTML`, plus three one-line partial updates —
  append a bar, revise a value, and hide a series (which drops it from the legend too). All four
  were verified in a browser before being written down, including that the redraw is
  asynchronous: the first draft claimed the chart "has already redrawn" after the assignment, and
  it has not — the `MutationObserver` fires a tick later

- `engines.node` is `>=20.19.0`; Vite 8 requires `^20.19.0 || >=22.12.0` and is now the binding
  constraint. CI and the Pages workflow pin 20.19 to match

### Fixed

- **The OS `prefers-contrast: high` setting never reached colour resolution.** `isHighContrastActive()`
  documents three states — the attribute set true, set false, or absent, in which case the OS
  decides — but the `ColorResolver` host adapter read `chart.highContrast ?? false`, collapsing the
  absent case, and the resolver returns early on `=== false`. The `matchMedia` branch beneath it was
  dead code

  So a reader who had asked their operating system for high contrast got the ordinary palette, with
  nothing to say why, and only the explicit attribute ever worked. The adapter now passes the absent
  case through, and the host interface types it tri-state so a future coercion is a type error rather
  than a silent regression. The attribute still outranks the OS in both directions

- **A chart themed with `--dc-font-family` was drawn in one font and measured in another.** The SVG
  sets `font-family: var(--dc-font-family, inherit)`, but `TextMeasurer` resolved its default from
  `getComputedStyle(host).fontFamily` — which a custom property does not change. Every label was
  fitted to the width of a font that was never on screen, so axis label intervals, legend boxes,
  title padding and collision handling all worked from the wrong number

  This was the *themed* path rather than an edge case: inheriting through the shadow boundary is the
  whole point of the token, and it is how `examples/colors.html` themes its charts. Measured:
  `--dc-font-family` gave 86.4 where a direct `font-family` gave 345.6 for the same string

  Measurement now mirrors the stylesheet's own precedence — the token when set, the inherited font
  otherwise. An unthemed chart measures exactly as before, and no baseline moved

- **A hidden element left its passthrough attributes on whatever replaced it.**
  `applyPassthroughAttributes()` only ever *set* attributes, and Lit reuses its DOM nodes
  positionally — so hiding the first bar slid the second into its place still carrying the first
  one's `hx-get`, pointing a live request at the wrong record. Nothing warned, and the chart looked
  right. The same held for an attribute the author simply removed: it stayed on the shape

  The chart now records what it stamped on each node and takes back anything the new datum does not
  earn. Only keys it wrote are candidates, so an attribute the library draws with is never touched.
  Kept in a `WeakMap` keyed by the node, which is what makes the correspondence survive Lit's reuse

  Charts that never use passthrough — the common case, and the one that renders a thousand bars —
  keep the old fast path of not looking up a node at all, so the fix costs them nothing

- **In a combo chart, every element type applied its passthrough attributes to the bar.**
  `data-shape-index` counts from 0 *within a type*, but `applyPassthroughAttributes()` ran five
  times — bars, lines, areas, bubbles, scatter — each iterating its own array from 0 and taking the
  first `[data-shape-index="…"]` in the document. So `hx-get` on a `<dc-line>` beside a `<dc-bar>`
  was applied to the bar, and each of the five calls overwrote the last. Charts drawing a single type
  were always fine, which is why it survived

  Every shape now carries `data-shape-kind` beside its index, and each type is addressed inside its
  own namespace. Single-type charts pass no kind and are untouched

- **Keyboard focus resolved to nothing past the first type.** `getFocusableElements()` numbers bars,
  then line points, then bubbles, then scatter in one running sequence, which `getShapeBounds()`
  resolved against those per-type stamps — so `[data-shape-index="1"]` and up did not exist. A
  focused line point or bubble got no focus ring, and the previously shown popup stayed on screen
  while the screen reader announced the new element

  `locateFocus()` now translates a focus index into (kind, offset), generalising the compensation
  `locateScatterFocus()` already made for scatter alone. Line markers also carried no stamp at all,
  so they gained one — numbered across every line and skipping gaps, to match the focus order

- **`LineData.paint` was declared and never populated**, so a `<dc-fill>`'s `stroke-dasharray` or
  `stroke-width` reached every element type except lines. Optional field, silent spread of
  `undefined`, nothing logged. The one-line fix was held back until the addressing above was
  corrected: routing paint through the shared index would have applied a line's palette attributes
  to a bar in any combo chart

  Characterized before the change and inverted after, in two commits. No baseline moved — the fix
  only adds attributes

- **A legend was always measured in `sans-serif`, however the page was drawn.** `<dc-legend>` and
  `<dc-title>` each carried a byte-identical private copy of `measureText()` that fell back to
  `sans-serif` — and every legend call site passed only two arguments, so the family was never
  forwarded at all. `TextMeasurer`'s own header records the hazard the copies fell into: the default
  font comes from `getComputedStyle()` **on the chart host**, so measuring anything else still
  returns a font, just the wrong one. The copies also created a fresh `<canvas>` per call, inside
  loops, in a `getDimensions()` that `getChartPadding()` runs every render, with none of
  `cachePerRender`'s memoisation

  The chart now injects its own measurer into both, the way it already injects `fontScale` and
  `resolvePattern` — at all four sites, because the legend is sized once to reserve padding and again
  to draw, and wiring only the second would measure the reserved space in a different font from the
  box that lands in it. Constructing a `TextMeasurer` inside the legend was the wrong fix and is
  explicitly not what happened: they are light-DOM children, so `this` would become the legend and
  `getComputedStyle` would read the wrong element. The local fallback stays, so a `<dc-legend>` with
  no chart around it still measures rather than throwing

  **Thirteen screenshot baselines were updated, and the change is visible.** Legend boxes are now
  sized for the font they are drawn in — narrower here, since `sans-serif` is wider than the page
  font — so the plot gains the space and everything shifts a few pixels. Large pixel counts (up to
  13,290) from a small uniform geometric shift. Reviewed against the before/after images rather than
  accepted on the count

  **Not fixed, and worth knowing:** `--dc-font-family` still reaches no measurement. `TextMeasurer`
  resolves the default from `getComputedStyle(host).fontFamily`, which a custom property does not
  change, so a chart themed that way is measured in the page's font and drawn in the variable's.
  Measured: `--dc-font-family` gives 86.4 where `font-family` gives 345.6. That is a pre-existing gap
  in the measurer affecting every label, not only the legend

- **`<dc-stage-chart>` ran three index bases over the same stages.** `data-shape-index` and the mouse
  handlers count over *all* stages, because they index `cachedLayout.stages`; the legend, the
  focusables and the keyboard popup counted over the *visible* ones. Under `zero-hidden` with a zero
  stage in the middle those bases diverge, and the results were plainly wrong: the legend labelled
  "Completed" and painted it in the colour of "Blocked", the stage that is not drawn, while arrowing
  to a stage announced one label and popped up another's content

  All three now read one `getVisibleStages()` accessor, which pairs each visible stage with the index
  the DOM and the mouse handlers use. The stamps are translated rather than renumbered, so the mouse
  path and the rendered output are untouched — no baseline moved

  The fixture is the test: with the zero stage *last*, all three bases coincide and every assertion
  passes against the unfixed code. It has to be in the middle, and the suite keeps a last-position
  control alongside so that stays true

- **A pie or radar legend named the wrong colour under `high-contrast`.** Two colour resolvers exist:
  `resolveFillsWithPatterns()` branches on high contrast, and `resolveFillColorsWithPalette()` is that
  branch's else-clause alone. `<dc-chart>`, `<dc-funnel-chart>` and `<dc-stage-chart>` used the
  branching one on both their render and legend paths; pie and radar rendered with it and built their
  legend with the other. So the marks repainted to the high-contrast ramp and the swatches kept the
  palette ramp

  Both now use the resolver the other three already did. No screenshot baseline moved, and the
  concern that this would start registering patterns during the padding pass did not materialise

  Guarded as parity between a mark and its own swatch rather than against a literal ramp, so the test
  survives any change to the high-contrast palette. Pie needs a different formulation from radar: a
  slice takes a *pattern* under high contrast, so its mark is a `url(#…)` while the swatch is
  correctly solid — there the contract is that turning high contrast on must repaint the swatches,
  because it repaints the marks

- **A keyboard user saw a different, unformatted chart.** Every chart has a `generate*PopupContent()`
  builder and every mouse-enter handler used it; every `showPopupForFocusedElement()` hand-rolled the
  string inline instead. The inline copies interpolated the raw value — no `formatValue`, no
  per-element `value-format`, no locale — and hand-rolled the percent as `.toFixed(1)` rather than
  through `formatPercent`. The same slice read `Value: $50.00` on hover and `Value: 50` on keyboard
  focus

  Both paths now share one builder on pie, funnel, stage and bars. Because the inline copies had
  drifted in both directions, the text moves both ways: the invented `Percent: ` and `Conversion: `
  prefixes disappear, and a grouped bar gains the group line the keyboard copy dropped. `<dc-stage>`
  also stopped hand-rolling its percent inside the builder itself, so `percent-format` now reaches it

  Guarded by parity rather than by literals — `test/component/keyboard-popup-parity.test.ts` asserts
  the two entry points emit the same string, which stays true whichever way a future builder changes.
  All six cases failed before the change. That `chart.ts` already routed *scatter* through its shared
  builder while bars a few lines away did not is what marked this as bypass rather than intent

- **`hidden` was ignored on `<dc-pie-slice>` and `<dc-funnel-stage>`.** The last two data walks
  without the filter — every other one has it, and `<dc-stage>` was fixed for the same reason
  earlier. The chart contradicted itself: `countHiddenDataElements()` counted the hidden elements,
  so `hasHiddenDataElements()` reported them, while the extractor handed them to the layout and drew
  them anyway. `DC002` was unreachable on both chart types as a result

  **This changes what an existing chart draws, wherever a slice or stage carries `hidden`.** A hidden
  element now leaves the total as well as the picture, so the remainder renormalise: two equal
  slices with one hidden go from a 50% half-pie to a 100% full circle, and a funnel's shares
  recompute over the visible stages. Default palette colours shift with the index, the legend loses
  the entry, and the keyboard order shrinks to match. Hide them all and the chart now says "All
  series are hidden" and logs `DC002` instead of drawing

  No screenshot baseline moved — no visual fixture uses `hidden` on a slice or a stage, and with none
  present the filter is a no-op. API.md's list of supporting elements was stale in both directions:
  it omitted `<dc-scatter>`, `<dc-radar-series>` and `<dc-radar-axis>`, which already honoured it

- **Enumerated attributes that never named their values.** An attribute taking a closed set is only
  usable if the set is written down, and three had drifted: `<dc-legend-item stroke-dasharray>`
  named two of the five named patterns, `<dc-radar-series>` and `<dc-reference>` named none, and
  three `pattern` bullets said "Pattern type" or `"diagonal-lines", "dots", etc.` without saying
  which eight

  Every `stroke-dasharray` bullet now carries the full set, and every `pattern` bullet links to the
  list of eight. Guarded by `api-docs.test.ts`, derived from `PATTERN_TYPES`, `NAMED_DASH_PATTERNS`
  and `MARKER_SHAPES` rather than a copy of them, so adding a pattern or a dash name fails the
  build until API.md catches up. The audit found no other enumerated attribute missing its values

- **A misspelled shape is no longer drawn as a word.** `shape="none"` rendered the literal text
  "none" at every point, which is how the gap above was reported. Any unrecognised value did:
  `shape="★"` is a documented feature, so the `default:` branch drew whatever it was given

  The values are now sorted into glyphs and mistakes. A single character is a glyph, and so is
  anything with no ASCII letters in it — that second test is what keeps `"❤️"` and `"👍🏽"` working,
  since both carry a modifier and are not one code point. What fails both is a run of letters,
  which is a misspelling: it draws nothing and reports the new **`DC117`**

  Reported once per render rather than once per point. The logger deduplicates its console echo but
  not the entries `<dc-log-console>` lists, and a typo on a thousand-point line is one mistake

- **Every chart now reads its data from its direct children.** Only bars did. Lines, areas,
  bubbles, scatter series, references, pie slices, funnel stages, stages, radar axes and radar
  series were gathered with a descendant `querySelectorAll`, so anything matching *anywhere* below
  the chart became data — however deeply it was wrapped, and whatever the wrapper meant

  The visible bug was in the axis. `getXRange()` and `hasNumericX()` searched the whole subtree for
  `<dc-point>`, so a point the chart never drew could still set the scale of the chart above it: a
  single `x="9999"` nested two levels down moved the axis from 1–2 to 0–2,000 while contributing no
  mark. Points are now gathered through the series that own them, which also guarantees the domain
  is computed from exactly the points that get rendered

  Found while documenting the no-JavaScript fallback, where the asymmetry meant a nested `<dc-bar>`
  was ignored and a nested `<dc-line>` was drawn twice. Verified as a no-op for valid markup: all
  2,924 unit, component and integration tests pass, and so do all 30 screenshot baselines, which at
  100 differing pixels absolute would have caught a shifted axis

  Guarded by `test/component/fallback-content.test.ts`, which pins that a series nested below the
  chart is neither drawn nor able to reach the axis. Mutation-tested: restoring the flat search
  puts the buried point back on the scale

- **The example pages did not fit a phone.** `.grid` used
  `repeat(auto-fit, minmax(500px, 1fr))` — a hard 500px minimum column — and the stylesheet had
  no media queries at all, so on a 390px screen the layout could not shrink and the browser
  zoomed the whole page out to fit. `minmax(min(500px, 100%), 1fr)` lets the track collapse to
  one column while leaving the desktop layout untouched

  The charts were never the problem: the SVG is `width: 100%; height: auto` and scales already

- **Wide tables forced the same zoom-out.** A table's intrinsic minimum is the sum of its
  columns', which `width: 100%` cannot go below, so `formatting.html` pushed the viewport to
  480px. The six `.example-table`s are wrapped in an `overflow-x: auto` scroller now, so the page
  stays at device width and the table scrolls on its own

  Verified across all 37 browsable pages in both orientations: every one now lays out at device
  width with no horizontal overflow

- **Lit's licence headers were being stripped from the shipped bundles.** Vite 8 minifies ES
  library output itself and removes legal comments doing it, so the upgrade silently dropped all
  ten BSD-3-Clause notices from both self-contained artifacts. Lit is *inlined* into those, so
  redistributing them without the notice is a licence breach rather than a size saving

  Vite's minification is now off for that config and `build/minify-standalone.mjs` is the only
  pass, since it already pins `legalComments`. It also covers the UMD now, which Vite had been
  minifying and no longer does

  The guard that should have caught this compared before against after and passed vacuously:
  nothing is "dropped" between zero and zero. It now asserts the property rather than the delta,
  and the package smoke test checks both artifacts by name

- **`npm ci` failed on Linux from a Windows-generated lockfile**, three CI runs in a row.
  `@oxc-resolver` — pulled in by the custom-elements manifest generator — ships nineteen
  platform-specific optional bindings, and its wasm fallback shares `@emnapi` packages with
  `@napi-rs/wasm-runtime` under different ranges. npm hoisted them differently per platform:
  nested at 1.11.2 on Windows, hoisted at 1.11.3 on Linux, so the lockfile described a tree the
  runner could not install

  `overrides` now pins one version of each, which resolves identically everywhere. None of it is
  used at runtime — the whole tree exists to generate `custom-elements.json`

### Security

- **Upgraded Vite 5 → 8 and esbuild 0.21 → 0.28**, clearing three advisories that `npm audit`
  reported against the dev toolchain. Two are Windows-specific and this project is maintained on
  Windows: an NTLMv2 hash disclosure via UNC path handling in `launch-editor`, and a
  `server.fs.deny` bypass via alternate paths. The third is path traversal in optimised-deps
  `.map` handling, plus the transitive esbuild dev-server request leakage. All are development
  only — no published artifact was affected — but "dev only" is not "nobody" when the dev is you.
  `npm audit` now reports zero

## [0.2.0] - 2026-08-11

**First published release.** `0.1.0` was never put on npm — it is the state the
project was in when the review in `docs/review.md` was written, and that review
opened with "nobody has ever run this code." Everything below is the work
between that finding and a package someone can actually install.

### Security

- **Inline `on*` handlers are no longer passed through.** Passthrough copies any attribute the
  library does not recognise onto the generated SVG shape — the mechanism `hx-*`, `data-*`,
  Alpine and Stimulus rely on. An inline handler needs none of it, and the library already emits
  `dc-click`, `dc-mouseenter` and `dc-mouseleave`, so declining it costs nothing a consumer
  cannot get another way while closing the case where attribute *names* come from data

  Reported as `DC115` rather than dropped silently: a handler that quietly stops firing is the
  failure mode these diagnostics exist to prevent

  The check asks the platform — `name.startsWith('on') && name in target` — rather than matching
  a pattern. The first attempt was `/^on./` and it caught `only`. An allowlist would be worse,
  since the set of handlers grows with the platform. Asking the element is exact in a useful
  direction: it matches precisely what *this engine* would turn into a handler, and one the
  engine does not know is one it would not fire

- **Escape auto-popup content.** Popup content is bound with `.innerHTML`, deliberately — a
  `<dc-popup>` holds markup the author wrote. The **auto**-generated content is different: the
  library builds it from element attributes, and those went in raw, so

  ```html
  <dc-bar label='<img src=x onerror="…">' auto-popup>
  ```

  executed on hover. Verified in Chromium. `label` is the single attribute most likely to hold a
  value from a database — a product name, a region, a customer — which is exactly what this
  library's premise produces

  Fixed across all five chart types with a ``popupHtml`…` `` tagged template that escapes every
  interpolation by construction, rather than an `escape()` call at each of the 20 sites that
  someone could forget. Everything interpolated is escaped, not just labels: numbers escape to
  themselves, and a rule with no exceptions needs no case analysis. `<dc-popup>` content is
  untouched, and a test pins that

- **Escape pattern attribute values.** `pattern-stroke` and `pattern-fill` were interpolated
  unescaped into the SVG **string** that `BaseChart.renderDefs()` hands to lit's `unsafeSVG`,
  which parses markup by design. A value of
  `red"/><image href="x" onerror="…"/><line stroke="` executed script — verified in Chromium,
  where both `<animate onbegin>` and `<image onerror>` fired

  It matters for this library in particular: the premise is that markup is generated from server
  data, so an attribute that looks like it takes a colour is one a developer would reasonably
  populate from a database row

  Escaped at the single call site rather than inside each of the eight pattern generators — one
  rule with one place to forget it instead of eight. `pattern-scale` is `type: Number` and could
  never carry a payload. `test/component/pattern-injection.test.ts` asserts on the **parsed DOM**,
  not on the string, because a string containing `&lt;script&gt;` proves nothing about what the
  parser then does with it

### Added

- **The example gallery is built and published.** All 37 pages load the library with
  `<script type="module" src="../src/index.ts">`, which only resolves under the dev server — from
  a clone or a file host they rendered nothing. `npm run build:site` compiles them to `site/`,
  and a GitHub Pages workflow deploys it on every push to `main`

  Entry points are discovered from the directory rather than listed, because a page added without
  a matching config line would be a page that silently never ships

### Fixed

- **`sideEffects` did not cover `.ts`, and the gallery built to nothing.** The field listed
  `["*.js", "*.cjs"]` — correct for the published package, which contains no TypeScript. Rollup
  also consults it when building from `src/`, concluded the source was side-effect-free, and
  dropped every `customElements.define`: a 711-byte polyfill and 37 pages of inert markup, built
  successfully with no warning

  This is the same failure the package smoke test was written for, arriving by a route that test
  cannot see, since it checks published artifacts rather than a build from source. The site build
  now asserts that some emitted chunk contains `customElements.define` and fails with that
  diagnosis; the smoke test asserts `sideEffects` still lists `*.ts`; and CI builds the gallery so
  it breaks on a pull request rather than at deploy

### Changed

- **README leads with what this library is.** The clearest statement of purpose in the project
  was buried in an internal audit: the axis that matters is not "web component vs JS library" but
  **where the data lives** — a serialised payload, or document structure. Charts.css proved there
  is demand for the second and stopped where real charting begins; this is that approach with a
  rendering engine behind it

  With the boundary stated too, because it constrains the pitch: **this is not "charts without
  JavaScript", it is charts without _writing_ JavaScript.** Charts.css genuinely renders with JS
  disabled; this does not, and should not claim to. Also that htmx is not a dependency — the
  mechanism is passthrough attributes, which serve `hx-*`, `data-*`, Alpine, Livewire and
  Stimulus identically — and where the library does *not* fit

- **`REVIEW.md` → `docs/review.md`**, with a preamble saying what it now is. Every finding in it
  is marked fixed or declined, and its headings are written in a present tense that stopped being
  true — "the package as it stands does not work" describes a version that was never published.
  Kept rather than deleted because two dozen tests cite it by section number to explain their own
  existence, and an audit whose findings were all addressed is worth more as a record than as a
  deletion

- **Bundle-size and performance figures in the README are measured, not remembered.** The table
  claimed 302 KB / 71 KB for an "ES Module" and 190 KB / 50 KB for UMD, did not distinguish the
  three artifacts, and attributed ~45 KB gzipped to Lit. Measured: 75 KB gzipped for either
  self-contained build, of which Lit is about 6 KB. The performance claim is now the `npm run
  bench` number — 1,000 bars in ~620 ms end to end, ~180 ms to re-render

- **One name: `declarative-charts`.** The project was calling itself three things — the npm
  package `declarative-charts`, the repository `decl-charts`, and the elements `dc-`. Standardised
  on `declarative-charts`, which the `dc-` prefix already encodes. The prefix is public API in
  every example and 2,861 tests, so it anchored the choice rather than the other way round

- **The CDN bundle is minified.** Vite leaves ES-format library output unminified apart from
  identifier renaming, so `@__PURE__` annotations survive for the consumer's bundler. That is
  right for `declarative-charts.js`, which always goes through a bundler — and wrong for
  `declarative-charts.standalone.js`, which a browser downloads whole. It was shipping 88 kB of
  this project's own JSDoc and ~106 kB of indentation

  | | raw | gzipped |
  |---|---|---|
  | before | 492 kB | 118 kB |
  | after | **298 kB** | **77 kB** |

  `build/minify-standalone.mjs` runs after the Vite builds. It touches only the standalone:
  `declarative-charts.js` keeps its annotations deliberately, and the UMD is already minified by
  Vite. Lit is inlined into the standalone, so the pass pins `legalComments: 'inline'` and aborts
  the build if any of the ten BSD-3-Clause headers would be dropped

- **Declaration maps are no longer emitted.** A `.d.ts.map` points an editor at `.ts` source that
  is not in the tarball, so 187 kB across 53 files led nowhere. `npm pack` goes from 114 files to
  61

- **`custom-elements.json` is generated, not committed.** It was the largest single thing in the
  package at 1,967 kB — bigger than all three bundles together — and it is regenerated on every
  build and before every publish, so tracking it added nothing but history. Now gitignored and
  shipped from the filesystem via `files`, exactly as `dist/` already is

- **The manifest is compacted.** 41% of it was pretty-printing that no machine reads: 2,015 kB to
  1,193 kB, same JSON, nothing dropped. That trade only works because the file is no longer
  committed — a one-line 1.2 MB blob in git would poison every future diff. The remaining bulk is
  the manifest doing its job: 44% is description text harvested from this project's JSDoc, which
  is what gives editors autocomplete on `<dc-bar value="…">`

  Cumulatively, `npm pack` goes from **648 kB packed / 3.7 MB unpacked** to **547 kB / 2.5 MB**

### Added

- Five package-smoke checks covering the above, each verified to fail when what it guards is
  removed: the manifest is compacted, the standalone is whitespace-minified (by density, not line count — the SVG template
  literals hold real newlines that survive minification, so both builds land near 1,700 lines),
  carries no source JSDoc, keeps its licence headers, and no declaration maps reach the tarball

### Added

- **Label collision handling.** This library positions by data, so labels *will* collide — and
  did. Two mechanisms, at two levels
  - **`label-collision`** on `<dc-chart>`: `"hide"` (new default), `"clamp"` or `"show"`. Every
    value label in `<dc-chart>` already passed through one place, which is what made this a
    single pass rather than six
  - Two steps, ordered because the first loses no information. **Clamping** shifts a label
    sideways to keep it inside the plot — the first and last points of a line sit on the plot
    edges, so their centred labels hung over the axis gutter and landed on the tick labels there;
    four of ten did on `line-basic`. The shift is only ever horizontal, which keeps the label on
    its datapoint's row. Then **hiding** drops what still overlaps, greedily, in document order
  - **`label-rotate`** on `<dc-axis>`: tilts category labels. `label-interval` hides labels to
    make room; a tilt keeps them. A tilted label needs roughly `height / sin(angle)` of
    horizontal space rather than its full width, so 45 degrees fits about three times as many —
    on the example page, 3 of 8 labels become 8 of 8
  - The automatic interval knows about the tilt, so rotating stops labels being skipped rather
    than merely tilting the survivors. Padding grows for both the depth below the axis and the
    sideways reach of the outermost label, which otherwise hung off the edge and rendered
    "North East Region" as "rth East Region"
  - New pure helpers `placeLabels()`, `labelRect()`, `rotatedLabelFootprint()` and
    `rotatedLabelHeight()` in `chart-utils.ts`, unit tested in isolation

### Changed

- **Value labels are hidden on collision by default.** `label-collision="show"` restores the old
  behaviour. Defaulting to hiding is a judgement about which failure is worse: two numbers
  printed on top of each other are unreadable *and* unmarked, so the reader cannot tell there
  were two, whereas a missing label leaves the shape it belonged to visible and correctly placed

- **Visual baselines regenerated at zero tolerance.** `maxDiffPixelRatio: 0.01` had been hiding
  real render changes — 13 of 30 charts differed from their committed baselines, and only some of
  that was this change. `bar-basic`'s grid *ticks* had drifted from 12/24/36/48 to 10/20/30/40/50
  at some earlier point and the 0.986% pixel difference sat just under the threshold. The
  baselines are now exact; the tolerance is unchanged, because it exists for cross-machine
  antialiasing

### Added

- **`<dc-reference>`** — target lines and threshold bands on `<dc-chart>`. One element covers
  both shapes an annotation takes, because they are the same idea at different widths: `value`
  draws a line, `min`/`max` draw a band, and either bound alone draws a half-open band —
  `min="80"` shades everything above 80, which is how a danger zone is usually stated
  - `value` alongside a band is not a conflict: it draws the band's centre line, which is
    exactly what "acceptable range, target 100" means
  - **Bands are drawn beneath the data, lines above it.** A band is a region of the plot, so
    whatever it overlaps has to stay readable; a line is a mark on the plot, and a target hidden
    behind a bar is no target at all
  - **A reference widens an automatic axis.** A target the axis crops off is worse than no
    target, because the chart looks complete and quietly omits the thing it was annotated with
  - Against an axis bounded outright, the two kinds part company: a band that runs past the edge
    is **clamped**, because part of the region really is on screen; a line outside the range is
    **dropped** and reported as `DC114`, because clamping it would place it somewhere it is not
    and the reader has no way to tell
  - An annotation is not data: not focusable, absent from the legend (its label is on the line
    already), and outside every total and percentage
  - Fills the stub the roadmap anticipated — `getReferenceLineValue()` in `chart.ts` returned
    `undefined` and the insight generator has been calling it since the accessibility work. A
    chart with a target now says "all exceed target" or "target met in Q1, Q3"
  - New diagnostics `DC113` (a reference sets neither `value` nor a bound) and `DC114`
  - Parts `reference-line`, `reference-band` and `reference-label`

- **`<dc-scatter>`** — unconnected points positioned by two numbers, inside the existing
  `<dc-chart>`. It is the one *shape of data* the library could not express: every other chart
  plots a value against a category, and none plotted a value against another value
  - `<dc-point>` gains `x`. A chart holding any point with an `x` scales its category axis to
    that domain and draws numeric ticks — no `type="value"` needed, because an attribute
    silently ignored for want of a second one is the failure mode this library keeps finding
  - `x` + `value`, not `x` + `y`: `value` is the universal magnitude name here and already
    carries formatting, missing-value handling and the show/hide conditions. A `y` alias would
    have split the API in half
  - Per-series `shape`, `size` and `fill-opacity`; `shape` reuses the `point-shape` vocabulary,
    so a scatter and a line's markers are drawn from one place
  - The domain rounds outward to whole ticks, as the value axis does, so the extreme readings
    sit inside the plot rather than straddling the axis lines. `min-value`, `max-value`,
    `tick-interval` and `range-padding` on `<dc-axis>` all apply
  - Screen readers get the **correlation** rather than a list of readings — direction and
    strength from Pearson's r, read at the conventional 0.7 / 0.4 / 0.2 — because a scatter is
    read for its shape. New pure helpers `correlation()` and `analyzeScatter()` in
    `accessibility/insights.ts`
  - Legend entries are dimensionless, and scatter values stay out of the percentage denominator:
    a cloud of readings has no share of a whole, and including it would quietly change the
    percentages on the bars beside it

- **`<dc-radar-chart>`** — several dimensions plotted on radiating scaled axes, with
  `<dc-radar-axis>` and `<dc-radar-series>`. It is the library's third structural seam: unlike
  pie, funnel and stage, which map value straight to a size, a radar has a real radial *domain*
  with a minimum, a maximum and rings
  - Per-axis `min-value` / `max-value`, so speed in km/h can sit beside power in hp without the
    polygon implying a relationship between the raw numbers
  - Axes are optional and inferred from point labels when omitted; declare them for a specific
    order, a per-axis domain, or an axis no series has data for yet
  - Reuses `<dc-point>` for the data and `<dc-grid>` for ring styling, and the existing
    `missing="gap|skip|zero"` policy, which here means break the polygon, join the neighbours,
    or pull the vertex to the centre
  - `fill-opacity` defaults to translucent and `show-value` to false: two opaque polygons hide
    each other, and a radar's message is the silhouette rather than the ten numbers on it
  - New diagnostics `DC111` (a point names an axis that does not exist) and `DC112` (fewer than
    three axes)

### Changed

- `no-dead-attributes.test.ts` **fails when an element has no render context**, instead of
  skipping it. The three radar elements were invisible to the guard until this existed — and so,
  it turned out, were `<dc-defaults>`'s twenty attributes, which had never been checked

- **ROADMAP rewritten**, 1,031 lines to 202. The old one listed twenty-odd features by phase and
  its status markers had gone stale — several items marked "Not Started" had shipped. The new one
  admits only two grounds for the 1.0 list: a capability the library cannot express at all, or a
  chart that proves an architectural seam while breaking changes are still free. Everything else
  is deferred with a reason, and the non-goals are recorded so they are not re-proposed

### Added

- **Time axes work.** `<dc-axis type="time">` now positions points by their date rather than by
  their turn, and labels the axis with its own round tick dates instead of one label per
  datapoint. `date-format="timestamp"` reads Unix seconds; `date-label-format` takes the `MMM d`
  token set. Lines, areas and bubbles are all positioned; bar charts decline a time scale and say
  why, since bars occupy fixed slots the ticks could not line up with
  - Everything needed already existed — `parseTimeScale`, `getTimeX` and `renderTimeAxisLabels`
    in `axis-chart.ts`, and the parsers in `date-utils.ts` — and **nothing called any of it**, so
    the feature had been documented, exampled and visually baselined while doing nothing at all

### Fixed

- **`formatDate` mangled every month name containing an "a".** It ran a chain of `.replace()`
  calls, so the final `/a/g` → AM|PM rewrote the "a" inside the month it had just produced:
  `"MMM d"` rendered `"JPMn 3"` for January. Jan, Mar and May were all affected. It is now a
  single tokenising pass. Every existing test used June, whose names contain no "a", which is why
  it had gone unnoticed


- **`<dc-palette high-contrast>` did nothing.** CLAUDE.md documents it as the way to override
  high-contrast colours, and nothing read the palette's own flag — a page that chose accessible
  colours by hand silently got the generated set. A `<dc-palette high-contrast>` child of a chart
  in high-contrast mode now supplies the colours

### Changed

- **README leads with what the library is actually for** — charts a server template can render,
  with no JSON endpoint, no build step and no chart code. A Django loop and a Rails loop are the
  hero examples, followed by an htmx swap. All eight chart examples in the file were rendered in
  Chromium to confirm they work
- npm keywords gain `hypermedia`, `no-build`, `server-rendered`, `htmx`, `html-first`, `django`
  and `rails`
- `NEEDS_CONTEXT` in `no-dead-attributes.test.ts` is empty: the guard now checks 159 of 170
  element/attribute pairs, up from 149

### Known gaps

- **The time-axis feature is unwired.** `type="time"`, `date-format` and `date-label-format` are
  documented in API.md, demonstrated in `examples/`, and have a passing visual baseline — but
  `parseTimeScale`, `getTimeX` and `renderTimeAxis` in `axis-chart.ts` have no caller, so a time
  axis renders raw label strings spaced by index rather than by date. Recorded in `KNOWN_DEAD`


- **All ten known dead attributes now work.** Each was declared, documented in API.md, and read by
  nothing
  - **`<dc-fill>`'s nine SVG paint attributes** — `fill-opacity`, `fill-rule`, `stroke-width`,
    `stroke-opacity`, `stroke-dasharray`, `stroke-dashoffset`, `stroke-linecap`, `stroke-linejoin`
    and `stroke-miterlimit` — are applied to the shape a palette entry matches, in all four chart
    types. `stroke-dasharray` accepts the same named patterns as `<dc-grid>`. An attribute on the
    element itself wins, and an element with its own `fill` opts out of palette painting
  - **Per-element `show-label`** on data elements, including the `"50%"` and `"100"` thresholds the
    other `show-*` attributes accept. It was declared on `BaseFilledShape` and never carried into
    the render

### Changed

- `KNOWN_DEAD` in `no-dead-attributes.test.ts` is now empty, and the guard checks 149 of 170
  element/attribute pairs (up from 139). A new entry in that list means a new bug


- **`show-label` did nothing on `<dc-chart>`.** API.md's table promises it for Bar and Line
  charts, but only `<dc-pie-chart>` and `<dc-funnel-chart>` read it — `show-label="false"` on a
  bar chart left every label in place. Now honoured at chart level. Per-element `show-label` on
  `<dc-bar>` is still not plumbed and is recorded as a known gap

### Added

- **`test/component/no-dead-attributes.test.ts`** — renders each element twice, with and without
  each declared attribute, and fails if the output is byte-identical. Ten attributes have now been
  found declared, documented, and wired to nothing; `api-docs.test.ts` cannot catch that class,
  because a dead attribute is present in both the docs and the source. 139 of 170 element/attribute
  pairs are checked, and the three exclusion lists are printed on every run
- **Tests for `animation.ts`** (36% → 94%, functions to 100%) covering every animator, the
  already-animating guard, reduced-motion, and the timing passed to `animate()`
- **Behaviour tests for `<dc-stage-chart>`** (73% → 88%): the sizing modes including `log-value`
  and the visibility floor, size units, the connector shorthand parser, and the interaction
  surface. Overall coverage 88.1% → 91.4%

### Known gaps

- Ten attributes are declared and documented but read by nothing, listed with reasons in
  `KNOWN_DEAD` in `no-dead-attributes.test.ts`: per-element `show-label` on data elements, and
  `<dc-fill>`'s `fill-rule`, `fill-opacity`, `stroke-width`, `stroke-opacity`, `stroke-dasharray`,
  `stroke-dashoffset`, `stroke-linecap`, `stroke-linejoin` and `stroke-miterlimit`, none of which
  reach the generated `<pattern>`


- **A `<dc-legend-item>` with no label blanked the entire legend.** `getCustomItems()` filtered
  label-less items out and returned an empty array; the caller does `customItems ?? items`, and
  `[]` is not nullish, so it counted as "custom items were supplied" and discarded the chart's own.
  One typo — `lable="Revenue"` — emptied the legend with nothing logged. It now falls back to the
  chart's items and says why
- **`<dc-legend-item stroke-dasharray>` and `pattern` did nothing.** Both were declared on the
  element and documented in API.md, and neither was read — the same dead-attribute class as
  `bar-color`. A dashed series now reads as dashed in the legend, and a patterned one paints with
  its pattern. Registering the pattern also had to move ahead of `renderDefs()`, which runs earlier
  in the template than the legend: doing it during the legend render produced `url(#id)` pointing
  at a definition that was never emitted
- **`<dc-log-console>` leaked a `MutationObserver` watching `document.body`** when it was removed
  before its deferred first frame ran — which is exactly what an htmx swap does. The observer
  survived for the page's lifetime, firing on every mutation anywhere to refresh a console no
  longer in the document

### Added

- **Tests for the two elements that had none.** `log-console.ts` (422 lines) went 0% → 96%, and
  `chart-legend-item.ts` (131 lines) 0% → 100%; overall coverage 86.5% → 88.1%. A unit test for
  `animation.ts`'s pure helpers went in alongside


- **43 example code blocks did not match the chart beside them.** `label-positioning.html`
  accounted for 20 of them, every snippet omitting the `palette` and the `<dc-title>` its chart
  actually had — so copying any of them produced different colours and no title. Snippets are now
  regenerated from the charts themselves, and may abbreviate only when they say so (an ellipsis,
  or a comment such as `<!-- same bars -->`)
- **`defaults.html` was in no navigation menu**, reachable only by typing its URL
- **`animations.html` loaded the library from an absolute `/src/index.ts`**, which breaks whenever
  the site is not served from the domain root. Every page now uses the same relative path
- **Seven grids mixed chart sizes across side-by-side cells**, making the comparisons they exist
  for unfair and the rows ragged
- **`.note` was declared byte-for-byte in three page-local `<style>` blocks**, and buttons were
  styled on `interactive.html` alone — so the same control looked different depending on the page.
  Both now live in `examples.css`, along with a single `.example-table` replacing the three
  near-identical table styles (`.format-table`, `.position-table`, `.data-table`) that differed
  only by accident in padding and striping
- `loaded-content.html` is an htmx fragment, not a page; it is now marked as one, and its heading
  typo ("Dyanmic") is fixed

### Added

- **`test/visual/example-code.spec.ts`** compares all 386 example code blocks against the charts
  they sit beside, in both attributes and child-element counts
- **`test/unit/examples-structure.test.ts`** pins the page-to-page invariants: boilerplate, title
  convention, script order, nav reachability, no `dist/` references, and no CSS duplicated across
  page-local `<style>` blocks


- **`bar-color` did nothing.** `chart.ts` set `defaultColor` as a *field* on each element, but
  `resolveFillsWithPatterns()` takes it as its **second argument** — nothing read the field, and
  TypeScript's excess-property check does not apply to a variable, so the compiler never objected.
  Bars auto-generated their colours whatever `bar-color` said. This is very likely why an earlier
  review recorded the attribute as a deprecation: it was undocumented *and* inert. The fix is
  guarded on the attribute being present, so charts without it still get distinct auto-generated
  colours rather than one flat green
- **Four example pages were broken on a fresh clone.** `colors.html`, `defaults.html`,
  `palettes.html` and `swatches.html` loaded `../dist/declarative-charts.standalone.js`, which is
  gitignored and uncommitted, so they showed nothing until someone ran `npm run build` — and stale
  library behaviour whenever `dist/` was out of date. All four now load `../src/index.ts` like the
  other 29
- **Only 3 of 24 diagnostic codes were documented**, one of them incidentally inside a sample log
  line. Warnings echo to the console by default, so a `[DC005]` in DevTools had nowhere to point.
  API.md now carries the full reference, and the log-level table no longer claims `false` is the
  default — it has been `warning` since diagnostics were turned on

### Added

- **`examples/empty-loading.html`** — the Empty and Loading States feature had no example at all.
  Covers the default and custom messages, styling `<dc-empty>`, the all-hidden state and the
  loading skeleton, with live toggles for the last two
- Examples for features that had none: `missing` on areas, `text-scaling`, bubble radius limits,
  legend `max-width`, stage `aspect-ratio` and `stage-max-size`, individual side padding, and the
  chart-level `bar-color` / `line-color` / `slice-color` / `label-fill` defaults. Attribute
  coverage in `examples/` went from 75/103 to 98/103


- **A donut written as `inner-radius="50%"` rendered nothing but NaN coordinates.**
  `Number("50%")` is NaN, and NaN is false for both `< 0` and `>= 100`, so it passed the `DC103`
  validation that exists for exactly this. `inner-radius` now accepts `50` and `"50%"` alike, and
  an unusable value raises `DC103` and falls back to a solid pie. The negative branch separately
  logged "Using 0 (solid pie)" while continuing to draw with the negative value — the promised
  fallback now happens. **The donut's visual baseline had been certifying the broken output**
- **Four attributes were documented but never implemented** — `fill-colors`, `stroke-colors`,
  `stroke-color`, `fill-color`. `slice-color` had been deprecated in favour of `fill-colors`,
  which was never written
- **`API.md` was wrong in both directions.** `<dc-axis>` documented 4 of its 13 attributes, so
  setting a Y-axis minimum was invisible; `<dc-grid>`, `<dc-empty>`, `<dc-defaults>` and
  `<dc-log-console>` had no entry; `<dc-legend columns>` gave the wrong default; `<dc-fill
  max-value>` was described as exclusive when it is inclusive. Every attribute is now documented,
  and `test/unit/api-docs.test.ts` keeps it that way
- **README** showed no Area or Stage chart despite listing both as features, and advised calling
  `chart.requestUpdate()` after changing children — which the `MutationObserver` made unnecessary
- **Two example pages showed a chart with no markup beside it**, which is the point of an example

### Added

- **`test/visual/examples.spec.ts`** loads all 33 example pages and fails on NaN geometry, charts
  that render nothing, and unexpected console output. Nothing had exercised these pages before
- **`test/unit/api-docs.test.ts`** diffs `API.md` against the attributes declared in `src/`, in
  both directions, and rejects a JSDoc `@attr` with no property behind it


- **Visual tests settled on fixed sleeps rather than on conditions**, making them flaky on a
  loaded machine. The "wait for Lit updates" step asserted `chart.updateComplete !== undefined` —
  true the instant an element upgrades, awaiting nothing — so a 100ms sleep was doing all the
  work. Waits are now condition-based: `updateComplete` is awaited in a loop (Lit resolves it to
  `false` when another update was scheduled, and these charts re-render from a `MutationObserver`),
  followed by `document.fonts.ready` and a two-frame paint settle. The swatch test additionally
  waits for `dc-palette` and `dc-fill`, which `<dc-swatch>` itself waits for before resolving its
  colour. The suite also got faster and much less variable: ~10s across cold, loaded and five
  consecutive runs

### Removed

- **BREAKING: the day-one deprecations are gone** (docs/review.md §6.5). A pre-1.0 library should not
  ship carrying deprecations
  - `color` on data elements — use `fill` (shapes) or `stroke` (lines). 128 uses across the
    example pages were migrated
  - `BaseShape`, the alias for `BaseFilledShape`
  - `ChartLegend.customTitle` — use `getTitleInfo()`

### Changed

- **BREAKING: naming collisions resolved** (docs/review.md §6.4)
  - `<dc-bar width>` → `<dc-bar bar-width>`. `width` was a homonym of `<dc-chart width>` (the
    width of the whole chart) and the odd one of three: `<dc-chart>` and `<dc-bar-group>` already
    spelled this `bar-width`. A leftover `width` is now ignored with a `DC104` rather than passed
    through onto the `<rect>`, where it would have silently overridden the computed geometry
  - `<dc-funnel-chart segment-height|segment-min-height|segment-max-height>` → `stage-height`,
    `stage-min-height`, `stage-max-height`. The attributes size `<dc-funnel-stage>` children, so
    they now use that noun — while `<dc-bar-segment>` keeps "segment" for the different thing it
    means. The surrounding prose used the wrong noun throughout and was corrected with it
  - `<dc-fill scale>` → `<dc-fill pattern-scale>`, matching the attribute of the same meaning on
    shapes. Bare `scale` also read as though it scaled the fill rather than the pattern inside it

- **BREAKING: `<dc-grid>` attributes renamed** (docs/review.md §6.1). `style` → `stroke-dasharray`,
  `color` → `stroke`. `style` is a global HTML attribute on every element, so the old name
  shadowed it and put an unparseable CSS declaration in the DOM. The new names match the SVG
  properties they set and accept the same named patterns as `<dc-fill>` (`solid`, `dashed`,
  `dotted`, `dash-dot`, `long-dash`) or a raw dash list such as `"5 3"`
- **BREAKING: `show-*` attributes reject values they cannot read** (docs/review.md §6.2). An
  unrecognised value used to mean *show*, so `show-value="off"`, `"no"` and `"none"` all turned
  labels **on**. `off`/`no`/`none`/`hidden` now mean off and `on`/`yes`/`show` mean on; anything
  else warns with `DC104` and defaults to not showing. These are enumerated attributes, not HTML
  boolean attributes
- **BREAKING: `<dc-legend show-*>` accepts thresholds**, like every other `show-*` in the
  library. The legend declared its own private boolean converter, so `show-value="10%"` silently
  meant `true` there while meaning "at least 10% of the total" everywhere else. Thresholds are
  now evaluated per legend item. Chart-level conditions also reach the legend intact — they were
  being flattened with `!== false` before it saw them

### Fixed

- **`slice-color` was deprecated in favour of an attribute that does not exist.** Its notice said
  "use `fill-colors` instead"; `fill-colors` appears in one JSDoc line and is implemented nowhere.
  It is the only way to set a chart-wide slice colour — the pie equivalent of `bar-color` — so it
  has been undeprecated rather than removed, and the phantom `@attr fill-colors` line on
  `<dc-chart>` deleted
- **`<dc-grid>` was undocumented and its examples used an attribute that did not exist.** Every
  shipped example wrote `line-style="dashed"`, which matched no property, so those grids silently
  rendered solid. `<dc-grid>` now has an API.md section — it had zero mentions
- **`<dc-grid>`'s own validation never ran.** `getStyleWarnings()` had no caller, so an invalid
  dash pattern was ignored in silence; it is now collected with the axis warnings. Its
  `getStrokeDasharray()` had no caller either — the renderer carried a second copy of the dash
  table, and the two disagreed (`5,5` vs `5 5`). One copy now, in `<dc-fill>`

- **Popups, keyboard-navigation labels and screen-reader summaries ignored `value-format`**
  (docs/review.md §3.3). A chart set to `value-format="currency USD"` drew `$1,000.00` on the label
  and announced `1000` in the tooltip and to a screen reader. 18 sites across the four chart
  types now route through the formatter, honouring each element's own `value-format` override
  rather than only the chart-level one. Counts are deliberately left unformatted — "3 stages" is
  a cardinal, not a measurement
- **A line popup's average counted missing points as zero**, dragging the mean below every value
  actually plotted. Missing points are now excluded from both the sum and the divisor

- **An unrecognised stage `shape` produced an unrenderable chart.** `shape="chevron"` fell off the
  end of three default-less switches: two returned `undefined` and turned every coordinate into
  NaN, the third drew no element at all — with no error anywhere. TypeScript thought the switches
  were exhaustive because `StageShape` is a four-member union, but an HTML attribute is an
  arbitrary string at runtime. Now falls back to `rectangle` and warns with the new `DC110`
- **`hidden` was ignored on `<dc-stage>`**, though API.md lists it as supported and every other
  data element honours it
- **A resized zero-value stage pushed the whole stack off-centre.** The centring offset was
  computed from unadjusted sizes while positions advanced by adjusted ones. One visual baseline
  changed; the space above and below the stack is now equal

### Changed

- **Stage chart geometry extracted into `src/stage-layout.ts`** (docs/review.md §5.3)
  - 144 lines of pure functions over numbers — no DOM, no Lit, no chart state — replacing
    geometry that was interleaved with data extraction, colour resolution and zero handling
    across a 352-line method
  - 26 characterization tests written first, on what was the worst-covered file in the repo
- **`BaseChart` god-class work completed** (docs/review.md §5)
  - `TextMeasurer` extracted, the sixth and last responsibility to move out. Six modules now hold
    1,592 lines that used to be inside the base class
  - **Both abstraction leaks closed.** `getAnimatableChartType()` sniffed `this.tagName` for
    'pie'/'funnel'/'stage' — a base class enumerating its own subclasses, which failed silently
    for a new chart type by falling through to `'mixed'`. It is now `protected abstract`, so the
    compiler demands it. The `orientation` cast is replaced by an `isHorizontalChart()` hook
  - `ColorResolver` now creates its own canvas for colour parsing instead of borrowing the
    text-measuring one — two unrelated concerns that happened to want a 2D context
  - **Twelve duplicated methods collapsed to three.** `renderFocusIndicator`,
    `togglePopupForFocusedElement` and `shouldShowAutoPopup` are hoisted into `BaseChart`; the
    four chart files lost 164 lines. `shouldShowAutoPopup` is now variadic, which generalises all
    four variants rather than compromising between them
  - `axis-chart.ts`'s byte-identical private copy of `niceNumber` removed in favour of the shared
    one in `chart-utils.ts`

### Added

- **Custom-elements manifest.** `npm run analyze` generates `custom-elements.json` covering all
  26 elements; it is built automatically, referenced by the `customElements` field, and shipped.
  For an HTML-first library this is the difference between editor autocomplete on `<dc-bar …>`
  and none. The package smoke test asserts every element appears in it


### Fixed

- **DC001/DC002 became unreachable when the empty-state placeholder was added**
  - The placeholder replaces `renderChart()` entirely, which is where both codes were logged, so
    an empty chart drew "No data" and reported nothing — a chart could be empty for the wrong
    reason and say nothing about it
  - Both now come from the empty-state path via a `getEmptyStateDiagnostic()` hook each chart
    type implements, so the message still names the elements the author probably meant to add.
    The unreachable copies inside `renderChart()` are gone

- **`downloadSvg()` filename handling**
  - `downloadSvg('')` produced a `.svg` dotfile — a default parameter only fires for `undefined`
  - `downloadSvg(null)` threw a raw `TypeError`, *after* the SVG had been located
  - Path separators passed straight through, so `'reports/q3'` asked the browser to write
    outside the download directory
  - All three now fall back to `chart.svg` and warn with the new `DC108`

- **`downloadSvg()` clobbered an existing width.** The guard was `!hasWidth || !hasHeight` while
  the body set both, so an SVG carrying `width="999"` and no height silently lost the 999. Each
  dimension is now filled in independently

- **`DC204` bypassed the logging system**, going straight to `console.warn` with an inline
  message, so `logging`/`console-log` had no effect on it. Now routed through `logError()`

- **lit-html binding markers shipped inside the exported SVG.** Stripped from the clone

- **`hidePopup()` left stale content in the shadow DOM**, still reachable through
  `::part(popup)` and still announced by assistive technology between hovers. The content is now
  cleared; the container stays mounted for the CSS fade

- **`showPopupAtBounds('')` showed an empty box**, while the standalone `showPopupAtBounds()` in
  `chart-utils.ts` — same job, also exported — declined it. The two now agree

- **An unrecognised `logging` or `console-log` value silently switched diagnostics off.**
  `logging="verbose"` disabled logging with no warning — the same silent-fallback failure mode
  that hid the palette bug for months. Now warns once with the new `DC109` and falls back to the
  default level. That warning is written directly rather than through `log()`, since the value
  being reported is the one that decides whether logging happens at all

- **`getLogEntries()` returned the live internal array**, so a caller could mutate the chart's
  own log. `<dc-log-console>` spread the result precisely because of this. Now a copy

- **The console group opened by an echo was closed by the *next* render**, so an idle chart could
  leave one open in DevTools indefinitely, swallowing unrelated messages. It is now closed at the
  end of the render that opened it

### Added

- **`downloadSvg()` is documented** for the first time, in **API.md → Exporting a Chart**,
  including that CSS styling — `::part()` rules and `--dc-*` properties — is *not* carried into
  the exported file. Stated as a real limitation rather than partially implemented


### Added

- **Category and group labels misaligned from their bars**
  - Bar positions and label positions were computed by six separate copies of the same
    traversal, and the copies had drifted. The label copies never gained the branch that
    honours an explicit per-bar `width`, so a group of bars with differing widths drew its
    labels from the group average — **15 units of drift, every label off its bar**, in both
    orientations
  - The two group-label copies ignored gutters entirely, so a group label sat off-centre from
    the group it named on *every* grouped chart — also up to 15 units
  - All six now derive from a single `computeBarLayout()` traversal, which returns each bar's
    slot and each unit's true extent. The class of bug is now impossible rather than fixed
  - Regression tests in `test/component/bar-layout.test.ts` cover both orientations, differing
    widths, mixed explicit/auto groups, and group centring; verified to fail without the fix

- **Empty and loading states**
  - A chart with no data rendered a blank bordered box. It logged `DC001`, but diagnostics are
    off by default so the log went nowhere, leaving the reader to guess whether the data was
    empty, still loading, or broken
  - An empty chart now draws a centred message. `<dc-empty>` supplies your own text, which the
    page's renderer translates because it lives in the markup
  - "All series are hidden" is distinguished from "No data" — different situations, different
    reactions
  - New `loading` attribute draws a skeleton, taking precedence over both data and the empty
    message so a refresh does not flash stale values. Works with `hx-indicator="closest dc-chart"`
  - Placeholders replace the plot entirely (axes, grid, legend) but keep the title. The chart
    announces its state to screen readers — `"bar chart: Q3 Sales - no data"` — and is not
    keyboard focusable while a placeholder shows
  - Styleable via `--dc-empty-color`, `--dc-skeleton-color`, `--dc-skeleton-duration`, and the
    `empty`, `skeleton`, `skeleton-bar` parts. The skeleton pulse respects `prefers-reduced-motion`
  - Documented in **API.md → Empty and Loading States**

- **Missing values in lines and areas**
  - `value` was `0` by default, so `<dc-point label="Mar">` — what a template emits for a month
    with no data — plotted at zero. The line dived to the axis and the chart asserted the value
    *was* zero, which for financial, clinical, or operational data is not cosmetic
  - `<dc-point>` now defaults to NaN and treats an omitted `value`, an empty string, `null`,
    `none`, `na`, `n/a`, `-`, or non-numeric text as "no data". A real `0` is still a real 0
  - `missing` on `<dc-line>`/`<dc-area>`: `gap` (default, breaks the series), `skip` (joins the
    neighbours), or `zero` (the old behaviour, now opt-in)
  - Curve fitting applies per unbroken run, so a `smooth` or `monotone` spline can no longer
    overshoot across a gap and distort the segments on both sides
  - Area fills close per run, so a gap is a hole rather than fill drawn to the baseline
  - A gap draws no marker and no label, is skipped by keyboard navigation, and is excluded from
    the axis range and the screen-reader description — which previously read
    "highest at undefined (NaN)"
  - Documented in **API.md → Missing Values**

### Changed

- **`<dc-point>` with no `value` no longer renders as zero.** It is now a gap. Set
  `missing="zero"` on the line or area to keep the old behaviour.

### Added

- **`fit` attribute for filling a container**
  - A viewBox locks a chart to the ratio implied by `width` and `height`, so a 600×400 chart
    dropped into an 800×200 dashboard tile rendered 800×533 — overflowing — and in a tall tile
    left a gap
  - `fit="fill"` makes the chart adopt the container's shape. `width` stays the coordinate
    scale; the layout height is recomputed from the container's measured aspect, so the plot
    fills the space with **nothing stretched** — unlike `preserveAspectRatio="none"`, the
    horizontal and vertical scales stay equal
  - `fit="aspect"` remains the default
  - Measured in Chromium for one chart authored 600×400: an 800×200 tile yields viewBox
    `0 0 600 150`, 400×600 yields `0 0 600 900`, 500×500 yields `0 0 600 600` — each filling
    exactly, each with equal x/y scale
  - Needs a container with a definite height. Where there is none — including `display: grid`
    with no `grid-template-rows`, whose row is content-sized — the chart keeps its authored
    proportions. **`fill` never produces a zero-height chart.** `--dc-height` sets the height
    directly if preferred
  - Documented in **API.md → Filling a Container**

- **`text-scaling` attribute for responsive text**
  - A viewBox scales everything uniformly, text included, so a `font-size` of 14 is
    14/600ths of the chart's width. The same chart rendered 4.7px axis labels in a 300px
    container and 21.2px in a 1200px one — unreadable at one end, oversized at the other
  - `text-scaling="fixed"` reinterprets font sizes as CSS pixels, so text stays the same size
    on screen however large the chart is drawn. Applies to titles, axis labels and titles, data
    labels, and the legend
  - `proportional` remains the default — switching would silently resize text in every existing
    chart
  - Charts observe their own rendered width with a `ResizeObserver`, re-rendering only in
    `fixed` mode and only when the width changes by more than half a pixel
  - Degrades safely: with no layout to measure (SSR, detached elements, no `ResizeObserver`)
    sizes pass through unscaled rather than collapsing to zero
  - Measured in Chromium at 300px and 1200px: `fixed` holds axis labels at 11px, title 20px,
    data labels 14px, legend 13px at both widths
  - Documented in **API.md → Responsive Text**

- **CSS styling hooks: `::part()` and `--dc-*` custom properties**
  - The library had no styling escape hatch at all — no parts, no custom properties — while
    actively warning against CSS conventions. A design system had no way to theme charts once;
    a brand font meant editing every `<dc-title>` on the page
  - **19 custom properties** cover the chart frame (`--dc-surface`, `--dc-border`,
    `--dc-padding`, `--dc-shadow`, `--dc-border-radius`), typography (`--dc-font-family`), the
    focus ring, and the popup. They inherit through the shadow boundary, so `:root { … }` themes
    every chart on the page and dark mode is a media query
  - **21 shadow parts**: `chart`, `bar`, `bar-segment`, `line`, `area`, `point`, `bubble`,
    `slice`, `stage`, `label`, `title`, `legend-title`, `legend-label`, `legend-value`,
    `legend-swatch`, `legend-background`, `axis-line`, `axis-label`, `grid-line` (plus
    `zero-line`), `popup`, `focus-ring`
  - This makes states expressible that no attribute could reach —
    `dc-chart::part(bar):hover { opacity: .75 }` was previously impossible
  - The hardcoded `:host` frame (white background, grey border, drop shadow) is now tokenised,
    so charts can sit on a dark page without fighting the library
  - Parts are stamped after render from a selector map (`getShadowParts()`), so a chart type
    names its own shapes — `data-shape-index` means a bar in one chart and a slice in another
  - Popup transitions now respect `prefers-reduced-motion`
  - Documented in **API.md → Styling with CSS**, including the precedence rules; verified in
    Chromium that every part resolves and every token applies

- **Interaction events**
  - `dc-click`, `dc-mouseenter`, `dc-mouseleave` on data elements, and `dc-render` after each draw
  - Previously the only ways to respond to a click were `href` navigation and a declarative
    popup. "Click a bar, filter the table below" required reaching into the chart's shadow DOM
    for a selector the library never promised
  - Dispatched from the element in *your* markup (the `<dc-bar>`), so listeners can attach there,
    to the chart, or to the document. `bubbles` and `composed` are set, so delegation survives
    shadow boundaries and htmx swaps
  - `detail` carries `chart`, `element`, `label`, `value`, `percent`, `index`, `seriesLabel`,
    `seriesIndex`, and `originalEvent`. `percent` is a **decimal** (0.25 = 25%), matching the
    library's percent convention, and `null` rather than 0 where a share is undefined
  - `dc-click` is cancelable — `preventDefault()` suppresses both the popup and `href` navigation
  - Event names are declared on `HTMLElementEventMap`, so TypeScript infers `event.detail`
    without a cast. `ChartInteractionDetail` and `ChartRenderDetail` are exported
  - Documented in **API.md → Events**, with a live demo in `examples/interactive.html`

### Changed

- **Warnings and errors now appear in the browser console by default**
  - `logging` defaults to `'warning'` (was `'false'`) and `console-log` to `'warning'`
    (was `'none'`), so the DC### system finally produces output without opting in
  - Previously the entire diagnostic system was silent unless a developer already suspected a
    problem and knew to enable it. That is how the palette documentation came to name 18
    palettes that do not exist, with 44 references to them in the shipped examples — an unknown
    `palette` falls back to generated colours, so nothing could contradict the docs
  - An unknown palette name now surfaces as
    `[DC201] colors.palette: Palette "tableau10" not found` instead of silently
    drawing auto-generated colours
  - Verbose `info` derivation logging still requires opting in, so the default costs nothing
  - Console echo is **deduplicated per element**: one misconfiguration is reached from several
    code paths and charts re-render, which would otherwise produce a stream of identical
    warnings. Every entry is still captured for `<dc-log-console>`
  - `console-log="none"` silences one chart; `logging="false"` switches the system off entirely
  - Verified that all 23 visual fixtures and the examples pages emit no warnings, so ordinary
    charts stay quiet

### Fixed

- **A diagnostic could break a render**
  - `getConsoleIdentifier()` assumed `tagName` and `querySelector` were available. Harmless
    while console echo was off; with it on by default, an instance constructed directly rather
    than upgraded from markup threw during render. The label is cosmetic and is now fail-safe

- **Documented palette names were largely fictional**
  - CLAUDE.md and API.md both listed 25 built-in palettes, of which **18 did not exist**
    (`blue`, `green`, `red`, `orange`, `purple`, `gray`, `plasma`, `turbo`, `tableau10`, `set1`,
    `set2`, `set3`, `accent`, `dark2`, `paired`, `spectral`, `pink-green`, `purple-green`), while
    **13 real ones were missing** (`default`, `vivid`, `earth`, `ocean`, `colorblind-safe`,
    `high-contrast`, `cool-to-warm`, `blues`, `greens`, `reds`, `purples`, `sunset`,
    `purple-orange`)
  - Nothing caught it because an unrecognised name resolves to `undefined` and falls back to
    generated colours, so a wrong name looks like "the colours are odd", never like an error
  - **44 references in the shipped examples pointed at names that do not exist** — those demos
    were showing auto-generated colours while claiming to demonstrate a palette. All corrected
  - Both docs now list the real 20, grouped by type, with a note about the silent fallback
  - `test/unit/palette-docs.test.ts` parses the lists out of both files and compares them to
    `BUILTIN_PALETTES`, so they cannot drift again

### Changed

- **SVG export extracted from `BaseChart` into `SvgExporter`**
  - Fifth of the god-class extractions. `src/svg-exporter.ts`, 146 lines; `base-chart.ts` down
    to 3,292 (from 3,724 before this work began)
  - The exporter owns the whole download path: clone the rendered `<svg>`, inline what a
    standalone file cannot inherit, serialize, and hand it to the browser via an object URL
  - **No API change**, and this one is load-bearing: `downloadSvg(filename?)` is documented,
    consumer-facing API. The default filename now lives in one place, `DEFAULT_SVG_FILENAME`,
    so the delegating signature and the implementation cannot drift
  - `prepareSvgForExport()` stayed on the chart and is dispatched back through the host, so
    replacing it in a subclass still governs the exported output — the same seam `getLuminance`,
    `focusElement`, `log` and `showPopup` needed in the four earlier extractions
  - `SvgExporter`, `SvgExportHost` and `DEFAULT_SVG_FILENAME` are exported
  - 61 characterization tests were written and committed **before** the refactor
    (`test/component/svg-export.test.ts`)

- **Popups extracted from `BaseChart` into `PopupController`**
  - Fourth of the god-class extractions. `src/popup-controller.ts`, 180 lines
  - The controller owns the four pieces of popup state and both coordinate paths into them:
    `showPopup()` from viewport coordinates, `showPopupAtBounds()` from viewBox coordinates
  - `showPopupForFocusedElement()` and `togglePopupForFocusedElement()` deliberately stayed on
    the chart — subclass extension points that all four chart types override, exactly like
    `getFocusableElements()` in the keyboard extraction. The popup-content generators live in the
    subclasses and were not touched
  - No API change. `popupContent`, `popupX`, `popupY` and `popupVisible` remain writable
    protected accessors, since they were writable `@state()` fields, and `showPopup()`,
    `hidePopup()` and `showPopupAtBounds()` still delegate — so the ~60 call sites across the
    four chart types and `KeyboardNavController` are untouched
  - `showPopupAtBounds()` dispatches back through the host to reach `showPopup()`, so a subclass
    overriding it still wins — the same seam `getLuminance`, `focusElement` and `log` needed in
    the three earlier extractions
  - This one is net +47 lines in `base-chart.ts`, not fewer: preserving four `@state()` fields as
    get/set pairs costs more source than the fields did. The gain is the responsibility boundary,
    not the line count
  - `PopupController` and `PopupHost` are exported
  - 67 characterization tests were written and committed **before** the refactor
    (`test/component/popups.test.ts`)

- **Logging extracted from `BaseChart` into `ChartLogger`**
  - Third of the god-class extractions. `src/chart-logger.ts`, 283 lines; `base-chart.ts` down
    to 3,273 (from 3,724 before this work began)
  - The logger owns the captured entries, both level filters, the console group, the echo
    dedup set and `logError()`'s message formatting
  - No API change. The public `getLogEntries()` still returns the live array `<dc-log-console>`
    expects, `logEntries` remains a writable protected accessor, and `log()`, `logError()` and
    `clearLog()` still delegate — including for the other extracted controllers, since
    `ColorResolver` takes `log`/`logError` on its own host
  - `logError()` and the console identifier deliberately dispatch back through the host, so a
    subclass overriding `log()` or `getTitle()` still sees them — the same seam that
    `getLuminance` and `focusElement` needed in the two earlier extractions
  - `ChartLogger` and `ChartLoggerHost` are exported
  - 89 characterization tests were written and committed **before** the refactor
    (`test/component/logging.test.ts`)

- **Keyboard navigation extracted from `BaseChart` into `KeyboardNavController`**
  - Second of the god-class extractions. `src/keyboard-nav-controller.ts`, 221 lines;
    `base-chart.ts` down to 3,330 (from 3,724 before this work began)
  - The controller owns the focus cursor and key handling. `getFocusableElements()`,
    `getShapeBounds()`, `renderFocusIndicator()` and the popup hooks deliberately stayed on the
    chart — they are subclass extension points that every chart type overrides
  - No API change. `focusedIndex` and `keyboardActive` remain writable protected accessors,
    since they were writable `@state()` fields, and all navigation methods still delegate
  - `KeyboardNavController` and `KeyboardNavHost` are exported
  - 31 characterization tests were written and committed **before** the refactor
    (`test/component/keyboard-nav.test.ts`)

- **Colour resolution extracted from `BaseChart` into `ColorResolver`**
  - `BaseChart` had accumulated colour resolution alongside logging, popups, keyboard navigation,
    accessibility, layout and SVG export. Colour is the first of those responsibilities to move
    out: `src/color-resolver.ts`, 551 lines, with `base-chart.ts` down from 3,724 to 3,386
  - No API change. `BaseChart` holds the resolver behind a lazy getter and its existing
    `protected` methods delegate, so subclasses call exactly what they always did
  - Constructed with an explicit `ColorHost` adapter rather than `this`, because `log` and
    `getMeasureContext` are not public and widening them would enlarge the API the extraction
    exists to shrink
  - `ColorResolver` and `ColorHost` are exported for anyone building on the library
  - 42 characterization tests were written and committed **before** the refactor
    (`test/component/color-resolution.test.ts`), so any behaviour change would surface

- **Render is no longer quadratic in datapoint count — 1,000 bars went from 44.6s to 0.29s**
  - Profiling (V8 CPU profile + call counting, not inspection) found that `shouldShowLabel()` is
    called once per label from inside the render loop, and each call reached
    `getChartPadding()` → `getAxisLabelPadding()` → `getFlattenedBars()` → `getBarStructure()`,
    re-deriving *every* bar. Rendering 400 bars made **2,900,800** calls to `extractBarData` and
    **482,406** text measurements
  - `BaseChart.cachePerRender()` memoizes derivations for one render pass, cleared in
    `willUpdate()`. Applied to `measureText`, `getChartPadding`, `getBarStructure`,
    `getFlattenedBars`, `getLabelIntervalValue`, and `getLabelLinesCount`
  - The cache deliberately outlives `render()`: event handlers use the same derivations, so they
    now see exactly the data that produced what is on screen instead of recomputing it

    | bars | before | after | |
    |---:|---:|---:|---:|
    | 250 | 2,869 ms | 134 ms | 21× |
    | 500 | 10,823 ms | 183 ms | 59× |
    | 1,000 | 44,562 ms | 293 ms | **152×** |
    | 2,000 | timed out (>90 s) | 401 ms | — |
    | 5,000 | — | 780 ms | — |

  - Line charts likewise: 1,000 points 12,245 ms → 271 ms. Re-render at 1,000 bars
    21,073 ms → 33 ms. Scaling is now linear
  - Output is unchanged — all 23 visual baselines still match
  - New `test/component/render-caching.test.ts` asserts derivation counts stay independent of
    element count, so the quadratic cannot return unnoticed

- **Charts now re-render themselves when their children change**
  - Previously only `slotchange` invalidated a chart, which fires on children being added or
    removed. Changing an existing child did nothing: `bar.setAttribute('value', '80')` updated
    the `<dc-bar>` and the chart never noticed
  - `BaseChart` now observes its own light-DOM subtree with a `MutationObserver`, covering
    attribute changes, `hidden` toggling, additions, removals, reordering, text content, and
    `innerHTML` swaps — regardless of whether the change came from your code, a framework, a
    template re-render, or an htmx swap
  - A Lit `updated()` hook on the data elements would not have been enough: `hidden` is a plain
    HTML attribute read via `hasAttribute()`, and passthrough attributes (`hx-*`, `data-*`) are
    undeclared by definition, so neither is a reactive property
  - **`requestUpdate()` is no longer needed for markup changes.** It still works, and remains the
    way to force a redraw when nothing in the DOM changed
  - Observer records are batched per microtask, so a burst of edits produces one re-render
  - The 52 manual `requestUpdate()` calls in the integration suite have been removed, so those
    tests now genuinely assert reactivity rather than papering over its absence
  - New `test/integration/child-reactivity.test.ts` (11 tests); verified in Chromium, including
    a one-second idle check confirming no re-render loop

### Fixed

- **`"sideEffects": false` let bundlers delete the entire library**
  - Defining custom elements *is* a side effect, so the flag was a false promise. Webpack and
    Rollup honoured it and dropped the documented `import 'declarative-charts'` wholesale —
    registering nothing and rendering a blank page with no error. Measured: esbuild produced a
    **0-byte** bundle
  - Invisible in development, because Vite's dev server does not tree-shake
  - Now `"sideEffects": ["*.js", "*.cjs"]`

- **Lit was bundled into the library *and* declared a runtime dependency**
  - Consumers already using Lit got two copies of `ReactiveElement` in one page: doubled
    payload, `instanceof` failing across the boundary, and Lit's duplicate-version warnings
  - Lit is now a **peer dependency**, externalized from the bundler-facing ESM build
  - The no-build path is served by separate self-contained artifacts rather than by the package
    main: `declarative-charts.standalone.js` (ESM, referenced by the new `unpkg`/`jsdelivr`
    fields and a `./standalone` export) and `declarative-charts.umd.cjs`. A CDN
    `<script type="module">` cannot resolve a bare `import 'lit'` specifier, so those keep Lit
    inlined by design
  - `npm install declarative-charts lit` is now the install line

- **README line-chart quick-start used a nonexistent attribute**
  - `stroke-colors` on `<dc-chart>` does not exist, so the first line chart a new user copied
    silently ignored its colour and fell back to the palette default
  - Corrected to `stroke` on `<dc-line>`, matching `API.md`

- **Placeholder package metadata**
  - `YOUR_USERNAME` in the repository, bugs, and homepage URLs, and
    `Your Name <your.email@example.com>` as author, replaced with real values
  - `npm run test:package` now fails if placeholders reappear

- **Bar charts rendered nothing past ~84 bars**
  - Each bar unit reserves a fixed gutter, so beyond a certain count the gutters consumed the
    whole plot area and the computed bar width went negative. A negative `width` is invalid SVG,
    so the browser discarded every `<rect>` and the chart drew nothing — with no warning raised
  - Gutters are now compressed proportionally when space runs short, and bar size is floored at
    1 viewBox unit so a bar can never collapse or invert
  - New warning `DC107` (`BAR_SPACE_EXHAUSTED`) reports the compression factor
  - `calculateUnitDimensions()` now returns `gutterScale`; all bar and category-label render
    paths apply it, so bars and their labels stay aligned under compression
  - New regression tests in `test/component/bar-layout.test.ts`

- **Entry animations threw where the Web Animations API is unavailable**
  - `firstUpdated` fired animations unconditionally, so `Element.prototype.animate` being absent
    (happy-dom, jsdom, older browsers) produced uncaught `rect.animate is not a function`
    exceptions. In tests this failed the run — and blocked `prepublishOnly` — even with every
    assertion passing
  - New `supportsWebAnimations()` guard; all six animation entry points now degrade to a no-op
  - The component test setup stubs the Web Animations API, so tests exercise the real animated
    path rather than the fallback

- **Boolean attribute values were case-sensitive**
  - `show-value="FALSE"`, `hidden="False"` and similar were treated as `true`, because
    `showConditionConverter`, `booleanConverter`, and `optionalBooleanConverter` compared against
    lowercase `'false'` only
  - All three now compare case-insensitively and tolerate surrounding whitespace, matching how
    HTML handles enumerated attributes
  - This fixes the one failing unit test, which was also suppressing the entire coverage report
    (Vitest skips coverage output and clears `coverage/` when any test fails)

### Added

- **Package smoke test**
  - `npm run test:package` validates the built artifacts through a real bundler: resolves the
    package via `node_modules`, bundles `import 'declarative-charts'` with esbuild, and asserts
    the element registrations survive tree shaking
  - Also checks lit externalization per artifact, CDN field wiring, tarball contents, and
    absence of placeholder metadata
  - Wired into `prepublishOnly`, which now runs tests, build, then this
  - The two packaging defects above were undetectable by every other test in the repo, because
    they only appear once a bundler consumes the built package

- **Render-performance harness**
  - `npm run bench` measures how render cost scales with datapoint count and probes for layout
    degeneracies; `npm run bench -- --probe` is a fast pass/fail gate that exits non-zero
  - `test/visual/bench.mjs` (driver) and `test/visual/fixtures/bench.html` (page)

- **Error Code System**
  - New structured error handling with unique error codes (DC001-DC499)
  - Error codes organized by category: data errors, configuration errors, reference errors, style warnings, informational
  - New `src/errors.ts` with `ErrorCode` registry and utility functions
  - New `logError()` method on all chart classes for consistent warning/error logging
  - All existing warnings migrated to use error codes
  - Console output includes error code prefix: `[DC001] path: message`
  - `LogEntry` interface extended with optional `code` field
  - Exported types and utilities: `ErrorCode`, `ErrorDefinition`, `formatErrorMessage`, `getErrorByCode`
  - Documentation in CLAUDE.md for adding new error codes

- **Converters Module**
  - New `src/converters.ts` module with property converters separated to avoid circular dependencies
  - Exports: `showConditionConverter`, `booleanConverter`, `optionalBooleanConverter`, `ShowCondition` type
  - Re-exported from `base-chart.ts` for backwards compatibility

- **Default Configuration**
  - New `<dc-defaults>` element for setting default attribute values across charts
  - Place before charts to configure page-wide or container-scoped defaults
  - Supports all common chart attributes: `animations`, `palette`, `high-contrast`, `show-value`, `show-label`, `show-percent`, `value-format`, `percent-format`, `label-position`, `label-fill`, `stroke`, `stroke-width`, `auto-popup`, `logging`, `console-log`, and padding properties
  - Scoped defaults: charts use the nearest `<dc-defaults>` ancestor
  - Explicit chart attributes always override defaults
  - New utility functions: `findDefaultsElement()`, `getDefault()`, `resolveDefault()`
  - New examples page: `examples/defaults.html`
  - **Site-wide defaults via JavaScript API:**
    - New `configure()` function for setting defaults across all pages
    - New `getConfiguration()` function to retrieve current configuration
    - Import from shared module loaded on every page for consistent site-wide settings
    - Priority: element attribute > `<dc-defaults>` > `configure()` > library default

- **Area Charts**
  - New `<dc-area>` element for creating filled area charts
  - Areas are filled regions bounded by data points above and the zero line below
  - Multiple areas stack by default (each area's baseline is the cumulative sum of previous areas)
  - New `overlapping` attribute on `<dc-chart>` to disable stacking for comparisons
  - Supports all curve-fit methods: linear, smooth, monotone, step
  - Full pattern fill support inherited from BaseFilledShape
  - Works in combo charts with bars and lines
  - New examples page: `examples/areacharts.html`

- **Custom Legends**
  - New `<dc-legend-item>` element for defining legend entries manually
  - Use inside `<dc-legend>` to override auto-generated legend items
  - Enables semantic coloring where multiple data elements share the same color but represent different concepts
  - Supports `fill`, `stroke`, `stroke-dasharray`, `shape`, `pattern`, and `value` attributes
  - Items with `value` attribute display values and percentages (controlled by `show-value`/`show-percent` on legend)
  - Items without `value` are treated as dimensionless (label-only)
  - Shape defaults to "line" when only stroke is set

- **Entry Animations**
  - New `animations` attribute on all chart types enables entry animations on first render
  - Supports custom duration: `animations="500ms"` or `animations="0.5s"`
  - Animation types by element:
    - Bars grow from baseline (vertical grows up, horizontal grows right)
    - Lines draw along path using stroke-dashoffset technique
    - Areas fade in with subtle vertical grow
    - Pie slices fade in sequentially
    - Points/Bubbles scale up with overshoot easing
    - Funnel/Stage elements cascade in from left
  - Respects `prefers-reduced-motion` media query for accessibility
  - Staggered timing creates cascading effect across elements
  - Animation code isolated in `src/animation.ts` module
  - New examples page: `examples/animations.html`

- **Label Positioning System**
  - New `label-position` attribute for controlling where labels appear on chart elements
  - New offset attributes for fine-tuning: `label-offset-x`, `label-offset-y`, `label-offset-r`
  - Cascading inheritance: element → parent (line) → chart → default
  - Bars support 6 positions: `outside`, `inside-top`, `inside-center`, `inside-bottom`, `outside-top`, `outside-bottom`
  - Points/Lines support 9 positions: `above`, `above-left`, `above-right`, `below`, `below-left`, `below-right`, `left`, `right`, `center`
  - Bubbles support 10 positions (all point positions plus `inside`)
  - Pie slices support 2 positions: `inside`, `outside`
  - Funnel stages support 3 positions: `inside`, `outside-left`, `outside-right`
  - Stage chart stages support 5 positions: `inside`, `outside-left`, `outside-right`, `above`, `below`
  - See API.md "Label Positioning" section for complete documentation

- **Automatic Label Contrast (label-fill)**
  - New `label-fill` attribute for controlling label text color
  - Defaults to `"auto"` which automatically calculates optimal contrast based on label position:
    - Labels inside shapes: contrasts against shape fill color
    - Labels outside shapes: uses dark text for chart background
  - Geometric hit-testing determines if labels are inside or outside shapes
  - Supports all chart types: bars, points/bubbles, pie slices, funnel stages, stage chart stages
  - Can be overridden with any CSS color value
  - Fixes unreadable labels when positioning inside dark bars or outside light pie slices

- **Stage Chart Auto-Fit Label Suppression**
  - Labels that don't fit inside small shapes are automatically suppressed
  - Hover popups are automatically enabled when labels are suppressed
  - Values are prioritized over labels when only one text element fits
  - Helps with extreme value differences in `stage-size="value"` mode
  - Uses per-render caching for efficient event handler access to layout data
  - Examples updated with new "Small Values and Zero Handling" section

- **Stage Chart Zero-Value Handling**
  - New composable attributes for controlling zero-value display:
    - `zero-value`: Size value for zero-value shapes (number or "auto")
    - `zero-fill`: ID reference to a `<dc-fill>` element for styling
    - `zero-shape`: Override shape type for zero-value stages
    - `zero-hidden`: Boolean to hide zero-value stages entirely
  - `zero` compound shorthand combines settings (e.g., `zero="auto circle #my-fill"`)
  - "auto" calculates size from smallest non-zero value
  - Replaces the old `zero-style` attribute with more flexible options

- **Enhanced dc-fill SVG Attributes**
  - Full SVG stroke-* specification support:
    - `stroke-width`, `stroke-opacity`, `stroke-dasharray`, `stroke-dashoffset`
    - `stroke-linecap` ("butt", "round", "square")
    - `stroke-linejoin` ("miter", "round", "bevel")
    - `stroke-miterlimit`
  - Fill attributes: `fill-opacity`, `fill-rule`
  - Named dash patterns: "solid", "dashed", "dotted", "dash-dot", "long-dash"
  - `<dc-fill>` can now be referenced standalone via ID (e.g., from `zero-fill`)

### Changed

- **Shared Navigation for Examples**
  - Navigation is now dynamically generated from `examples/examples.js`
  - All example pages use a single `NAV_CONFIG` object for consistent navigation
  - Adding new pages only requires editing `examples.js` instead of all HTML files

- **Bar Chart Examples Reorganization**
  - Bar Charts now uses a dropdown in major nav with 4 focused pages:
    - **Basics** (`barcharts.html`): Orientations and default colors
    - **Groups & Stacks** (`bar-groups.html`): Grouped bars, stacked bars, reverse orientations
    - **Sizing & Spacing** (`bar-sizing.html`): Bar widths and gutter spacing (merged from bar-width.html and gutter.html)
    - **Negative Values** (`bar-negatives.html`): New page with negative value examples
  - Removed `bar-width.html` and `gutter.html` (content merged into bar-sizing.html)
  - Bar-specific items removed from minor nav

- **Pie Chart Examples Reorganization**
  - Pie Charts now uses a dropdown in major nav with 2 pages:
    - **Basics** (`piecharts.html`): Basic pie charts, custom colors, labels/values display, palettes
    - **Donuts** (`donuts.html`): Donut charts with inner-radius variations, legends, palettes
  - Expanded donut examples with inner radius comparisons (25%, 50%, 65%, 80%)

- **Line Chart Examples Reorganization**
  - Line Charts now uses a dropdown in major nav with 2 pages:
    - **Basics** (`linecharts.html`): Basic lines, multiple series, point customization, styling, negative values
    - **Curves** (`line-curves.html`): Curve fitting options (linear, smooth, monotone, step) and comparisons

- **Navigation Reorganization**
  - Major nav reordered: axis-based charts first (Bar, Line, Bubble, Combo), then radial/process charts (Pie, Funnel, Stage)
  - Combo Charts moved from minor nav to major nav (it's a chart type)
  - Minor nav reorganized into 6 logical dropdown groups:
    - **Chart Layout**: Axes, Borders & Padding
    - **Data Display**: Labels & Values, Number Formatting
    - **Chart Colors**: Palettes, Swatches, Element Colors, Patterns (unchanged)
    - **Text Elements**: Titles, Legends, Typography (Formatting moved out)
    - **Interactivity**: Popups, Links & Updates
    - **Developer**: Logging, htmx Integration, Accessibility

### Fixed

- **Circular Dependency in Module Loading**
  - Fixed "Cannot access 'showConditionConverter' before initialization" error
  - Moved converters to separate `src/converters.ts` module to break circular dependency between `base-chart.ts` and `chart-defaults.ts`
  - All existing imports from `base-chart.js` continue to work (re-exported for backwards compatibility)

- **Stage Chart Zero-Value Sizing**
  - Fixed clipping and label centering issues when using `zero-value="auto"`
  - Space is now correctly allocated for zero-value stages before size calculation
  - Zero-value stages properly sized to match smallest non-zero value in auto mode

- **Stage Chart Label Suppression Too Aggressive**
  - Labels were being suppressed in small shapes even when there was visual room
  - Scaled padding down for smaller shapes: uses `min(16, dimension * 0.1)`

- **Horizontal Bar Inside Label Positioning**
  - Fixed `inside-top` and `inside-bottom` labels overlapping bar boundaries
  - Changed from middle-anchored text with fontSize-based offsets to edge-anchored text
  - Labels now properly stay inside bar boundaries using directional text anchors

- **Stale Attributes in Examples**
  - Replaced non-existent `fill-colors` attribute with `bar-color` or `palette`
  - Replaced non-existent `stroke-colors` attribute with `line-color`
  - Fixed `slice-color` documentation reference to use `palette`

### Added

- **Swatch Built-in Palette Support**
  - `index` attribute for selecting colors from built-in palettes by position
  - Works with categorical, sequential, and diverging palettes
  - Example: `<dc-swatch palette="category10" index="2"></dc-swatch>`

- **Axis & Grid Configuration**
  - `<dc-axis>` element with `type` attribute: `'value'`, `'label'`, or `'time'` (inferred if omitted)
  - Range control: `min-value`, `max-value`, `range-padding` attributes
  - Tick configuration: `tick-count`, `tick-interval`, `tick-values` attributes
  - Time axis properties: `date-format`, `date-label-format` for temporal data
  - `<dc-grid>` child element for grid line styling (color, style, visibility)
  - Backward compatible: type inference from position, auto-calculated ranges when omitted

- **Negative Value Support**
  - Bar charts extend downward (vertical) or leftward (horizontal) for negative values
  - Line and bubble charts position points below zero when appropriate
  - Automatic axis scaling for negative ranges with nice number algorithm
  - Distinct zero line styling when range spans positive and negative
  - All-negative vertical charts position category axis at top (where zero is)
  - Use palettes with `min-value`/`max-value` for positive/negative coloring

- **Number Formatting System**
  - Named presets: `number`, `integer`, `compact`, `currency`, `percent`
  - d3-format subset support: `,.2f`, `.1s`, `$,.0f`, `.1%`
  - Locale-aware formatting via `locale` attribute
  - Format inheritance: element → legend/axis → chart → default
  - `value-format` and `percent-format` attributes on charts, axes, legends, and elements

- **Pattern Fills**
  - 8 built-in SVG patterns: `diagonal-lines`, `diagonal-lines-reverse`, `horizontal-lines`, `vertical-lines`, `dots`, `crosshatch`, `grid`, `checkerboard`
  - Direct pattern application via `pattern` attribute
  - Pattern definitions in palettes with `<dc-fill>` elements
  - Customizable pattern stroke, fill, and scale

- **High Contrast Mode**
  - Respects `prefers-contrast: high` media query
  - `high-contrast` attribute for explicit activation
  - WCAG AA compliant color palette
  - Automatic pattern assignment for visual distinction
  - Custom high-contrast palettes via `<dc-palette high-contrast>`

- **Keyboard Navigation**
  - Roving tabindex pattern for all chart types
  - Arrow keys to navigate between data elements
  - Enter/Space to activate elements (links, popups)
  - Home/End to jump to first/last element
  - Escape to close popups and exit navigation
  - Visual focus indicator during keyboard navigation

- **ARIA Accessibility**
  - `role="img"` on root SVG element
  - `aria-label` with chart type and title
  - `aria-describedby` pointing to `<desc>` element
  - Auto-generated descriptions when no explicit description provided

- **Auto-Insights (Screen Reader Descriptions)**
  - Analyzes chart data to generate meaningful descriptions
  - Describes trends, comparisons, and patterns
  - Implemented for all chart types: bar, line, bubble, pie, funnel
  - `aria-insights` attribute: `'auto'` (default), `'basic'`, `'none'`
  - Manual overrides via `aria-label` and `aria-description`

- **Palette System**
  - `<dc-palette>` container for reusable fill definitions
  - `<dc-fill>` elements with label matching, value-range matching
  - Pattern and solid fill support
  - ID-based pattern references

- **Bubble Charts**
  - `<dc-bubble>` elements within `<dc-chart>`
  - Size scaling based on value
  - Full styling and interaction support

- **Core Chart Types**
  - Bar charts (vertical, horizontal, grouped, stacked)
  - Line charts (single and multi-line)
  - Pie charts (with donut support via `inner-radius`)
  - Funnel charts (with chevron shapes, flat-top/bottom options)

- **Chart Chrome**
  - `<dc-title>` with SVG text styling
  - `<dc-legend>` with multiple positions and layouts
  - `<dc-axis>` configuration (label-interval, label-lines, titles)
  - `<dc-popup>` with hover and click triggers
  - Auto-popup feature for automatic tooltips

- **Built-in Palettes**
  - 25+ predefined color palettes available via `palette` attribute
  - Categorical: `category10`, `accent`, `dark2`, `paired`, `pastel`, `set1`, `set2`, `set3`, `tableau10`
  - Sequential: `blue`, `green`, `red`, `orange`, `purple`, `gray`, `viridis`, `plasma`, `warm`, `cool`, `turbo`
  - Diverging: `red-blue`, `purple-green`, `brown-teal`, `pink-green`, `spectral`
  - User-defined `<dc-palette>` elements take precedence over built-in palettes with same name

- **Color System**
  - Element-level `fill` and `stroke` attributes
  - `palette` attribute references custom or built-in palettes
  - Auto-generated colors using golden ratio algorithm when no palette specified

- **Dynamic Updates**
  - Charts update when child elements are modified
  - `hidden` attribute support for showing/hiding elements
  - Attribute passthrough for htmx/Alpine.js integration

- **Logging System**
  - `logging` attribute for debugging calculations
  - `<dc-log-console>` element for displaying logs
  - Captures padding, colors, legend dimensions, element positions
  - `console-log` attribute echoes messages to browser DevTools console
  - Console messages grouped by render cycle using `console.groupCollapsed()`
  - Smart chart identification: uses id, title text, or tag name
  - High-value warnings for common issues:
    - Empty charts or all-hidden elements
    - Lines without points, zero-value bars
    - Small pie slices (<3%), invalid donut radius
    - Increasing funnel values (anti-pattern)
    - Uniform colors across elements

### Changed

- **Refactored Chart Element Class Hierarchy**
  - Renamed `BaseShape` to `BaseFilledShape` to clarify its purpose (backward-compatible alias provided)
  - `ChartLine` now extends `BaseChartElement` directly (stroke-only element)
  - All filled shapes (`dc-bar`, `dc-point`, `dc-bubble`, `dc-pie-slice`, `dc-bar-segment`, `dc-funnel-stage`, `dc-stage`) extend `BaseFilledShape`
  - Lifted common properties to base classes for better code reuse:
    - `showValue`, `showPercent` → `BaseChartElement`
    - `value`, `showLabel` → `BaseFilledShape`
  - Moved `getPassthroughAttributes()` and `autoPopup` to `BaseChartElement`

### Removed

- **BREAKING: Deprecated Color Attributes** - The following chart-level color attributes have been removed in favor of the `palette` attribute:
  - `fill-colors` - Use `palette` attribute with a built-in or custom palette instead
  - `stroke-colors` - Use `stroke` attribute on individual elements instead
  - `fill-start-color` / `fill-end-color` / `start-color` / `end-color` - Use `palette` with a sequential palette (e.g., `palette="blue"`)
  - `stroke-start-color` / `stroke-end-color` - Use `stroke` attribute on individual elements instead

  **Migration examples:**
  ```html
  <!-- Before -->
  <dc-chart fill-colors="#4CAF50, #2196F3, #FF9800">

  <!-- After: Use built-in palette -->
  <dc-chart palette="category10">

  <!-- After: Use element-level fills -->
  <dc-chart>
    <dc-bar fill="#4CAF50" ...></dc-bar>
    <dc-bar fill="#2196F3" ...></dc-bar>
  </dc-chart>

  <!-- Before -->
  <dc-funnel-chart start-color="#3498db" end-color="#e74c3c">

  <!-- After: Use sequential palette -->
  <dc-funnel-chart palette="blue">

  <!-- After: Use custom palette -->
  <dc-palette id="my-gradient">
    <dc-fill fill="#3498db"></dc-fill>
    <dc-fill fill="#8e44ad"></dc-fill>
    <dc-fill fill="#e74c3c"></dc-fill>
  </dc-palette>
  <dc-funnel-chart palette="my-gradient">
  ```

### Fixed

- **dc-fill Custom Element Registration** - The `<dc-fill>` element was not being registered due to tree-shaking removing the module (only type-only imports existed). Added side-effect import in library entry point to ensure the element is always available.

## [0.1.0] - Initial Development — never published

- Project setup with Vite, Lit, and TypeScript
- Basic component architecture established
