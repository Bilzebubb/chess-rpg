---
name: Catur Pusaka
description: Chess with RPG skills, set in a lacquered-teak gamelan pendopo.
colors:
  pendopo: "#1e110b"
  teak: "#2b1810"
  teak-2: "#3a2418"
  teak-3: "#4a3022"
  rancak: "#7a1c12"
  rancak-2: "#922417"
  prada: "#c99a2e"
  prada-2: "#e2b850"
  prada-pale: "#f3d68a"
  bronze: "#9c6b30"
  ivory: "#f1e6cf"
  ivory-2: "#d8c7a8"
  ebony: "#1a0f0a"
  piece-ivory: "#fff8ea"
  sq-light: "#e6c58e"
  sq-dark: "#8a5a33"
  danger: "#e0563f"
typography:
  display:
    fontFamily: "Marcellus, serif"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1
  headline:
    fontFamily: "Marcellus, serif"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1.25
  title:
    fontFamily: "Marcellus, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.25
  numeral:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    fontFeature: "tnum"
  coordinate:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 700
rounded:
  none: "0px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "10px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  gutter: "32px"
components:
  button-primary:
    backgroundColor: "{colors.prada}"
    textColor: "{colors.teak}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.prada-2}"
  button-primary-disabled:
    backgroundColor: "{colors.teak-3}"
    textColor: "{colors.ivory-2}"
  button-secondary:
    backgroundColor: "{colors.teak}"
    textColor: "{colors.ivory}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  button-cinnabar:
    backgroundColor: "{colors.rancak}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-cinnabar-hover:
    backgroundColor: "{colors.rancak-2}"
  mode-toggle:
    backgroundColor: "{colors.teak}"
    textColor: "{colors.ivory-2}"
    rounded: "{rounded.none}"
    height: "44px"
  mode-toggle-active:
    backgroundColor: "{colors.rancak}"
    textColor: "{colors.ivory}"
  input-code:
    backgroundColor: "{colors.teak}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  panel-wood:
    backgroundColor: "{colors.teak-2}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.none}"
    padding: "16px"
  player-bar:
    backgroundColor: "{colors.rancak}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  player-bar-active:
    backgroundColor: "{colors.rancak-2}"
  clock:
    backgroundColor: "{colors.teak}"
    textColor: "{colors.ivory}"
    typography: "{typography.numeral}"
    rounded: "{rounded.none}"
    padding: "4px 10px"
  pencon:
    backgroundColor: "{colors.teak-3}"
    rounded: "{rounded.full}"
  badge-check:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.ebony}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "2px 8px"
---

# Design System: Catur Pusaka

## Overview

**Creative North Star: "Rancakan Gamelan"**

The board sits at the centre of a gamelan pendopo. Every surface is lacquered teak; the player shells are the cinnabar red of a bonang rack (rancakan); carving lines, coordinates and the one primary action are gold leaf (prada); borders are forged bronze; text is ivory. Energy is not a bar but a row of ten bronze bonang kettles (pencon) that light up and go dark in sequence.

The world is dense and operational: one screen, two players, everything readable at a glance across a shared laptop or tablet. Depth comes from carved double frames and solid material contrast, never from translucency. Corners are square everywhere except the round things a gamelan actually has: kettles, gong ripples, the player token, legal-move dots. State is shown by form (rings, frames, notches, dashes), not by fading.

The world explicitly replaces a dark-slate, translucent-glass, blue-and-purple-gradient look. No glass, no glow, no neon gradients.

**Key Characteristics:**
- Lacquered teak ground with cinnabar player shells and gold-leaf carving lines.
- Two inks only for the sides: ivory and ebony.
- Square corners; round only for gamelan objects and move markers.
- Double gold carved frame on the board, player bars, turn bar and dialogs.
- Energy rendered as ten bronze pencon kettles that dim in sequence.
- State by form, not fade.

## Colors

A warm, low-key wood palette with one hot red and one metallic gold; every color names a material in the pendopo.

### Primary
- **Prada Gold** (prada): gold leaf. The single primary action per context (Gunakan Skill, Main lagi, Buat Room), carved frame lines, board coordinates, legal-move dots and capture rings, the battle-log heading, focus-ring family. **Bright Prada** (prada-2) is its hover only. **Pale Prada** (prada-pale) carries display headings on wood panels, the selected-square inset ring, the invincible frame, the cooldown numeral, gong ripples and the global focus outline.

