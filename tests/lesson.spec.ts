import {test,expect,type Page} from '@playwright/test';
async function answer(page:Page,value:string,unit:string){
 await page.getByLabel('Your answer',{exact:true}).fill(value);
 await page.getByRole('combobox',{name:/^Unit/}).selectOption(unit);
 await page.getByRole('button',{name:/Check my answer|Check again/}).click();
}
async function narrow(page:Page){
 await page.setViewportSize({width:360,height:780});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
}
test('revise, finish, resume, and clear a worksheet',async({page})=>{
 await page.goto('/#/lesson/a02');
 await answer(page,'6','cm³');
 await expect(page.getByRole('status')).toContainText('Hint 1');
 await page.reload();await expect(page.getByRole('button',{name:'Check again'})).toBeVisible();
 await answer(page,'8','cm³');await expect(page.getByText('Volume = 8 cm³')).toBeVisible();
 await page.getByRole('button',{name:'Finish question'}).click();await page.reload();
 await expect(page.getByText('Completed with hints.')).toBeVisible();
 await page.getByRole('link',{name:'My progress',exact:true}).click();
 await page.getByRole('button',{name:'Clear this browser’s progress'}).click();
 await page.getByRole('button',{name:'Keep my progress'}).click();
 await expect(page.getByText('Completed with hints.')).toBeVisible();
 await page.getByRole('button',{name:'Clear this browser’s progress'}).click();
 await page.getByRole('button',{name:'Clear progress',exact:true}).click();
 await expect(page.getByText('Your first discovery is waiting.')).toBeVisible();
});
test('narrow layout, unknown route, and keyboard navigation',async({page})=>{
 await page.goto('/#/lesson/a02');await narrow(page);
 await page.keyboard.press('Tab');await expect(page.getByText('Skip to content')).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();
 await page.goto('/#/lesson/missing');await expect(page.getByRole('heading',{name:'That lesson isn’t here yet.'})).toBeVisible();
});
test('storage denial preserves worksheet completion',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('denied');};Storage.prototype.setItem=()=>{throw new Error('denied');};});
 await page.goto('/#/lesson/a02');await expect(page.getByText(/Progress will not be saved/)).toBeVisible();
 await answer(page,'8','cm³');await page.getByRole('button',{name:'Finish question'}).click();
 await expect(page.getByText('Question completed.',{exact:true})).toBeVisible();
});
test('sidebar navigation preserves completion and filters questions',async({page})=>{
 await page.goto('/#/practice/area-1');
 const sidebar=page.getByRole('navigation',{name:'Practice questions'});
 await expect(sidebar.getByRole('link',{name:/Count the square tiles/})).toHaveAttribute('aria-current','page');
 await answer(page,'6','cm²');await page.getByRole('button',{name:'Finish question'}).click();
 await sidebar.getByRole('link',{name:/Wrap a package/}).click();
 await answer(page,'52','cm²');await page.getByRole('button',{name:'Finish question'}).click();
 await page.reload();await expect(page.getByText('2 of 60 completed')).toBeVisible();
 await page.getByLabel('Filter questions by grade').selectOption('4');await expect(sidebar.getByRole('link')).toHaveCount(10);
 await sidebar.getByRole('link',{name:/Count the square tiles/}).click();await expect(page.getByText('Area = 6 cm²')).toBeVisible();await narrow(page);
});
test('curved solids offer formula help and save completion',async({page})=>{
 await page.goto('/#/');await page.getByLabel('Choose a grade level').selectOption('8');
 const nav=page.getByRole('navigation',{name:'Practice questions'});await expect(nav.getByRole('link')).toHaveCount(10);
 await nav.getByRole('link',{name:/Make a clay ball/}).click();
 await page.getByRole('button',{name:'Show formula',exact:true}).click();
 await expect(page.getByText('Radius = diameter ÷ 2.',{exact:true})).toBeVisible();
 await answer(page,'179.50','cm³');await page.getByRole('button',{name:'Finish question'}).click();
 await page.reload();await expect(page.getByText('Volume ≈ 179.50 cm³')).toBeVisible();await narrow(page);
});
test('every class has ten questions',async({page})=>{
 await page.goto('/#/');const nav=page.getByRole('navigation',{name:'Practice questions'});
 for(const grade of ['4','5','6','7','8','geometry']){await page.getByLabel('Choose a grade level').selectOption(grade);await expect(nav.getByRole('link')).toHaveCount(10);}
});
test('three incorrect attempts open a controllable tutor and mark assisted completion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/practice/triangle-1');
 for(let i=0;i<3;i++)await answer(page,'24','cm²');
 const tutor=page.getByRole('region',{name:'A step-by-step explanation'});
 await expect(tutor).toBeVisible();await expect(tutor.getByLabel('Less motion')).toBeChecked();
 await tutor.getByRole('button',{name:'Pause explanation',exact:true}).click();
 await expect(tutor.getByRole('button',{name:'Play explanation',exact:true})).toBeVisible();
 await tutor.getByRole('button',{name:'Next',exact:true}).click();
 await expect(tutor.locator('.tutor-step-badge')).toContainText('Step 2 of');
 await narrow(page);
 await tutor.getByRole('button',{name:'Try my answer',exact:true}).click();
 await expect(page.getByLabel('Your answer',{exact:true})).toBeFocused();
 await answer(page,'12','cm²');await page.getByRole('button',{name:'Finish question'}).click();
 await expect(page.getByText('Completed with a worked solution.')).toBeVisible();
});
