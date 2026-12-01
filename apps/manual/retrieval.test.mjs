import test from 'node:test';
import assert from 'node:assert/strict';
import {reference,searchDocuments,tokenize} from './retrieval.mjs';
test('ranks the subject procedure for the three sample searches',()=>{
  assert.equal(searchDocuments('gateway offline')[0].doc.id,'FM-101');
  assert.equal(searchDocuments('duplicate work record')[0].doc.section,'4.2');
  assert.equal(searchDocuments('battery check')[0].doc.id,'FM-204');
});
test('scopes results to the selected category',()=>{
  assert.equal(searchDocuments('gateway offline','Equipment').length,0);
  assert.ok(searchDocuments('offline','Data sync').every(x=>x.doc.category==='Data sync'));
});
test('scores and references are traceable and match totals',()=>{
  const hit=searchDocuments('duplicate work record')[0];
  assert.equal(hit.score,hit.titlePoints+hit.tagPoints+hit.textPoints+hit.phrasePoints+hit.coveragePoints);
  assert.ok(hit.phrasePoints>0);
  assert.equal(reference(hit.doc),'FM-307 §4.2 · rev 2.4');
});
test('tokenizes case and punctuation, ignores duplicate terms in ranking',()=>{
  assert.deepEqual(tokenize('The GATEWAY, offline?'),['gateway','offline']);
  assert.equal(searchDocuments('gateway gateway')[0].score,searchDocuments('gateway')[0].score);
});
test('returns no matches for stopwords and missing terms',()=>{
  assert.deepEqual(searchDocuments('what is the'),[]);
  assert.deepEqual(searchDocuments('qwertyxyz'),[]);
});