### Secondary
- **Rancakan Cinnabar** (rancak): the lacquered red of the bonang rack. Player bars, the turn bar, the active mode toggle and the Gabung button. **Lit Cinnabar** (rancak-2) marks the active player's bar, cinnabar hover, and the dashed skill-target ring.

### Tertiary
- **Forged Bronze** (bronze): borders of panels, the board edge, clocks, promotion tiles and the cooldown notch; log turn numbers; hover border on secondary buttons; scrollbar thumb.

### Neutral
- **Pendopo Floor** (pendopo): page ground and the scrim behind board overlays (at 80-85%).
- **Dark Teak** (teak): board frame, clocks, secondary buttons, inputs, battle log.
- **Teak Panel** (teak-2): raised wood panels (start menu, skill panel, dialogs).
- **Dull Teak** (teak-3): dividers, quiet borders, unlit kettles, disabled primary button.
- **Ivory** (ivory): primary text on every dark surface; white player token.
- **Aged Ivory** (ivory-2): secondary text, captions, table headers.
- **Ebony** (ebony): black player token and black piece fill; piece drop-shadow tint.
- **Piece Ivory** (piece-ivory): fill of white pieces only, a brighter ivory so white pieces read on the light jackfruit square.
- **Jackfruit Square** (sq-light) / **Teak Square** (sq-dark): the board's two square woods. Jackfruit also outlines black pieces and fills promotion tiles.
- **Alarm Cinnabar** (danger): king-in-check square, "Skak" badge (ebony text on danger, about 5:1), low-time clock (60s or less), online errors. Text set directly on danger is ebony, never ivory (ivory on danger is about 3.6:1).

### Named Rules
**The Two Inks Rule.** Sides are ivory and ebony, nothing else. Pieces are piece-ivory with a teak outline or ebony with a jackfruit outline; the player token is a gold-ringed ivory or ebony disc.

**The One Gold Button Rule.** Each panel or dialog holds at most one solid prada button. Everything else is a teak button with a bronze-on-hover border, or a cinnabar button.

**The Material Rule.** Every color is a material: wood, lacquer, gold leaf, bronze, ivory. No hue enters that does not name a pendopo material; danger is the only signal color.

## Typography

**Display Font:** Marcellus (with serif)
**Body Font:** Figtree (with system-ui, sans-serif)

**Character:** Marcellus is a carved-inscription capital face, used only for names and headings like lettering cut into a rack. Figtree does every working job: buttons, numbers, tables, prose.

### Hierarchy
- **Display** (Marcellus 400, 3rem, 1): end-of-match result title only, in pale prada.
- **Headline** (Marcellus 400, 1.5-1.875rem responsive, 1.25): turn bar title, selected skill name.
- **Title** (Marcellus 400, 1.25-1.5rem, 1): player names, panel headings (Daftar Skill, Catatan Laga), app name at 1.875rem.
- **Body** (Figtree 400, 1rem, 1.625): skill description at every size, capped at 60ch.
- **Label** (Figtree 600-700, 0.875rem): buttons, table cells, log entries, captions (0.75rem for player sub-labels).
- **Numeral** (Figtree 700, 1.25-1.5rem, tabular): clocks, energy cost, cooldown; tabular figures wherever numbers change.
- **Coordinate** (Figtree 700, 0.7rem): a-h / 1-8 in prada on the board frame; the cooldown notch numeral uses the same step. It is the smallest size in the system.

### Named Rules
**The Inscription Rule.** Marcellus is only ever set at 400 weight and only for names and headings; it never sets buttons, numbers or body text.

**The Counting Rule.** Every changing number (clock, move count, energy, cooldown, log turn) uses tabular figures.

## Layout

