'use strict';
const express = require('express');
const { validateScore, createStore } = require('./scores');
const app = express();
const store = createStore(process.env.SCORES_FILE || '/data/scores.json');
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.get('/api/scores', (req, res) => res.status(200).json(store.top()));
app.post('/api/scores', (req, res) => {
  const entry = validateScore(req.body);
  if (!entry) return res.status(400).json({ error: 'A non-empty name and numeric score are required' });
  return res.status(201).json(store.add(entry));
});
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  console.error(err.message); return res.status(500).json({ error: 'Internal server error' });
});
app.listen(3000, '0.0.0.0', () => console.log('Leaderboard listening on 0.0.0.0:3000'));
