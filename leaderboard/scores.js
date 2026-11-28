'use strict';
const fs = require('node:fs');
const path = require('node:path');

function validateScore(body) {
  if (!body || typeof body.name !== 'string' || !body.name.trim() || typeof body.score !== 'number' || !Number.isFinite(body.score)) return null;
  return { name: body.name.trim(), score: body.score };
}
function createStore(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, '[]\n', { flag: 'wx' });
  function read() {
    const entries = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(entries)) throw new Error('Invalid score store');
    return entries;
  }
  read(); // Detect corrupted storage at startup instead of silently overwriting it.
  return {
    top() { return read().sort((a, b) => b.score - a.score).slice(0, 10); },
    add(entry) {
      const scores = read(); scores.push(entry);
      const tmp = `${file}.tmp`;
      // Synchronous write + rename keeps read/modify/write atomic for this single-process service.
      fs.writeFileSync(tmp, JSON.stringify(scores, null, 2) + '\n');
      fs.renameSync(tmp, file);
      return entry;
    },
  };
}
module.exports = { validateScore, createStore };
