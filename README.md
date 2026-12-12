# Catur Pusaka

*Chess RPG.* A *pusaka* is a royal heirloom believed to hold supernatural power, like a sacred kris. Here every piece carries one, set in the world of a Javanese kingdom with gamelan music.

Full chess with standard rules, plus one skill for every piece type. Skills cost energy, so every turn you choose: a normal chess move, or a skill.

Play **two players** on one device, **against a bot**, or **online** with a friend using a room code. The interface is available in **English and Indonesian**.

## How to play

- All chess rules apply: check, checkmate, stalemate, castling, en passant, promotion.
- Each player starts with 3 energy and gains +1 at the start of their turn (max 10). Energy is shown as a row of bonang kettles.
- On your turn you make one move **or** use one skill. Using a skill puts that piece on cooldown.
- Clock: 3, 5 or 10 minutes per player, or no clock.

| Piece (Indonesian UI name) | Skill | Energy | Cooldown | Effect |
|---|---|---|---|---|
| Prajurit (pawn) | Serbu | 2 | 3 | Instantly advance 2 squares forward. |
| Kuda (knight) | Terjang | 4 | 5 | Destroy 1 enemy minor piece in an L pattern without moving. |
| Resi (bishop) | Sinar Pusaka | 4 | 5 | Fire diagonally up to 3 squares, destroying the first enemy minor piece. |
| Benteng (rook) | Lembu Sekilan | 4 | 5 | Invincible for 2 enemy turns; ends if the rook moves. |
| Patih (queen) | Amuk | 7 | 8 | Destroy every enemy minor piece around the queen. |
| Raja (king) | Restu Raja | 3 | 5 | Make 1 allied piece (not the king) invincible for 1 enemy turn; ends if it moves. |

In the Indonesian interface the pieces use court titles (Prajurit, Resi, Patih); the English interface uses standard chess names. Skill names are the same in both.

Balance rules: destroying skills only hit **minor pieces** (pawn, knight, bishop), invincible pieces can't be targeted, and a skill may never leave your own king in check.

The game is drawn by stalemate, insufficient material, threefold repetition, the 50-move rule, or agreement. Running out of time loses, unless the opponent can't possibly checkmate.

## Modes

- **Two players**: hot-seat on one device. The game auto-saves in the browser and resumes after a reload.
- **vs Bot**: pick your colour (white, black or random) and the difficulty (Easy, Normal, Hard).
- **Online**: peer-to-peer (WebRTC) through the free public [PeerJS](https://peerjs.com/) server, which only introduces the two players. The room creator picks their colour and the clock. The board is always shown from your side. Draw, rematch and undo need your opponent's consent. If the connection drops, the guest reconnects to the same room automatically for about a minute while the clocks pause. On some strict networks (mobile carriers, offices) the connection can fail because there is no TURN server.

## Sound

All sound effects and the gamelan background music are synthesized in the browser with the Web Audio API (slendro tuning, bonang/saron/kenong/gong timbres), so there are no audio files. Effects and music can be switched off separately.

## Development

```bash
npm install
npm run dev                    # http://localhost:3000
npm run lint
npm run build                  # production build, also the type check
npx tsx scripts/selfcheck.ts   # checks the core rules, the bot and translations
```

Built with Next.js 16, React 19, TypeScript and Tailwind CSS v4. The build is fully static, so it can be hosted for free, for example on Vercel. On hosts other than Vercel, set `SITE_URL` (your site's address) at build time so link previews use the right URL.

UI text lives in `lib/i18n.ts` (one dictionary per language). Project docs: [PRODUCT.md](PRODUCT.md) (goals and constraints), [DESIGN.md](DESIGN.md) (the "Rancakan Gamelan" design system), [CLAUDE.md](CLAUDE.md) (architecture guide).

## Credits

- Fonts [Marcellus](https://fonts.google.com/specimen/Marcellus) and [Figtree](https://fonts.google.com/specimen/Figtree), SIL Open Font License 1.1.
- Chess pieces drawn specifically for this project (SVG).
