# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Friends who speak Indonesian (and, since the English UI, anyone else) and play casually, face to face, on one shared laptop or tablet. They take turns on the same screen (hot-seat).

## Product Purpose

Catur Pusaka is standard chess plus RPG-style skills. Each piece type has one active skill, and using it costs energy and starts a cooldown. A player earns 1 energy per turn and gets one skill use per turn. Success means two friends finish a match that feels like chess but has tactical surprises plain chess doesn't have.

## Positioning

The skill layer sits on top of the full standard rules: legal-move checking, check and checkmate, stalemate, castling, en passant, promotion and insufficient material. So every skill becomes a resource decision the player weighs against an ordinary chess move.

## Operating Context

- Two players share one device and alternate turns. Each side gets a clock of 3, 5 or 10 minutes, or no clock (chosen before the game; in online play the room creator chooses).
- Players can undo, resign, agree to a draw or restart. The game auto-saves in the browser (localStorage) and resumes after a reload.
- Sound effects (moves, captures, skills, buffs, check, game end) and gamelan background music, both synthesized in the browser with Web Audio (no audio files). Each can be switched off; the choice is remembered.
- A "Cara main" panel explains the rules and lists every skill.

## Capabilities and Constraints

- Skills (energy cost / cooldown) were rebalanced by the user on 2026-11-29. They change only when the user asks, never as a side effect of design work: Pawn Serbu 2/3, Knight Terjang 4/5, Bishop Sinar Pusaka 4/5 (max 3 squares), Rook Lembu Sekilan 4/5, Queen Amuk 7/8, King Restu Raja 3/5. Max energy is 10 and each side starts with 3.
- Balance rules: skills that destroy pieces (Terjang, Sinar Pusaka, Amuk) can only hit minor pieces (pawn, knight, bishop). The only buff is `invincible`. An invincible piece can't be captured or targeted by a skill, and it loses its immunity as soon as it moves. Restu Raja can't target the King.
- Modes: two players on one device, against a bot (the player picks white, black or random, and Mudah/Normal/Sulit), and online (peer-to-peer WebRTC through PeerJS's free public server, with a 6-character room code; the room creator picks white, black or random, and each online player sees the board from their own side). If the connection drops mid-game, the guest reconnects to the same room automatically for about a minute; clocks pause meanwhile and the host's state wins.
- Online play must stay free: no paid server, and no server running on the developer's laptop. The app builds to a static site and can be hosted on a free static host.
- Skills can't destroy a king. A skill that leaves your own king in check isn't allowed.
- Pieces are a custom SVG set (`components/PieceIcon.tsx`).

## Brand Commitments

- Name: **Catur Pusaka** (renamed from "Chess RPG" on 2026-12-12; briefly "Catur Sakti" the same day). Theme: an Indonesian (Javanese) kingdom; *pusaka* = royal heirloom with supernatural power, with "Chess RPG" as the genre subtitle. Technical identifiers (package name, localStorage keys, PeerJS room prefix) keep `chess-rpg`/`skillChess` so saves and online rooms stay compatible.
- All on-screen text and the move log exist in **Indonesian and English**. The default follows the browser language (Indonesian browsers get Indonesian, everyone else English), and the player can switch at any time; the choice is remembered. Indonesian stays the primary language.

## Evidence on Hand

- Sounds and music are synthesized in `lib/audio.ts` (slendro tuning, bonang/saron/kenong/gong timbres).
- There are no screenshots, testimonials or user data. Don't make any up.

## Product Principles

1. It has to stay chess: skills add choices, but the standard rules are never broken.
2. Skill balance is game design, not presentation. No skill may remove a rook or queen without risk. Visual or UI changes don't touch it.
3. Two people at one device: state, turn and energy must be readable from either side of the table at a glance.
4. Touch screens are a first-class target, with comfortable tapping on tablets and phones.

## Accessibility & Inclusion

Must play well on mobile and tablet touch screens as well as desktop.

## Naming (2026-12-12)

Skills and Indonesian piece names were renamed to the kingdom theme by the user; costs and cooldowns did not change. Skills: Charge → Serbu, Leap Strike → Terjang, Holy Beam → Sinar Pusaka, Fortress → Lembu Sekilan, Royal Fury → Amuk, Blessing → Restu Raja (same names in both languages). Indonesian piece names: Pion → Prajurit, Gajah → Resi, Ratu → Patih; Raja, Kuda, Benteng unchanged. The English UI keeps standard chess piece names.
