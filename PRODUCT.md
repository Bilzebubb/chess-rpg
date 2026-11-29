# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Friends who speak Indonesian and play casually, face to face, on one shared laptop or tablet. They take turns on the same screen (hot-seat).

## Product Purpose

Chess RPG is standard chess plus RPG-style skills. Each piece type has one active skill, and using it costs energy and starts a cooldown. A player earns 1 energy per turn and gets one skill use per turn. Success means two friends finish a match that feels like chess but has tactical surprises plain chess doesn't have.

## Positioning

The skill layer sits on top of the full standard rules: legal-move checking, check and checkmate, stalemate, castling, en passant, promotion and insufficient material. So every skill becomes a resource decision the player weighs against an ordinary chess move.

## Operating Context

- Two players share one device and alternate turns. Each side gets a 10-minute clock.
- Players can undo, resign, agree to a draw or restart. The game auto-saves in the browser (localStorage) and resumes after a reload.
- Sound effects play on moves, captures, skills, buffs and errors.

## Capabilities and Constraints

- Skills (energy cost / cooldown) were rebalanced by the user on 2026-11-29. They change only when the user asks, never as a side effect of design work: Pawn Charge 2/3, Knight Leap Strike 4/5, Bishop Holy Beam 4/5 (max 3 squares), Rook Fortress 4/5, Queen Royal Fury 7/8, King Blessing 3/5. Max energy is 10 and each side starts with 3.
- Balance rules: skills that destroy pieces (Leap Strike, Holy Beam, Royal Fury) can only hit minor pieces (pawn, knight, bishop). The only buff is `invincible`. An invincible piece can't be captured or targeted by a skill, and it loses its immunity as soon as it moves. Blessing can't target the King.
- Modes: two players on one device, against a bot (the bot plays black), and online (peer-to-peer WebRTC through PeerJS's free public server, with a 6-character room code; the room creator picks white, black or random, and each online player sees the board from their own side).
- Online play must stay free: no paid server, and no server running on the developer's laptop. The app builds to a static site and can be hosted on a free static host.
- Skills can't destroy a king. A skill that leaves your own king in check isn't allowed.
- Open: the visual form of the pieces. They are currently Unicode glyphs and can be replaced with custom art.

## Brand Commitments

- Name: Chess RPG.
- All on-screen text and the move log stay in **Indonesian**.

## Evidence on Hand

- Sound effects in `public/sounds/` (move1–4, attack, death, error, levelup, skill). The capture sound uses `attack.mp3`, and the buff sound uses `levelup.mp3`.
- There are no screenshots, testimonials or user data. Don't make any up.

## Product Principles

1. It has to stay chess: skills add choices, but the standard rules are never broken.
2. Skill balance is game design, not presentation. No skill may remove a rook or queen without risk. Visual or UI changes don't touch it.
3. Two people at one device: state, turn and energy must be readable from either side of the table at a glance.
4. Touch screens are a first-class target, with comfortable tapping on tablets and phones.

## Accessibility & Inclusion

Must play well on mobile and tablet touch screens as well as desktop.
