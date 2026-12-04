// One-time setup, so `npm run strava` can read your public Strava runs.
//
// 1. Create an API app at https://www.strava.com/settings/api, with its
//    Authorization Callback Domain set to localhost.
// 2. Copy .env.example to .env and fill in STRAVA_CLIENT_ID and
//    STRAVA_CLIENT_SECRET from that page.
// 3. Run `npm run strava:auth`, open the link it prints, and approve.
//
// It saves STRAVA_REFRESH_TOKEN to .env. The scope asked for, activity:read,
// covers activities visible to Everyone or Followers, never Only You ones.
import crypto from 'node:crypto';
import http from 'node:http';
import { readEnv, requireEnv, writeEnvValue } from './env.js';

const PORT = 8723;
const redirectUri = `http://localhost:${PORT}/callback`;
const env = readEnv();
requireEnv(env, ['STRAVA_CLIENT_ID', 'STRAVA_CLIENT_SECRET'], 'See the steps at the top of scripts/strava-auth.js.');

const state = crypto.randomBytes(16).toString('hex');
const authorizeUrl = 'https://www.strava.com/oauth/authorize?' + new URLSearchParams({
  client_id: env.STRAVA_CLIENT_ID,
  redirect_uri: redirectUri,
  response_type: 'code',
  approval_prompt: 'force',
  scope: 'activity:read',
  state,
});

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }
  const finish = (status, message) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message);
    console.log(message);
    server.close();
    if (status !== 200) process.exitCode = 1;
  };

  if (url.searchParams.get('state') !== state) return finish(400, 'The state did not match; run npm run strava:auth again.');
  if (url.searchParams.get('error')) return finish(400, `Strava said: ${url.searchParams.get('error')}`);
  const scopes = (url.searchParams.get('scope') || '').split(',');
  if (!scopes.includes('activity:read')) return finish(400, 'Activity access was not granted; approve "View data about your activities" and try again.');

  const tokenRes = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.STRAVA_CLIENT_ID,
      client_secret: env.STRAVA_CLIENT_SECRET,
      code: url.searchParams.get('code'),
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenRes.ok) return finish(502, `Strava refused the code (${tokenRes.status}): ${await tokenRes.text()}`);
  const { refresh_token, athlete } = await tokenRes.json();
  writeEnvValue('STRAVA_REFRESH_TOKEN', refresh_token);
  finish(200, `Connected${athlete ? ` as athlete ${athlete.id}` : ''}; saved STRAVA_REFRESH_TOKEN to .env. You can close this tab, and run npm run strava.`);
});

server.listen(PORT, 'localhost', () => {
  console.log(`Open this link, and approve access:\n\n${authorizeUrl}\n\nWaiting on ${redirectUri} ...`);
});
