import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it} from 'vitest';
import FormulaHelp from './FormulaHelp';
import {questions} from './questions';
afterEach(cleanup);
it('reveals and hides the formula without revealing the answer',()=>{
 render(<FormulaHelp question={questions.find(q=>q.id==='triangle-1')!}/>);
 expect(screen.getByText('Area = base × perpendicular height ÷ 2')).not.toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Show formula'}));
 expect(screen.getByText('Area = base × perpendicular height ÷ 2')).toBeVisible();
 expect(screen.getByRole('button',{name:'Hide formula'})).toHaveAttribute('aria-expanded','true');
 fireEvent.click(screen.getByRole('button',{name:'Hide formula'}));
 expect(screen.getByText('Area = base × perpendicular height ÷ 2')).not.toBeVisible();
});
it('counts both painted faces for the two-sided fence problem',()=>{
 render(<FormulaHelp question={questions.find(q=>q.id==='g6-fence')!}/>);
 fireEvent.click(screen.getByRole('button',{name:'Show formula'}));
 expect(screen.getByText('Painted area = 2 × width × height')).toBeVisible();
});
