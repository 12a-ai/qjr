import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateCatalog,parseCsv,validateHumanWheel} from './check-cases.mjs';
const cat=JSON.parse(await readFile(new URL('./case-catalog.json',import.meta.url),'utf8'));
const g=JSON.parse(await readFile(new URL('./gestalt-catalog.json',import.meta.url),'utf8'));
test('observed case catalog meets quotas with unique canonical works',()=>assert.deepEqual(validateCatalog(cat,g),[]));
test('duplicate artwork cannot satisfy another quota',()=>{const c=structuredClone(cat);c.cases[1].imageUrl=c.cases[0].imageUrl;assert.ok(validateCatalog(c,g).some(s=>s.includes('Duplicate canonical')));});
test('removing tag coverage is detected',()=>{const c=structuredClone(cat);c.cases=c.cases.filter(x=>!x.tags.includes(13));assert.ok(validateCatalog(c,g).some(s=>s.includes('Tag 13')));});
test('unviewed and incomplete statistics are rejected',()=>{const c=structuredClone(cat);delete c.cases[0].viewEvidence.sha256;delete c.cases[1].stats;const e=validateCatalog(c,g);assert.ok(e.some(s=>s.includes('viewed-image')));assert.ok(e.some(s=>s.includes('stats')));});
test('a static frame cannot pass as evidence of a dynamic principle',()=>{const a=structuredClone(g);a.entries.find(x=>x.rule===10).viewEvidence.pages=1;assert.ok(validateCatalog(cat,a).some(s=>s.includes('temporal evidence')));});
test('CSV parser preserves quotes, commas, multiline values and empty fields',()=>{assert.deepEqual(parseCsv('a,b,c\n"one,two","say ""yes""",\n"line\nbreak",0,x\n'),[['a','b','c'],['one,two','say "yes"',''],['line\nbreak','0','x']]);assert.throws(()=>parseCsv('a\n"bad'));});

test('human scores require provenance and all 12 independent valid endpoints',()=>{
 const w=structuredClone(cat.cases.find(c=>c.humanWheel).humanWheel);
 assert.deepEqual(validateHumanWheel(w),[]);
 w.source='';assert.ok(validateHumanWheel(w).some(s=>s.includes('source')));
 w.source='用户确认';w.ratings.pop();assert.ok(validateHumanWheel(w).some(s=>s.includes('12 independent')));
});

test('human endpoints cannot be duplicated, silently swapped, or scored outside the scale',()=>{
 const w=structuredClone(cat.cases.find(c=>c.humanWheel).humanWheel);
 w.ratings[1]={...w.ratings[0]};w.ratings[2].score=0;w.ratings[3].endpoint='抽象';
 const errors=validateHumanWheel(w);
 assert.ok(errors.some(s=>s.includes('duplicate')));
 assert.ok(errors.some(s=>s.includes('outside')));
 assert.ok(errors.some(s=>s.includes('identity')));
});
