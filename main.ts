import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
void DOSSIER_MAX_BYTES; void DOSSIER_MAX_IMAGES; void GAME_PATH_MAX_BYTES; void INDEX_HTML_MAX_BYTES;
mkdirSync(output, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const source = join(here, name);
  if (!existsSync(source)) throw new Error('Missing required ' + name + '/ beside main.ts');
  cpSync(source, join(output, name), { recursive: true, force: true });
}
try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (error instanceof DossierError) {
    for (const refusal of String(error.message).split('\n')) if (refusal.trim()) console.error(refusal);
    process.exitCode = 1;
  } else throw error;
}
