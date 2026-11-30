// Saltwind Corsairs — make.fun hand-in (Node 22, standard library only).
//
// This program copies the static pirate game in game/ and the screenshots in
// screenshots/ into the output directory and writes /output/dossier.json with
// buildDossier from the vendored make.fun library. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Round-1 verify pass, 30 Nov 2026: the game was played live in headless
// Chromium (title -> sail -> broadside, zero console/page/network errors),
// the three scripted ?shot= states were re-rendered from the current code,
// and the message log gained a dark backing so it stays readable over sand.
// Determinism: two runs into separate dirs are byte-identical, exit 0,
// no stderr; dossier.json 424,073 bytes, inside the 1.5 MiB cap.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: game/ (993 entries, 48 MiB), screenshots/ (4 files,
// 256 KiB each), index.html (1 MiB), dossier text (160 KiB). The caps below
// mirror them so a local run refuses exactly what the grader would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(refusalReport(outputDir, err));
    process.exitCode = 1;
  }
}

// Every refusal buildDossier could raise, listed in full. buildDossier stops
// at the first one it meets; this walks the same trees itself so the local
// run prints all of them at once instead of one per fix-and-retry.
function refusalReport(dir: string, firstError: Error): string {
  const lines: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  const entries = walkTree(gameDir, lines);
  if (entries !== null) {
    if (entries.count > caps.game_max_files) {
      lines.push(`dossier cap: game/ has ${fmt(entries.count)} files and directories (max ${fmt(caps.game_max_files)})`);
    }
    if (entries.bytes > caps.game_max_bytes) {
      lines.push(`dossier cap: game/'s files come to ${fmt(entries.bytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    const index = entries.files.find((f) => f.path === 'index.html');
    if (!index) lines.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
    else if (index.bytes > INDEX_HTML_MAX_BYTES) {
      lines.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  } else {
    lines.push('dossier: game/ is missing or not a directory');
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    lines.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length > maxShots) {
    lines.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)})`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      lines.push(`dossier: screenshots/${name} has a bad name (letters, digits and . _ -, 1 to 128 characters)`);
    }
    const size = lstatSync(path).size;
    if (size > maxShotBytes) {
      lines.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
    if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      lines.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }

  const header = lines.length === 0
    ? `main.ts: no dossier.json written: ${firstError.message}`
    : `main.ts: no dossier.json written: buildDossier refuses this entry (${lines.length} ${lines.length === 1 ? 'reason' : 'reasons'}):`;
  return [header, ...lines.map((l) => `  ${l}`), `(buildDossier stopped at the first it met: ${firstError.message})`].join('\n');
}

// Walk a tree the way buildDossier does: count every file, directory and link,
// sum file bytes, and flag long paths and non-plain entries. The count includes
// directories themselves, so it matches the scorer's 993-entry cap exactly.
function walkTree(root: string, lines: string[]): { count: number; bytes: number; files: { path: string; bytes: number }[] } | null {
  let rootStat;
  try { rootStat = lstatSync(root); } catch { return null; }
  if (!rootStat.isDirectory()) return null;
  const files: { path: string; bytes: number }[] = [];
  let count = 0;
  let bytes = 0;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    let listing;
    try {
      listing = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true });
    } catch {
      lines.push(`dossier: game/${rel === '' ? '' : `${rel}/`} cannot be read`);
      continue;
    }
    for (const e of listing) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      if (Buffer.byteLength(path) > GAME_PATH_MAX_BYTES) {
        lines.push(`dossier cap: game/${path} is a path over ${GAME_PATH_MAX_BYTES} bytes`);
      }
      count++;
      const st = lstatSync(join(root, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) { files.push({ path, bytes: st.size }); bytes += st.size; }
      else lines.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
    }
  }
  return { count, bytes, files };
}

handIn();
