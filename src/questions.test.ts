import {it,expect} from 'vitest';
import {questions,expectedAnswer,expectedUnit,checkQuestion} from './questions';
import {fresh} from './progress';
import {loadPractice,savePractice,practiceStorageKey} from './practiceProgress';
it('uses independent answers for every authored question',()=>{
 const fixtures:[string,number,string][]=[['area-1',6,'cm²'],['area-2',20,'cm²'],['area-3',36,'cm²'],['triangle-1',12,'cm²'],['triangle-2',7.5,'cm²'],['circle-1',28.26,'cm²'],['circle-2',78.5,'cm²'],['parallelogram-1',24,'cm²'],['parallelogram-2',15,'cm²'],['trapezoid-1',18,'cm²'],['trapezoid-2',20,'cm²'],['perimeter-1',16,'cm'],['perimeter-2',16,'cm'],['circumference-1',18.84,'cm'],['circumference-2',31.4,'cm'],['a02',8,'cm³'],['volume-1',6,'cm³'],['volume-2',24,'cm³'],['volume-3',30,'cm³'],['surface-1',22,'cm²'],['surface-2',52,'cm²'],['surface-3',24,'cm²'],['cylinder-1',339.12,'cm³'],['cylinder-2',1130.4,'cm³'],['cone-1',113.04,'cm³'],['cone-2',923.16,'cm³'],['sphere-1',4186.67,'cm³'],['sphere-2',179.5,'cm³'],
 ['g4-fence',24,'cm²'],['g4-rug',28,'cm²'],['g4-sticker',25,'cm²'],['g4-ribbon',28,'cm'],['g4-frame',28,'cm'],
 ['g5-tissue',36,'cm³'],['g5-aquarium',60,'cm³'],['g5-dice',27,'cm³'],['g5-lunch',42,'cm³'],['g5-gift',64,'cm³'],['g5-blocks',30,'cm³'],['g6-fence',64,'cm²'],
 ['g7-pizza',50.24,'cm²'],['g7-placemat',113.04,'cm²'],['g7-sticker',12.56,'cm²'],['g7-wheel',25.12,'cm'],['g7-clock',37.68,'cm'],['g7-bracelet',12.56,'cm'],
 ['g8-earth',904.32,'cm³'],['g8-candle',113.04,'cm³'],['g8-sand',100.48,'cm³'],['g8-bead',33.49,'cm³'],
 ['hs-edge2',2,'times'],['hs-area2',4,'times'],['hs-volume2',8,'times'],['hs-area3',9,'times'],['hs-volume3',27,'times'],['hs-edgehalf',.5,'times'],['hs-areahalf',.25,'times'],['hs-volumehalf',.125,'times'],['hs-area4',16,'times'],['hs-volume4',64,'times']];
 expect(new Set(questions.map(q=>q.id)).size).toBe(60);
 expect(fixtures.map(f=>f[0]).sort()).toEqual(questions.map(q=>q.id).sort());
 for(const [id,answer,unit] of fixtures){const q=questions.find(q=>q.id===id)!;expect(expectedAnswer(q)).toBe(answer);expect(expectedUnit(q)).toBe(unit);expect(checkQuestion(q,String(answer),unit).correct).toBe(true);expect(checkQuestion(q,String(answer+1),unit).correct).toBe(false);expect(checkQuestion(q,String(answer),unit==='cm'?'cm²':'cm').correct).toBe(false);expect(checkQuestion(q,'2+4',unit).valid).toBe(false);}
});
it('round trips separate question state and ignores malformed records',()=>{
 const p={...fresh(),stage:'done' as const,revealed:true};
 savePractice({'area-1':p,'volume-1':{...fresh(),hints:1}});
 expect(loadPractice().items['area-1']).toEqual(p);expect(loadPractice().items['volume-1'].hints).toBe(1);
 localStorage.setItem(practiceStorageKey,JSON.stringify({version:1,items:{'area-1':p,'volume-1':{...p,attempts:[null]},unknown:p}}));
 expect(Object.keys(loadPractice().items)).toEqual(['area-1']);
 localStorage.removeItem(practiceStorageKey);
});
it('rounds curved-solid volume only at the final step and rejects unrounded answers',()=>{
 const sphere=questions.find(q=>q.id==='sphere-1')!;
 expect(checkQuestion(sphere,'4186.67','cm³').correct).toBe(true);
 expect(checkQuestion(sphere,'4186.666666','cm³').correct).toBe(false);
 const clay=questions.find(q=>q.id==='sphere-2')!;
 expect(checkQuestion(clay,'179.50','cm³').correct).toBe(true);
 expect(checkQuestion(clay,'179.5','cm³').correct).toBe(true);
 expect(checkQuestion(clay,'1436.03','cm³').correct).toBe(false);
});
