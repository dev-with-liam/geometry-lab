import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,beforeEach,expect,it} from 'vitest';
import {likelyMistake} from './answerDiagnosis';
import {questions,expectedUnit} from './questions';
import MistakeFeedback from './MistakeFeedback';
import App from './App';
const question=(id:string)=>questions.find(q=>q.id===id)!;
beforeEach(()=>localStorage.clear());
afterEach(cleanup);
it.each([
 ['triangle-1',24,'divide by 2'],
 ['perimeter-1',8,'only two sides'],
 ['volume-2',6,'one layer'],
 ['surface-1',11,'equal opposite face'],
 ['g6-fence',32,'one broad face'],
 ['cone-1',339.12,'divide by 3'],
 ['sphere-2',1436.03,'diameter as the radius'],
 ['hs-volume2',4,'area multiplier'],
 ['sphere-1',4186.66666,'round only the final result'],
] as const)('explains a likely mistake for %s', (id,value,phrase)=>{
 expect(likelyMistake(question(id),value)).toContain(phrase);
});
it('does not invent a cause for an unrelated wrong answer',()=>{
 expect(likelyMistake(question('triangle-1'),999)).toContain('does not tell us exactly which step went wrong');
});
it('provides measurements, a worked method, and units for every question',()=>{
 for(const q of questions){
  const {container,unmount}=render(<MistakeFeedback question={q} value="999999" unit={expectedUnit(q)}/>);
  expect(container.querySelectorAll('li')).toHaveLength(3);
  expect(container.textContent).not.toMatch(/undefined|NaN/);
  unmount();
 }
});
it('keeps a correct number when only its unit is wrong',()=>{
 render(<MistakeFeedback question={question('triangle-1')} value="12" unit="cm"/>);
 expect(screen.getByText(/Your number is correct/)).toHaveTextContent('change the unit to cm²');
 expect(screen.queryByRole('heading',{name:'Work through it step by step'})).toBeNull();
});
it.each([['/practice/triangle-1','Your answer','24','cm²','12'],['/lesson/a02','Your answer','4','cm³','8']])('shows feedback and allows an assisted retry on %s',(route,label,wrong,unit,right)=>{
 location.hash=route;render(<App/>);
 fireEvent.change(screen.getByLabelText(label),{target:{value:wrong}});
 fireEvent.change(screen.getByLabelText('Unit'),{target:{value:unit}});
 fireEvent.click(screen.getByRole('button',{name:/Check my/}));
 expect(screen.getByRole('status')).toHaveTextContent('You entered');
 expect(screen.getByRole('status')).toHaveTextContent('Hint 1');
 expect(screen.queryByRole('heading',{name:'Work through it step by step'})).toBeNull();
 fireEvent.change(screen.getByLabelText(label),{target:{value:right}});
 fireEvent.click(screen.getByRole('button',{name:'Check again'}));
 expect(screen.queryByRole('heading',{name:'Work through it step by step'})).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:/Finish/}));
 expect(screen.getByText(/Completed with hints/i)).toBeInTheDocument();
});
