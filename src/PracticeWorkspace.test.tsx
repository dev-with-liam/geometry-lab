import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import App from './App';
import {practiceStorageKey} from './practiceProgress';
import {storageKey,fresh} from './progress';
beforeEach(()=>{localStorage.clear();location.hash='/practice/area-1';vi.spyOn(window,'scrollTo').mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
function go(path:string){act(()=>{location.hash=path;window.dispatchEvent(new HashChangeEvent('hashchange'));});}
it('checks units, rejects malformed input, and completes an area question',()=>{
 render(<App/>);expect(screen.queryByText('Area = 6 cm²')).toBeNull();
 fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});
 fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));
 expect(screen.getByRole('status')).toHaveTextContent('Enter a number');expect(localStorage.getItem(practiceStorageKey)).toBeNull();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'6'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm³'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));expect(screen.getByRole('status')).toHaveTextContent('square centimeters');
 fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check again'}));expect(screen.getByText('Area = 6 cm²')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Finish question'}));expect(screen.getByText('1 of 60 completed')).toBeInTheDocument();
 expect(JSON.parse(localStorage.getItem(practiceStorageKey)!).items['area-1'].attempts).toHaveLength(2);
});
it('keeps questions independent across navigation and refresh, and clears all progress only after confirmation',()=>{
 localStorage.setItem(storageKey,JSON.stringify({...fresh(),stage:'done',revealed:true}));
 const app=render(<App/>);fireEvent.click(screen.getByRole('button',{name:'A little hint, please'}));fireEvent.click(screen.getByRole('button',{name:'Show me how it works'}));fireEvent.click(screen.getByRole('button',{name:'Finish question'}));
 go('/practice/surface-1');expect(screen.queryByText('Surface area = 22 cm²')).toBeNull();expect(screen.getByLabelText('Your answer')).toHaveValue('');
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'22'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));fireEvent.click(screen.getByRole('button',{name:'Finish question'}));
 app.unmount();render(<App/>);expect(screen.getByText('Surface area = 22 cm²')).toBeInTheDocument();expect(screen.getByText('3 of 60 completed')).toBeInTheDocument();
 go('/practice/area-1');expect(screen.getByText('Completed with a worked solution.')).toBeInTheDocument();
 go('/progress');fireEvent.click(screen.getByRole('button',{name:'Clear this browser’s progress'}));fireEvent.click(screen.getByRole('button',{name:'Keep my progress'}));expect(screen.getByText('3 of 60 completed')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Clear this browser’s progress'}));fireEvent.click(screen.getByRole('button',{name:'Clear progress'}));expect(screen.getByText('0 of 60 completed')).toBeInTheDocument();expect(JSON.parse(localStorage.getItem(practiceStorageKey)!).items).toEqual({});expect(JSON.parse(localStorage.getItem(storageKey)!).stage).toBe('predict');
});
it('filters the sidebar and highlights direct-linked questions',()=>{
 location.hash='/practice/volume-2';render(<App/>);
 expect(screen.getByRole('link',{name:/Stack four layers/})).toHaveAttribute('aria-current','page');
 fireEvent.change(screen.getByLabelText('Filter questions by grade'),{target:{value:'4'}});
 expect(screen.queryByRole('link',{name:/Paint a cube/})).toBeNull();expect(screen.getByRole('link',{name:/Count the square tiles/})).toBeInTheDocument();
 go('/practice/surface-1');expect(screen.getByLabelText('Filter questions by grade')).toHaveValue('all');expect(screen.getByRole('link',{name:/Cover all six faces/})).toHaveAttribute('aria-current','page');
});
it('shows a labeled triangle without revealing the answer, then checks fractional area',()=>{
 location.hash='/practice/triangle-2';render(<App/>);
 expect(screen.getByRole('img',{name:/Triangle.*Base 5 cm.*height 3 cm/i})).toBeInTheDocument();
 expect(screen.queryByText('Area = 7.5 cm²')).toBeNull();
 expect(screen.queryByRole('button',{name:'Show the matching rectangle'})).toBeNull();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'7.5'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));
 expect(screen.getByText('Area = 7.5 cm²')).toBeInTheDocument();
});
it('distinguishes circle radius and diameter, and explains approximate area',()=>{
 location.hash='/practice/circle-1';render(<App/>);
 expect(screen.queryByText('Area ≈ 28.26 cm²')).toBeNull();
 expect(screen.getByText('r = 3 cm')).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'18.84'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));
 expect(screen.getByRole('status')).toHaveTextContent('radius × radius');
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'28.26'}});fireEvent.click(screen.getByRole('button',{name:'Check again'}));
 expect(screen.getByText('Area ≈ 28.26 cm²')).toBeInTheDocument();
});
it('combines shape and grade filters with an empty-state recovery',()=>{
 location.hash='/';render(<App/>);
 fireEvent.change(screen.getByLabelText('Filter questions by shape'),{target:{value:'Circle'}});
 const nav=screen.getByRole('navigation',{name:'Practice questions'});
 expect(nav.querySelectorAll('a')).toHaveLength(10);
 fireEvent.change(screen.getByLabelText('Filter questions by grade'),{target:{value:'4'}});
 expect(nav.querySelectorAll('a')).toHaveLength(0);
 fireEvent.click(screen.getByRole('button',{name:'Show all shapes and grades'}));
 expect(nav.querySelectorAll('a')).toHaveLength(60);
 fireEvent.change(screen.getByLabelText('Filter questions by shape'),{target:{value:'Square'}});
 expect(nav.querySelectorAll('a')).toHaveLength(4);
 go('/practice/circle-2');expect(screen.getByLabelText('Filter questions by shape')).toHaveValue('all');
});
it('checks perimeter in linear units instead of square units',()=>{
 location.hash='/practice/perimeter-1';render(<App/>);
 expect(screen.getByRole('img',{name:/Rectangle.*Length 5 cm.*Width 3 cm/})).toBeInTheDocument();
 expect(screen.queryByText('Perimeter = 16 cm')).toBeNull();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'16'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));
 expect(screen.getByRole('status')).toHaveTextContent('distance around a boundary');
 fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm'}});fireEvent.click(screen.getByRole('button',{name:'Check again'}));expect(screen.getByText('Perimeter = 16 cm')).toBeInTheDocument();
});
it('checks circumference independently of circle area',()=>{
 location.hash='/practice/circumference-1';render(<App/>);
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'28.26'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));
 expect(screen.getByRole('status')).toHaveTextContent('2 × 3.14 × radius');
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'18.84'}});fireEvent.click(screen.getByRole('button',{name:'Check again'}));expect(screen.getByText('Circumference ≈ 18.84 cm')).toBeInTheDocument();
});
it('shows static parallelogram and trapezoid diagrams without giving away their answers',()=>{
 location.hash='/practice/parallelogram-1';render(<App/>);
 expect(screen.getByRole('img',{name:/Parallelogram.*Base 6 cm.*height 4 cm/i})).toBeInTheDocument();expect(screen.queryByText('Area = 24 cm²')).toBeNull();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'24'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));expect(screen.getByText('Area = 24 cm²')).toBeInTheDocument();
 go('/practice/trapezoid-1');expect(screen.getByRole('img',{name:/Trapezoid.*Parallel bases 4 cm and 8 cm/})).toBeInTheDocument();expect(screen.queryByText('Area = 18 cm²')).toBeNull();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:'18'}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));expect(screen.getByText('Area = 18 cm²')).toBeInTheDocument();
});
it('lists ten real-world Grade 8 questions and filters the curved shapes',()=>{
 location.hash='/';render(<App/>);
 fireEvent.change(screen.getByLabelText('Choose a grade level'),{target:{value:'8'}});
 expect(screen.getByRole('status')).toHaveTextContent('10 questions available');
 const nav=screen.getByRole('navigation',{name:'Practice questions'});expect(nav.querySelectorAll('a')).toHaveLength(10);
 for(const title of ['Fill a juice can','Soil for a plant pot','Fill an ice-cream cone','Space inside a party hat','Inflate a round balloon','Make a clay ball'])expect(nav).toHaveTextContent(title);
 fireEvent.change(screen.getByLabelText('Filter questions by shape'),{target:{value:'Cone'}});expect(nav.querySelectorAll('a')).toHaveLength(3);
 go('/practice/cone-1');expect(screen.getByRole('heading',{name:'Fill an ice-cream cone'})).toBeInTheDocument();expect(screen.getByRole('link',{name:/Fill an ice-cream cone/})).toHaveAttribute('aria-current','page');
});
it.each([
 ['cylinder-1','339.12'],['cylinder-2','1130.40'],['cone-1','113.04'],['cone-2','923.16'],['sphere-1','4186.67'],['sphere-2','179.50'],
])('completes and resumes the real-world problem %s', (id,answer)=>{
 location.hash=`/practice/${id}`;const app=render(<App/>);
 expect(screen.getByText('GEOMETRY IN REAL LIFE')).toBeInTheDocument();
 expect(screen.queryByText(`Volume ≈ ${answer} cm³`)).toBeNull();
 expect(screen.queryByText('Interactive prism')).toBeNull();
 expect(screen.getByRole('img')).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Your answer'),{target:{value:answer}});fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm²'}});fireEvent.click(screen.getByRole('button',{name:'Check my answer'}));expect(screen.getByRole('status')).toHaveTextContent('cubic centimeters');
 fireEvent.change(screen.getByLabelText('Unit'),{target:{value:'cm³'}});fireEvent.click(screen.getByRole('button',{name:'Check again'}));expect(screen.getByText(`Volume ≈ ${answer} cm³`)).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Finish question'}));app.unmount();render(<App/>);expect(screen.getByText(`Volume ≈ ${answer} cm³`)).toBeInTheDocument();expect(screen.getByText('1 of 60 completed')).toBeInTheDocument();
});
it('distinguishes diameter from radius and supports a solution-assisted Grade 8 answer',()=>{
 location.hash='/practice/sphere-2';render(<App/>);
 expect(screen.getByRole('img')).toHaveAccessibleName('Sphere. Diameter 7 cm. Use π = 3.14.');
 expect(screen.getByText('d = 7 cm')).toBeInTheDocument();
 expect(screen.queryByText('Volume ≈ 179.50 cm³')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'A little hint, please'}));fireEvent.click(screen.getByRole('button',{name:'Show me how it works'}));expect(screen.getByText('Volume ≈ 179.50 cm³')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Finish question'}));expect(JSON.parse(localStorage.getItem(practiceStorageKey)!).items['sphere-2']).toMatchObject({hints:1,revealed:true,stage:'done'});
});
it('offers the exact problem walkthrough before any attempt and records help without completing it',()=>{
 render(<App/>);
 fireEvent.click(screen.getByRole('button',{name:'Watch example video'}));
 expect(screen.getByRole('heading',{name:'A step-by-step explanation'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'Pause explanation'})).toBeInTheDocument();
 const saved=JSON.parse(localStorage.getItem(practiceStorageKey)!).items['area-1'];
 expect(saved.revealed).toBe(true);
 expect(saved.attempts).toHaveLength(0);
 expect(saved.stage).toBe('predict');
 fireEvent.click(screen.getByRole('button',{name:'Try my answer'}));
 expect(screen.queryByRole('heading',{name:'A step-by-step explanation'})).toBeNull();
 expect(screen.getByLabelText('Your answer')).toHaveFocus();
});