One grid, one source order. DOM order is reading order at every size: app header (title, mode and move count, Menu button), board stack (opponent's bar, board, your bar), skill panel, turn bar, battle log. On mobile that is the single column as written, so play controls sit right under the board.

Three device layouts, one source order:
- **Phone (< 640px):** one column, the board as wide as the screen; on narrow screens the ten kettles drop to their own row under the player name so each pencon stays large. Phones held landscape with a short screen (touch, height ≤ 500px) get a full-screen "Putar HP-mu ke posisi tegak" notice instead of a board with sub-30px squares.
- **Tablet portrait (640–1023px):** two columns below a full-width header and board stack; the board stack is capped at `max(22rem, 100dvh − 30rem)` so the skill panel's gold button stays in the first screen, and the skill panel and turn bar sit side by side under it; the log spans both columns.
- **Laptop and desktop (≥ 1024px, tablet landscape included):** the board stack sits in column 1 at `clamp(26rem, 100dvh − 12.5rem, 56rem)` wide, so the board and both player bars always fit one screen height and grow on tall monitors; the right column (min 20rem) reads header, skill panel, turn bar, battle log. Container max 88rem, row gap 16px (12px on mobile), column gutter 32px, page padding 24px from sm (12px on mobile).
The bottom side is the viewer's own: White in Berdua and Lawan Bot; in Online, the colour you hold (Black flips the board, its coordinates and the two player bars). The start menu's Online panel offers a three-way colour choice (Putih / Hitam / Acak) as segmented radio tiles: selected = cinnabar with prada border, others teak.

### Named Rules
**The Source Order Rule.** Desktop moves things by grid placement (column and row start, row span), never by `order` or `display: contents`. What a screen reader or keyboard meets first is what a phone shows first.

Spacing rhythm: 8 / 10 / 12 / 16 / 20px. Panel padding is 12-16px on mobile and 16-20px from sm; the board column stacks at 10px. Touch targets are at least 44px; the primary skill button is 48px.

## Elevation & Depth

Depth is carved, not lifted. Panels sit flat on the pendopo floor and separate by wood tone (pendopo, teak, teak-2) and by frames. The signature depth device is the carved double frame: a 2px prada border, then a 3px inset teak gap, then a 1px inset prada line at 45% alpha. Overlays use an opaque-ish pendopo scrim (80-85%), never blur.

### Shadow Vocabulary
- **Carved frame** (`border: 2px solid prada; box-shadow: inset 0 0 0 3px teak, inset 0 0 0 4px rgb(201 154 46 / 0.45)`): board, player bars, turn bar, result and promotion dialogs.
- **Piece contact** (`drop-shadow(0 2px 1.5px rgb(26 15 10 / 0.45))`): pieces on squares.
- **Move dot contact** (`0 1px 2px rgb(26 15 10 / 0.5)`): legal-move dot.
- **Lit kettle** (`0 2px 4px rgb(0 0 0 / 0.45)`): a lit pencon.
- **Selected square** (`inset 0 0 0 4px prada-pale`): the selected square; a ring, not a shadow.

### Named Rules
**The No Glass Rule.** No backdrop blur, no translucent panels, no outer glows. Shadows are small contact shadows under physical objects (pieces, dots, kettles) only.

## Shapes

Square corners (0px) on every panel, button, input, clock, badge and square. Round (9999px) is reserved for gamelan objects and markers: pencon kettles with their central knob, the gong ripple, the player token, the legal-move dot, the capture ring and the skill-target ring. Borders are 2px throughout; frames double up rather than thicken.

## Components

### Buttons
Solid, square, material.
- **Shape:** square corners (0px).
- **Primary:** prada with teak bold label; 48px tall full-width for the skill cast, 44px elsewhere. Hover to prada-2; active nudges down 1px. Disabled becomes teak-3 with aged-ivory text and states the reason as the label ("Butuh 4 energi, kamu punya 2").
- **Secondary:** dark teak with a 2px dull-teak border and ivory semibold label plus an 18px line icon; hover turns the border bronze. Disabled keeps full opacity, fades only the text.
- **Cinnabar:** rancak with a 2px prada border and ivory label (Gabung); hover rancak-2.
- **Text link:** aged ivory, underlined at 4px offset, hover ivory (Keluar dari room).

### Chips
- **Mode toggle:** three equal 44px segments with icon and label. Off: teak, dull-teak border, aged-ivory text, bronze border on hover. On: rancak with prada border and ivory text.
- **Skak badge:** danger fill, ebony bold 0.875rem sans, square, 2px 8px padding, set inline after the turn title.

### Cards / Containers
- **Start menu:** the screen before the board. One centred teak-2 panel in the carved double frame (max 32rem): an ivory and an ebony king, the Marcellus "Catur Pusaka" title with a small prada "Chess RPG" subtitle in spaced capitals, a one-line tagline, the language and sound toggles, then at most one gold button ("Lanjutkan laga" when a saved game exists, or "Buat Room" inside the Online panel) and the modes as full-width teak rows (prada icon, bold label, ivory-2 note) with a prada border on hover. Online joins and hosts inside the menu; the game starts when the room connects. The clock and the bot are paused while the menu is open.
- **Last-move trail:** the from-square takes a prada tint at 25%, the to-square at 45% (also for skills, where the to-square is the target). The piece that travelled slides from its origin in 0.32s on the expo-out curve; reduced motion disables it.
- **Request prompt (online consent):** inside the turn bar (or the end overlay for "main lagi"), a teak strip with a 2px prada border: the question in bold ivory, a gold "Setuju" and a teak "Tolak". While waiting for the opponent, the strip holds a single ivory-2 line.
- **Confirmations (menyerah, leaving an online game):** inline strips with a 2px danger border and a danger-filled action button in ebony text ("Ya, menyerah", "Ya, keluar") next to a teak "Batal"; never a modal.
- **In-game menu:** the header's Menu button toggles an inline teak-2 panel (Lanjutkan main, Ajukan undo ke lawan online, Keluar ke menu utama); it never leaves the game by itself.
- **Wood panel:** teak-2 with a 2px bronze border, padding 12-20px (skill panel).
- **Log panel:** teak with a 2px dull-teak border; newest entry ivory semibold, older ones aged ivory, turn numbers bronze.
- **Framed panel:** carved double frame on teak (board), rancak (bars) or teak-2 (dialogs).

### Inputs / Fields
- **Style:** teak, 2px dull-teak border, 44px, bold ivory with 0.2em tracking for room codes; placeholder at normal tracking.
- **Focus:** border goes prada; the global focus ring is a 3px pale-prada outline at 2px offset.

### Player Bar (signature)
Rancak with the carved frame. Gold-ringed ivory or ebony token, Marcellus name, a caption (tag or "Sedang jalan"), ten pencon kettles, and a teak clock with bronze border that turns danger below 60s. The active bar lightens to rancak-2, takes a 3px ivory outline at 2px offset, and rings a gong ripple (pale-prada circle from 0.4x to 5x over 1.1s).

### Pencon Kettle (signature)
A round bronze dome with a central knob at 34% width. Unlit: dull teak radial dome with a dark knob. Lit: polished gold radial dome, pale knob, small contact shadow. On a cast the spent kettles go dark from the right, 45ms apart, 0.4s each. It is exposed as a meter.

### Board
Teak with carved frame, prada coordinates on the left and bottom edge, 2px bronze edge around the jackfruit and teak squares. States by form: selected = 4px pale-prada inset ring; legal move = solid prada dot (28%); capture = 5px prada ring; skill target = dashed lit-cinnabar ring over a pale-prada wash; invincible = double gold square frame; cooldown = teak notch in the top-right corner with bronze edges and a pale-prada 0.7rem number; king in check = danger square. Pieces land with a 0.28s settle.

### Piece Set
Authored SVGs on a 45x45 viewBox, 1.5px round-joined outline, one inner detail line per piece so shapes read at small size. Two inks only (see The Two Inks Rule).

## Do's and Don'ts

### Do:
- **Do** frame the board, player bars, turn bar and dialogs with the carved double frame (2px prada, inset teak, inset 45% prada line).
- **Do** keep Black's bar above the board and White's below at every breakpoint.
- **Do** keep DOM order equal to reading order; place desktop columns with grid column and row starts, not `order`.
- **Do** show state by form: rings, dots, dashed rings, double frames, notches. Keep fades for disabled text only.
- **Do** use one solid prada button per panel; the disabled state names the reason.
- **Do** set every changing number in tabular Figtree.
- **Do** keep pendopo motion physical and short (expo-out, cubic-bezier(0.16, 1, 0.3, 1)) and switch it all off under reduced motion.

### Don't:
- **Don't** use glass, backdrop blur, translucent panels, outer glows or blue/purple gradients.
- **Don't** round panels, buttons or inputs; rounding is for kettles, ripples, tokens and move markers.
- **Don't** introduce a third ink for pieces or player tokens.
- **Don't** set buttons, numbers or body copy in Marcellus.
- **Don't** add hues that do not name a pendopo material; danger is the only signal color.
