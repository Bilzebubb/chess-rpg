# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also the type check; there is no separate `tsc` script). Output is fully static.
- `npm run lint` — ESLint (flat config, `eslint-config-next`, includes the React Compiler rules: no ref writes during render, no use-before-declare)
- `npx tsx scripts/selfcheck.ts` — assert-based self-check of the core rules and the bot. There is no test framework.

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 (via `@tailwindcss/postcss`, no tailwind config file), `lucide-react` icons, `peerjs` for online play. Import alias `@/` maps to the repo root.

## What it is

Chess RPG: standard chess plus per-piece skills paid for with energy. Three modes: local hot-seat (`local`), vs bot (`bot`; the player picks a colour, stored in `myColor`, and a level `easy`/`normal`/`hard`), and online peer-to-peer (`online`; the host picks white, black or random, handshake: the guest sends `ready` once its connection is open, the host replies `hello` with the guest's colour and time limit, and both enter the board only then; never set a provisional colour, a late event would overwrite it). In bot and online play the board and player bars are drawn from your own side (your colour at the bottom, via `flipped` in `ChessBoard`); the board data itself is never flipped. UI text and code comments are in Indonesian; keep new user-facing strings in Indonesian. See PRODUCT.md for product constraints (skill costs and cooldowns are fixed).

## Architecture

- **`utils/actions.ts` is the rules core.** `applyAction(board, action, turn, energy, lastMove)` validates and applies a move or a skill as a pure function and returns the new board, log lines, sound, energy cost and any pending promotion, or `null` if the action is illegal. Players, the bot and online messages all go through it, so change rules here, not in the hook.
- **`hooks/useChessEngine.ts`** holds React state and turn flow. `perform(action)` calls `applyAction`, saves an undo snapshot, then calls `endTurn` (ticks cooldowns and buffs for the player who just acted, gives the next player +1 energy capped at `MAX_ENERGY`, detects draw/checkmate/stalemate/check). A pawn on the last rank sets `promotionState` and defers `endTurn` to `resolvePromotion`. `isMyTurn` gates input per mode.
- **Move rules** (`utils/chessLogic.ts`): `checkStandardChessMove` is pseudo-legal; `getStrictValidMoves` filters out moves that leave the king in check or capture an invincible piece. `lastMove` is threaded through for en passant.
- **Skills**: definitions in `SKILLS` (`lib/constants.ts`), target validation in `utils/skillValidation.ts`, effects in `applyAction`. Skills that destroy pieces can only hit minor pieces (`isMinorPiece`), invincible pieces can't be targeted and lose their immunity when they move, and a skill that leaves your own king in check is illegal. Buff durations count your own turn (they tick at the end of the owner's turn), so Fortress = 3 and Blessing = 2.
- **Bot** (`utils/bot.ts`): one-ply search over every legal move and skill, scored by material minus the worst immediate loss, plus bonuses for check and checkmate. It runs from an effect in the engine through `botRef`.
- **Online** (`hooks/useOnlineMatch.ts`): WebRTC through PeerJS's free public broker (no server of our own). The room code is the host's peer id minus a prefix. Each side sends its own actions (`move`/`skill`/`promo`/`resign`), and the receiver replays them through `perform(..., fromNetwork=true)`, which re-validates them. Draw, restart and undo need the opponent's consent: `req` → `answer {ok}`; both sides then run the same `applyAgreed` on identical state (undo restores the snapshot before the requester's last move, `undoIndexFor`). While a request is pending, local board clicks are locked so the two states cannot diverge; a colliding or invalid request is auto-rejected. There is no request cancel on purpose (a cancel racing an accept would desync). Network handlers read the latest state through `netRef`. Online games are not saved; the Undo button becomes a read-only history viewer (`viewIndex` over the snapshots, last 50). Clocks run locally on each device.
- **Trail & motion**: `perform` sets `trail` (from/to of the last action, `moved` when a piece actually travelled: moves and pawn Charge). `ChessBoard` tints both squares and slides the moved piece with `.piece-slide` (`--dx/--dy` in square units, orientation-aware); reduced motion turns it off.
- **Persistence**: `local`/`bot` games (plus undo history) are saved to `localStorage` key `skillChessSave` once `turnCount > 1`. Changing the shape of saved state can break existing saves; the loader tolerates missing fields.
- **Visual design**: the "Rancakan Gamelan" world (teak, cinnabar, gold prada, bonang kettles) is documented in DESIGN.md; tokens live in `@theme` in `app/globals.css`. Pieces are the authored SVG set in `components/PieceIcon.tsx` (not Unicode glyphs). Keep DOM order equal to reading order: desktop moves the board via grid placement, never `order`.
- **Metadata & sharing**: `app/icon.svg` is the favicon; `app/opengraph-image.tsx` renders the link preview at build time with the TTF fonts in `assets/fonts/` (`next/og` cannot read WOFF2; keep the OFL license files beside them). `metadataBase` comes from `SITE_URL`, else Vercel's production URL.
- **Draw rules**: besides stalemate and insufficient material, `endTurn` tracks `positions` (keys from `positionKey`, which includes cooldowns, buffs and energy because skills change the legal actions) and `halfmove`; both reset on a capture (any piece count drop, skills included) or a pawn action. Threefold repetition and 100 half-moves draw. A timeout is a draw when the side with time left `cannotMate`.
- **Time control**: `timeLimit` (seconds or `null` = no clock) is chosen per game and saved; `initGame(limit)` takes it.
- **Online reconnect**: `useOnlineMatch` pings every 4 s and treats 12 s of silence as a drop. The host keeps its peer and waits; the guest retries the same room for about a minute and re-sends `ready`. A host already in a game answers with `hello` carrying the full `SyncState`, which the guest adopts (host wins). The guest's board is locked (`synced`) until that `hello`, and clocks pause while not connected. Each move message carries `clock`, the mover's remaining time, to keep clocks aligned.
- **Sound** (`lib/audio.ts`, used via `hooks/useSound.ts`): all sound is synthesized with Web Audio (gamelan timbres in slendro tuning), no files. Background music is a generative 16-beat gongan scheduled ahead on the AudioContext clock. Audio unlocks on the first pointer/key press; settings (`sfx`, `music`) live in localStorage key `skillChessAudio`. Failures are swallowed.
