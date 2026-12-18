import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {afterEach,beforeEach,it,expect} from 'vitest';
import App from './App';
beforeEach(()=>{localStorage.clear();location.hash='/lesson/a02';});afterEach(cleanup);
it('does not leak the answer before prediction, and malformed input consumes no attempt',()=>{render(<App/>);expect(screen.queryByText(/8 cm³/)).toBeNull();fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm³'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));expect(screen.getByRole('status')).toHaveTextContent('Enter a number');expect(localStorage.getItem('geometry-lab-progress')).toBeNull();});
it('supports hints and assisted completion',()=>{render(<App/>);fireEvent.click(screen.getByRole('button',{name:'A little hint, please'}));fireEvent.click(screen.getByRole('button',{name:'Show me how it works'}));expect(screen.getByText('Volume = 8 cm³')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:/Finish question/}));const p=JSON.parse(localStorage.getItem('geometry-lab-progress')!);expect(p).toMatchObject({stage:'done',revealed:true,hints:1});});
it('checks a wrong unit, accepts a revision, and completes',()=>{render(<App/>);fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'8'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));expect(screen.getByRole('status')).toHaveTextContent('Check your units');fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm³'}});fireEvent.click(screen.getByRole('button',{name:'Check again'}));expect(screen.getByText('Volume = 8 cm³')).toBeInTheDocument();});
it('offers at least ten questions in every selectable class',()=>{
 location.hash='/';render(<App/>);
 const selector=screen.getByRole('combobox',{name:'Choose a grade level'});
 for(const grade of ['4','5','6','7','8','geometry']){
  fireEvent.change(selector,{target:{value:grade}});
  expect(screen.getByRole('status')).toHaveTextContent('10 questions available');
  expect(screen.getByRole('navigation',{name:'Practice questions'}).querySelectorAll('a')).toHaveLength(10);
 }
 fireEvent.change(selector,{target:{value:'all'}});
 expect(screen.getByRole('status')).toHaveTextContent('60 questions available');
});
