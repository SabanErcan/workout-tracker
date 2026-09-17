---
version: 1
slug: "app-shell"
primary_target: "app-shell"
related_targets: []
---

## Direction contract

THESIS: Weight IS color. The app borrows the bumper-plate color code every lifter already reads at a glance (red=25kg, blue=20kg, yellow=15kg, green=10kg, white=5kg) and makes it the app's entire data language, refusing the category default of a single neutral accent color scattered over gray cards.

OWN-WORLD: Ground is matte rubber-black (#0B0B0D-ish, near-black with a faint warm undertone like gym flooring, not pure OLED black). Five named plate-color roles carry real meaning, never decoration: plate-red #E53E3E (25kg / primary gym), plate-blue #2B6CB0 (20kg / gym 2), plate-yellow #ECC94B (15kg / gym 3), plate-green #38A169 (10kg / gym 4), plate-white #E8E6E1 (5kg / neutral/misc). Each gym profile owns one plate color as its identity chip, worn consistently everywhere that gym's data appears. UI chrome (cards, nav, borders) stays near-black/graphite; color only appears where it carries a real value (a weight, a gym, an active state). Type: Barlow Condensed (or Oswald if unavailable) for every numeral display — weights, timers, set counts — set in heavy weight, echoing a plate's stamped kg number; Inter for body copy, labels, and UI chrome text. Corners are small-radius, slightly industrial (not soft consumer-app pill shapes) — plate edges are round but everything else is a machined rectangle. Circular plate motifs (rings, not filled discs, to avoid looking like generic dots) mark data points: exercise icons sit inside a plate-ring, gym badges are plate-rings, the rest-timer is a large plate-ring countdown.

STORY: The lifter opens the app mid-set, glances once, and knows instantly which gym's weight they're on and how heavy it is, because the color already told them before they read a digit. Logging a set is a single confident tap on a big plate-colored button; browsing history reads like scanning a rack of loaded plates, heaviest information first.

FIRST VIEWPORT (exercise tracker / home): near-black ground; top bar shows the active gym as a colored plate-ring badge with the gym name; muscle-group grid below uses plate-ring icons (from the existing MuscleIllustration set, recolored into the ring language) sized for a thumb; the primary "log a set" action is a large plate-colored circular button, bottom-reachable, weight number in massive Barlow Condensed digits inside it. No gradients, no glassmorphism, no generic rounded-card-on-gray-800 pattern.

FORM: Bumper-plate color system, IMPECCABLE'S PICK (candidate 1 of 7 on my grounded list; assigned index was 4, "barbell rail timeline" — declined in favor of the pick because plate color maps directly onto the product's core differentiator, per-gym weight identity). Seed key: 25704139. Raise donated from declined challenger operate-b-struck-cathode-gauze: in GymComparison, the active gym's weight is struck forward at full plate-color opacity while other gyms' weights for the same exercise sit as dim desaturated "ghost" plates behind it, rather than a plain table.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
