import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,beforeEach,it,expect} from 'vitest';
import App from './App';
import {questions,questionHref,displayAnswer,expectedAnswer,expectedUnit,usesPi} from './questions';
import {gradeOptions} from './GradeSelector';
import WorksheetDiagram from './WorksheetDiagram';
beforeEach(()=>localStorage.clear());afterEach(cleanup);
it('retains ten questions in every class',()=>{
 for(const grade of gradeOptions.filter(g=>g.id!=='all'))expect(questions.filter(q=>q.grade===grade.id)).toHaveLength(10);
});
it.each(questions.map(q=>[q.id,q] as const))('%s has a static worksheet and supports a complete answer flow',(_id,q)=>{
 location.hash=questionHref(q).slice(1);const {container}=render(<App/>);
 const worksheet=container.querySelector('.worksheet')!;
 expect(worksheet.querySelector('svg[role="img"]')).not.toBeNull();
 expect(worksheet.querySelector('canvas,input[type="range"],animate,animateTransform')).toBeNull();
 expect(screen.queryByRole('button',{name:/animation|geometry tools|Add a cube|Add a layer|rotate|Next step/i})).toBeNull();
 expect(worksheet.querySelector('svg[role="img"]')!.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
 expect(container.querySelector('.volume-result')).toBeNull();
 const notes=screen.getByRole('textbox',{name:/Show your work/});fireEvent.change(notes,{target:{value:'My calculation'}});expect(notes).toHaveValue('My calculation');
 fireEvent.click(screen.getByRole('button',{name:'Show formula'}));expect(screen.getByRole('button',{name:'Hide formula'})).toHaveAttribute('aria-expanded','true');
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:String(expectedAnswer(q))}});
 fireEvent.change(screen.getByLabelText('Unit'),{target:{value:expectedUnit(q)}});
 fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));
 expect(screen.getByText(`${q.topic} ${usesPi(q)?'≈':'='} ${displayAnswer(q)} ${expectedUnit(q)}`)).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Finish question'}));expect(screen.getByText('1 of 60 completed')).toBeInTheDocument();
});
it('labels the given diameter without substituting a radius in the diagram',()=>{
 render(<WorksheetDiagram question={questions.find(q=>q.id==='sphere-2')!}/>);
 expect(within(screen.getByRole('img')).getByText('d = 7 cm')).toBeInTheDocument();
 expect(screen.queryByText('r = 3.5 cm')).toBeNull();
});
