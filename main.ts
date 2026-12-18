// Owel and the Forged Deck — entry point (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html, no library, no network request).
// This program hands it in: it copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library.
//
// OWEL AND THE FORGED DECK: a night-market card duel. Five named dealers
// (Sari the Lantern Keeper, Bimo the Drum Busker, Ratna the Mask Painter,
// Darto the Kite Mechanic, Madame Lintang the Forged-Deck Queen) guard
// three market stalls. Four artifact suits counter in a cycle (Lantern
// beats Mask, Mask beats Kite, Kite beats Drum, Drum beats Lantern) for
// +2 power; two of a suit in a round combo for +1 each; the featured stall
// grants +1. Every round the dealer announces their intent face-up and the
// player answers with 4 coins. The signature mechanic is deduction: some
// dealer cards are forged, each carrying exactly one visual tell — a
// crooked dashed maker's stamp, a shadow falling the wrong way, garish
// off-hue artwork, or a misspelt suit name. The player inspects a card
// under Owel the owl's magnifier and may call "FAKE!" for 1 coin: right,
// and the card burns and the dealer loses 4 life; wrong, and the player
// loses 2. Owel frames the story and gives hints. Layered night-market
// diorama (string lanterns, ferris wheel, striped stall awnings), big
// readable cards with cost and power badges, visible life totals, title,
// win and loss screens, keyboard play (1-7, Q/W/E, Enter, F, H), and
// 44 artifact cards (eleven per suit) with real abilities; combat abilities
// work for whoever plays the card, dealer included. Synthesized WebAudio
// gamelan soundscape. No network requests; all assets are local.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots
// or one over 256 KiB; more than 993 entries in game/, 48 MiB of game
// files, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
