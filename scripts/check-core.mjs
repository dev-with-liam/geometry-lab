// Dependency-free checks for the pure model. Requires Node 22.18+ (native TypeScript stripping).
import assert from 'node:assert/strict';
import { prism, volume, surfaceArea, baseArea, faces, cubes, scaleFactors, checkAnswer } from '../src/math.ts';
import {fresh,loadProgress,saveProgress,storageKey} from '../src/progress.ts';
let checks=0;
for(const [l,w,h,v,a] of [[1,1,1,1,6],[3,2,4,24,52],[3,2,1,6,22],[2,2,2,8,24],[4,4,4,64,96],[6,2,2,24,56],[4,3,4,48,80]]){const p=prism(l,w,h);assert.equal(volume(p),v);assert.equal(surfaceArea(p),a);assert.equal(new Set(cubes(p).map(c=>`${c.x},${c.y},${c.z}`)).size,v);checks++;}
assert.deepEqual(faces(prism(3,2,1)).map(f=>f.area),[6,6,3,3,2,2]);assert.equal(new Set(faces(prism(3,2,1)).map(f=>f.id)).size,6);assert.equal(baseArea(prism(3,2,4)),6);checks++;
for(const n of [0,-1,.5,9,NaN,Infinity]){assert.throws(()=>prism(n,2,2));checks++;}
assert.equal(cubes(prism(8,8,8)).length,512);assert.deepEqual(scaleFactors(2),{length:2,area:4,volume:8});checks++;
for(const d of [[3,2,4],[4,3,2],[2,4,3]]){const p=prism(...d);assert.equal(volume(p),24);assert.equal(surfaceArea(p),52);checks++;}
for(const s of ['',' ','Infinity','2+6','<script>','NaN','1e309']){assert.equal(checkAnswer(s,'cm³').valid,false);checks++;}
assert.equal(checkAnswer('8','cm²').correct,false);assert.equal(checkAnswer('8','cm³').correct,true);assert.equal(checkAnswer('6','cm³').correct,false);checks++;
const values=new Map();globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
assert.deepEqual(loadProgress().progress,fresh());const saved={...fresh(),stage:'explore',hints:1};assert.equal(saveProgress(saved),true);assert.deepEqual(loadProgress().progress,saved);checks++;
for(const raw of ['bad',JSON.stringify({schema:99}),JSON.stringify({...fresh(),attempts:[{}]}),JSON.stringify({...fresh(),hints:-3})]){localStorage.setItem(storageKey,raw);assert.deepEqual(loadProgress().progress,fresh());checks++;}
globalThis.localStorage={getItem:()=>{throw Error('denied');},setItem:()=>{throw Error('denied');}};assert.equal(loadProgress().unavailable,true);assert.equal(saveProgress(fresh()),false);checks++;
console.log(`${checks} core checks passed: fixtures, cube identities, bounds, scaling, answers, persistence, and storage denial.`);
