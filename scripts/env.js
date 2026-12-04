// Reads and updates the git-ignored .env file the Strava scripts keep their
// credentials in. Values already in the environment win over the file's.
import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';

const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env');

export function readEnv() {
  const file = fs.existsSync(envFile) ? parseEnv(fs.readFileSync(envFile, 'utf8')) : {};
  return { ...file, ...process.env };
}

export function writeEnvValue(key, value) {
  const lines = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8').split('\n') : [];
  const line = `${key}=${value}`;
  const at = lines.findIndex(l => l.startsWith(`${key}=`));
  if (at >= 0) lines[at] = line;
  else lines.splice(lines.at(-1) === '' ? lines.length - 1 : lines.length, 0, line);
  fs.writeFileSync(envFile, lines.join('\n').replace(/\n*$/, '\n'), { mode: 0o600 });
}

export function requireEnv(env, keys, hint) {
  const missing = keys.filter(k => !env[k]);
  if (missing.length) {
    console.error(`Missing ${missing.join(', ')} in .env. ${hint}`);
    process.exit(1);
  }
}
