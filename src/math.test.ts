import { describe,it,expect } from 'vitest';
import {prism,volume,surfaceArea,baseArea,faces,cubes,scaleFactors,checkAnswer} from './math';
describe('independent mathematical fixtures',()=>{
 it.each([[1,1,1,1,6],[3,2,4,24,52],[3,2,1,6,22],[2,2,2,8,24],[4,4,4,64,96],[6,2,2,24,56],[4,3,4,48,80]])('%s × %s × %s',(l,w,h,v,a)=>{const p=prism(l,w,h);expect(volume(p)).toBe(v);expect(surfaceArea(p)).toBe(a);expect(new Set(cubes(p).map(c=>`${c.x},${c.y},${c.z}`)).size).toBe(v);});
 it('preserves all six face identities',()=>{expect(faces(prism(3,2,1))).toEqual([{id:'top',area:6},{id:'bottom',area:6},{id:'front',area:3},{id:'back',area:3},{id:'left',area:2},{id:'right',area:2}]);expect(baseArea(prism(3,2,4))).toBe(6);});
 it('is invariant under permutations',()=>{for(const d of [[3,2,4],[4,3,2],[2,4,3]]){const p=prism(d[0],d[1],d[2]);expect(volume(p)).toBe(24);expect(surfaceArea(p)).toBe(52);}});
 it.each([0,-1,.5,9,NaN,Infinity])('rejects invalid dimension %s',n=>expect(()=>prism(n,2,2)).toThrow());
 it('allows the maximum 512 cubes',()=>expect(cubes(prism(8,8,8))).toHaveLength(512));
 it('scales lengths, areas, and volumes differently',()=>{expect(scaleFactors(2)).toEqual({length:2,area:4,volume:8});expect(()=>scaleFactors(0)).toThrow();});
});
describe('authored answer feedback',()=>{
 it.each(['',' ','Infinity','2+6','<script>','NaN','1e309'])('rejects malformed response %s',s=>expect(checkAnswer(s,'cm³').valid).toBe(false));
 it('checks units independently',()=>{expect(checkAnswer('8','cm²').correct).toBe(false);expect(checkAnswer('8','cm²').message).toContain('Cubic centimeters');});
 it('accepts the full volume',()=>expect(checkAnswer('8','cm³').correct).toBe(true));
 it('gives general visual guidance without diagnosing a misconception',()=>expect(checkAnswer('6','cm³').message).toContain('Separate the layers'));
});
