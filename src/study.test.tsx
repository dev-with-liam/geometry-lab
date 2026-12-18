import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import StudyHub from './StudyHub';
import {SlopeExplorer} from './CoordinateGrid';
import {studyBank,studyTopics,questionById} from './studyBank';
import {createSession,expireSession,isCorrect,readSession,saveSession,selectQuestions,sessionKey,sessionScore,topicScores} from './studySession';
beforeEach(()=>{localStorage.clear();vi.spyOn(Math,'random').mockReturnValue(0.25);});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
it('has 36 original questions, six per topic, with unambiguous choices',()=>{
 expect(new Set(studyBank.map(q=>q.id)).size).toBe(36);
 for(const topic of studyTopics)expect(studyBank.filter(q=>q.topic===topic)).toHaveLength(6);
 for(const q of studyBank){expect(q.choices).toHaveLength(4);expect(new Set(q.choices).size).toBe(4);expect(q.choices.filter(c=>c===q.answer)).toHaveLength(1);expect(q.hint.length).toBeGreaterThanOrEqual(20);expect(q.explanation.length).toBeGreaterThanOrEqual(20);}
});
it('checks slope, distance, midpoint, and coordinate-area answers independently from plotted points',()=>{
 const numeric=(s:string)=>{const [a,b]=s.replaceAll('−','-').split('/').map(Number);return b===undefined?a:a/b;};
 for(const id of ['slope-1','slope-2','slope-3']){const q=questionById.get(id)!,[a,b]=q.points!;expect(numeric(q.answer)).toBe((b.y-a.y)/(b.x-a.x));}
 const vertical=questionById.get('slope-4')!;expect(vertical.points![0].x).toBe(vertical.points![1].x);expect(vertical.answer).toBe('Undefined');
 for(const id of ['distance-1','distance-2']){const q=questionById.get(id)!,[a,b]=q.points!;expect(parseFloat(q.answer)).toBe(Math.hypot(b.x-a.x,b.y-a.y));}
 const midpoint=questionById.get('distance-3')!,[a,b]=midpoint.points!;expect(midpoint.answer).toBe(`(${(a.x+b.x)/2}, ${(a.y+b.y)/2})`.replace('-', '−'));
 const area=questionById.get('coord-6')!,[c,d]=area.points!;expect(parseFloat(area.answer)).toBe(Math.abs((d.x-c.x)*(d.y-c.y)));
});
it('verifies challenging algebra and transformation fixtures',()=>{
 const expected:Record<string,string>={'slope-6':'−4','distance-4':'(4, 5)','distance-5':'2√2 units','distance-6':'−2 and 4','line-2':'y = 2x + 3','line-5':'y = −(1/2)x + 4','transform-3':'(−1, 3)','transform-5':'(2, 2)','review-2':'12 cm','review-5':'1:9','review-6':'24 units'};
 for(const [id,value] of Object.entries(expected))expect(questionById.get(id)?.answer).toBe(value);
});
it('balances assessments and mocks across every topic without duplicates',()=>{
 for(const mode of ['assessment','mock'] as const){const ids=selectQuestions(mode);expect(ids).toHaveLength(mode==='assessment'?12:18);expect(new Set(ids).size).toBe(ids.length);for(const topic of studyTopics)expect(ids.filter(id=>questionById.get(id)!.topic===topic)).toHaveLength(mode==='assessment'?2:3);}
 expect(selectQuestions('practice','Slope').every(id=>questionById.get(id)!.topic==='Slope')).toBe(true);
});
it('restores active answers and flags and expires timed tests after a closed tab',()=>{
 const s=createSession('mock',['slope-1','slope-2'],true,Date.now()-1200001);s.answers['slope-1']='3/2';s.flags=['slope-2'];saveSession(s);
 const loaded=readSession('mock').session!;expect(loaded.submitted).toBe(true);expect(loaded.expired).toBe(true);expect(loaded.flags).toEqual(['slope-2']);expect(sessionScore(loaded)).toBe(1);expect(topicScores(loaded)[0]).toMatchObject({total:2,correct:1});
 expect(expireSession(createSession('mock',['slope-1'],false,0),99999999).submitted).toBe(false);
});
it('ignores corrupt session data and reports denied storage',()=>{
 localStorage.setItem(sessionKey('practice'),JSON.stringify({...createSession('practice',['slope-1']),answers:{'slope-1':'invalid'}}));expect(readSession('practice').session).toBeNull();
 vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('blocked');});expect(readSession('practice').unavailable).toBe(true);
});
describe('learning modes',()=>{
 it('gives practice feedback with hints and does not credit unchecked guesses',()=>{
 saveSession(createSession('practice',['slope-1','slope-4']));render(<StudyHub mode="practice"/>);
 fireEvent.click(screen.getByRole('button',{name:'Show a hint'}));expect(screen.getByText(/Keep the point order consistent/)).toBeVisible();
 fireEvent.click(screen.getByRole('radio',{name:'3/2'}).closest('label')!);
 fireEvent.click(screen.getByRole('button',{name:'Check answer'}));expect(screen.getByRole('status')).toHaveTextContent('Correct.');
 fireEvent.click(screen.getByRole('button',{name:/Next question/}));fireEvent.click(screen.getByRole('radio',{name:/Undefined/}));
 fireEvent.click(screen.getByRole('button',{name:'Finish practice'}));fireEvent.click(screen.getByRole('button',{name:'Confirm submission'}));
 expect(screen.getByText('50% correct · 1 questions used a hint')).toBeVisible();expect(screen.getByText(/not checked/)).toBeVisible();
 const s=readSession('practice').session!;expect(isCorrect(s,'slope-4')).toBe(false);
 });
 it('hides assessment solutions until confirmed submission and counts unanswered questions',()=>{
 saveSession(createSession('assessment',['slope-1','slope-4']));render(<StudyHub mode="assessment"/>);
 expect(screen.queryByRole('button',{name:'Show a hint'})).toBeNull();expect(screen.queryByText(/Rise = 5/)).toBeNull();
 fireEvent.click(screen.getByRole('radio',{name:'3/2'}));fireEvent.click(screen.getByRole('button',{name:'Flag for review'}));
 expect(screen.getByRole('button',{name:'Question 1, answered, flagged'})).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Submit test'}));expect(screen.getByText(/1 question is unanswered/)).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Keep working'}));expect(screen.queryByRole('heading',{name:'Your results'})).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'Submit test'}));fireEvent.click(screen.getByRole('button',{name:'Confirm submission'}));
 expect(screen.getByRole('heading',{name:'Your results'})).toBeVisible();expect(screen.getByText('50% correct')).toBeVisible();expect(screen.getByText(/Rise = 5/)).toBeVisible();
 });
 it('starts a targeted practice session from missed questions',()=>{
 const s=createSession('practice',['slope-1','slope-4']);s.submitted=true;s.answers['slope-1']='3/2';s.checked=['slope-1'];saveSession(s);render(<StudyHub mode="practice"/>);
 fireEvent.click(screen.getByRole('button',{name:'Practice missed questions'}));fireEvent.click(screen.getByRole('button',{name:'Start review practice'}));
 expect(readSession('practice').session?.ids).toEqual(['slope-4']);expect(screen.getByRole('group',{name:'Choose one answer'})).toBeVisible();
 });
 it('lets students explore zero, undefined, and negative slopes',()=>{
 render(<SlopeExplorer/>);fireEvent.click(screen.getByText('Explore slope: move a point'));
 fireEvent.change(screen.getByRole('slider',{name:'B y-coordinate'}),{target:{value:-1}});expect(screen.getByText('Slope = 0/5 = 0')).toBeVisible();
 fireEvent.change(screen.getByRole('slider',{name:'B x-coordinate'}),{target:{value:-2}});expect(screen.getByText('Choose two distinct points to define a line.')).toBeVisible();
 fireEvent.change(screen.getByRole('slider',{name:'B y-coordinate'}),{target:{value:2}});expect(screen.getByText('Slope is undefined: this line is vertical.')).toBeVisible();
 const output=screen.getByRole('status');expect(within(output).getByText('Rise = 3 · Run = 0')).toBeVisible();
 });
});
