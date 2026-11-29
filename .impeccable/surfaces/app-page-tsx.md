---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["components/ChessBoard.tsx","components/PlayerEnergy.tsx","components/SkillPanel.tsx","components/StartMenu.tsx"]
---

# Game screen (app/page.tsx)

Scope: the single game screen (start menu before the board; then board, player bars, skill panel, battle log, end and promotion overlays). Visitor mode: Operate. Two friends playing on one laptop/tablet, or against the bot/online. Task: read whose turn it is, energy, clocks and state at a glance; select, move and cast skills; finish the match.

## Direction contract

THESIS: The chessboard sits at the centre of a gamelan pendopo; each player's energy sounds like a row of bonang. It refuses the dark-fantasy neon-glass default (purple gradients, glowing edges).

OWN-WORLD: Lacquered teak (#2B1810 ground, #3A2418 panels), rancakan cinnabar red (#7A1C12) for the player shells, gold prada (#C99A2E) for carving lines and the primary action, forged bronze (#9C6B30) for borders, ivory text (#F1E6CF). Pieces in two inks only: ivory and ebony. Marcellus (carved-inscription display) + Figtree (UI). Sharp corners, double gold frame lines, no glass, no glow.

STORY: Players see whose turn it is, how many kettles each side has struck, and what the selected piece's skill does. They cast it with one gold button and the kettles go dark.

FIRST VIEWPORT: The board on the left (≈700px desktop, full width on mobile), framed in teak with a–h/1–8 coordinates on the frame. The opponent's red bar above the board, yours below (White in Berdua/Bot; your online colour, Black flipping the board): name, 10 bonang kettles, clock. On the right, in DOM and reading order: header (title, mode and move count, Menu button), skill panel with the gold "Gunakan Skill" button, turn bar (title + Undo/Seri/Menyerah), battle log. Mode is chosen on a start menu before the board (Lanjutkan laga / Berdua / Lawan Bot / Online). Mobile: the same order in one column (header, board stack, skill, turn, log), so the skill button stays in the first viewport after a piece is selected; desktop places the board stack in the left column by grid placement, never `order`.

FORM: Rancakan Gamelan, candidate 7 of 7 on the ordered list; seed:56ef071472f8b270. Signature move: energy as bonang pencon. Lit kettles are polished bronze with a knob, empty ones are dull teak; on a skill cast the spent kettles go dark in sequence, and the turn change rings a gong ripple on the active player's bar. Raises: two inks for sides (Ikeda); one spacing rhythm shared by all panels (design annual; the earlier "panels aligned to board units" promise was withdrawn after the finish review because the right column stacks content of varying height); visible coordinates on the frame (Crouwel); hard halves, Black above / White below (j-card); state by form, not fade: selected = gold inset ring, legal move = gold dot / capture ring, invincible = double gold square frame, cooldown = notch badge (acetate).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
