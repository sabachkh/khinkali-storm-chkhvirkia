'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { validateScore, createStore } = require('./scores');

test('validation accepts numeric score and trims name', () => {
  assert.deepEqual(validateScore({name:' Nino ',score:1240}),{name:'Nino',score:1240});
  assert.deepEqual(validateScore({name:'Nino',score:0}),{name:'Nino',score:0});
});
test('validation rejects empty or missing names and nonnumeric scores', () => {
  for(const body of [null,{}, {name:' ',score:10},{name:'X',score:'10'},{name:'X',score:null},{name:'X',score:NaN},{name:'X',score:Infinity}]) assert.equal(validateScore(body),null);
});
test('storage starts empty, returns descending top ten and survives reinitialization', () => {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'khinkali-test-'));
  try {const file=path.join(dir,'scores.json');const store=createStore(file);assert.deepEqual(store.top(),[]);for(let i=0;i<15;i++)store.add({name:`Player ${i}`,score:i*10});assert.deepEqual(store.top().map(x=>x.score),[140,130,120,110,100,90,80,70,60,50]);assert.deepEqual(createStore(file).top(),store.top());assert.equal(JSON.parse(fs.readFileSync(file)).length,15);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
