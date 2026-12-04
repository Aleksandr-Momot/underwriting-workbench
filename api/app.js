// Mock REST API built on json-server (in-memory, resets on restart).
// Used locally (api/server.js) and as a serverless function on Vercel (api/index.js).
const jsonServer = require('json-server');
const path = require('node:path');
const fs = require('node:fs');

const seedPath = path.join(__dirname, '..', 'seed.json');
const db = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));

const app = jsonServer.create();
const router = jsonServer.router(db);
const delay = Number(process.env.API_DELAY_MS ?? 250);

app.use(jsonServer.rewriter({ '/api/*': '/$1' }));
app.use(jsonServer.defaults({ noGzip: true, logger: false }));
app.use(jsonServer.bodyParser);

app.use((_req, _res, next) => (delay > 0 ? setTimeout(next, delay) : next()));

// GET /policies/checkunique?policyNo=...&excludeId=... (also served at /policies/check-unique)
app.get(['/policies/checkunique', '/policies/check-unique'], (req, res) => {
  const policyNo = String(req.query.policyNo ?? '').trim().toLowerCase();
  const excludeId = req.query.excludeId ? Number(req.query.excludeId) : null;
  const taken = router.db
    .get('policies')
    .value()
    .some((p) => p.policyNo.toLowerCase() === policyNo && p.id !== excludeId);
  res.json({ unique: !taken });
});

// Failure simulation for rollback demos: header `x-force-error: 1` fails mutations.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.headers['x-force-error'] === '1') {
    return res.status(500).jsonp({ message: 'Simulated server failure' });
  }
  next();
});

app.use(router);

module.exports = app;
