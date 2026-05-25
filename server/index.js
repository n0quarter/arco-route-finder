import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { readFileSync, existsSync, writeFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(__dirname, 'data', 'routes.json');
const ROUTE_NAMES_FILE = join(__dirname, 'data', 'route_names.json');

const app = express();
app.use(cors());
app.use(express.json());

function loadPitchData() {
  const topoDir = join(__dirname, 'data', 'topos');
  if (!existsSync(topoDir)) return {};
  const map = {};
  try {
    for (const file of readdirSync(topoDir).filter((f) => f.endsWith('.json'))) {
      const slug = file.replace(/\.json$/, '');
      const { pitches = [] } = JSON.parse(readFileSync(join(topoDir, file), 'utf-8'));
      map[slug] = pitches;
    }
  } catch (e) {
    console.error('❌ Error loading pitch data:', e.message);
  }
  return map;
}

function loadRouteNames() {
  if (!existsSync(ROUTE_NAMES_FILE)) return {};
  const entries = JSON.parse(readFileSync(ROUTE_NAMES_FILE, 'utf-8'));
  return Object.fromEntries(entries.map((e) => [e.slug, e]));
}

function loadRoutes() {
  if (!existsSync(DATA_FILE)) return { scraped: null, routes: [] };
  const { scraped, routes } = JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
  const pitchData = loadPitchData();
  const routeNames = loadRouteNames();
  const enriched = routes.map((r) => {
    const names = routeNames[r.slug];
    const pitches = pitchData[r.slug];
    const pitchEnrich = pitches?.length
      ? { pitches, pitchCount: pitches.length, totalLength: pitches.reduce((s, p) => s + (p.length || 0), 0) }
      : {};
    return { ...r, ...pitchEnrich, ...(names ? { routeName: names.routeName, wallName: names.wallName } : {}) };
  });
  return { scraped, routes: enriched };
}

app.get('/api/routes', (req, res) => {
  const { routes, scraped } = loadRoutes();
  res.json({ scraped, count: routes.length, routes });
});

app.get('/api/image', async (req, res) => {
  const { url } = req.query;
  if (!url || !url.startsWith('https://www.bergsteigen.com')) {
    return res.status(400).send('Invalid URL');
  }
  try {
    const response = await axios.get(url, {
      headers: { Referer: 'https://www.bergsteigen.com/', 'User-Agent': 'Mozilla/5.0' },
      responseType: 'stream',
    });
    res.setHeader('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    response.data.pipe(res);
  } catch {
    res.status(404).send('Not found');
  }
});

app.get('/api/gpx', async (req, res) => {
  const { url } = req.query;
  if (!url || !url.startsWith('https://www.bergsteigen.com')) {
    return res.status(400).send('Invalid URL');
  }
  try {
    const response = await axios.get(url, {
      headers: { Referer: 'https://www.bergsteigen.com/', 'User-Agent': 'Mozilla/5.0' },
      responseType: 'stream',
    });
    const filename = url.split('/').pop() || 'track.gpx';
    res.setHeader('Content-Type', 'application/gpx+xml');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    response.data.pipe(res);
  } catch {
    res.status(404).send('Not found');
  }
});

// Temporary: receive a topo PNG as base64 from browser and save to disk
app.post('/api/save-topo', express.json({ limit: '10mb' }), (req, res) => {
  const { filename, data } = req.body;
  const buf = Buffer.from(data, 'base64');
  const dest = join(__dirname, 'data', filename);
  writeFileSync(dest, buf);
  console.log(`💾 Saved topo: ${dest} (${buf.length} bytes)`);
  res.json({ ok: true, path: dest });
});

app.post('/api/scrape', (req, res) => {
  console.log('🔄 Triggering scrape…');
  res.json({ status: 'started' });

  execFile('node', ['scraper.js'], { cwd: __dirname }, (err, stdout, stderr) => {
    if (err) console.error('❌ Scrape failed:', err.message);
    else console.log('✅ Scrape done\n', stdout);
  });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`🚀 Server listening on http://localhost:${PORT}`));
