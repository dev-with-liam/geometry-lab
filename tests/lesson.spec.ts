import {test,expect} from '@playwright/test';
test('predict, inspect, revise, finish, resume, and clear',async({page})=>{
 await page.goto('/#/lesson/a02');await expect(page.getByText('Volume = 8 cm³')).toHaveCount(0);
 await page.getByLabel('Your prediction').fill('6');await page.getByRole('button',{name:'Check my prediction'}).click();
 await page.getByRole('button',{name:'Geometry tools'}).click();await page.getByRole('button',{name:'Separate layers',exact:true}).click();await page.getByRole('button',{name:'2D layers',exact:true}).click();await expect(page.getByText('Layer 2',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Remove a layer',exact:true}).click();await expect(page.getByText('Layer 2',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Add a layer',exact:true}).click();
 await page.getByRole('button',{name:'Top',exact:true}).click();await page.getByRole('button',{name:'Reset view',exact:true}).click();await expect(page.getByRole('button',{name:'Perspective',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.reload();await expect(page.getByRole('button',{name:'Check again'})).toBeVisible();await page.getByLabel('Your prediction').fill('8');await page.getByRole('button',{name:'Check again'}).click();await expect(page.getByText('Volume = 8 cm³')).toBeVisible();
 await page.getByRole('button',{name:/Finish discovery/}).click();await page.reload();await expect(page.getByRole('heading',{name:'You found the hidden space.'})).toBeVisible();
 await page.getByRole('link',{name:'My progress',exact:true}).click();await page.getByRole('button',{name:'Clear this browser’s progress'}).click();await page.getByRole('button',{name:'Keep my progress'}).click();await expect(page.getByText('Completed with a worked solution.')).toBeVisible();await page.getByRole('button',{name:'Clear this browser’s progress'}).click();await page.getByRole('button',{name:'Clear progress',exact:true}).click();await expect(page.getByText('Your first discovery is waiting.')).toBeVisible();
});
test('narrow layout, unknown route, and keyboard navigation',async({page})=>{await page.setViewportSize({width:360,height:780});await page.goto('/#/lesson/a02');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.keyboard.press('Tab');await expect(page.getByText('Skip to content')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();await page.goto('/#/lesson/missing');await expect(page.getByRole('heading',{name:'That lesson isn’t here yet.'})).toBeVisible();});
test('storage and WebGL denial preserve the lesson',async({page})=>{await page.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('denied');};Storage.prototype.setItem=()=>{throw new Error('denied');};const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args:Parameters<typeof original>){if(String(args[0]).includes('webgl'))return null;return original.apply(this,args);} as typeof original;});await page.goto('/#/lesson/a02');await expect(page.getByText(/Progress will not be saved/)).toBeVisible();await page.getByRole('button',{name:'Geometry tools'}).click();await page.getByRole('button',{name:'2D layers',exact:true}).click();await expect(page.getByText('Layer 1',{exact:true})).toBeVisible();await page.getByLabel('Your prediction').fill('8');await page.getByRole('button',{name:'Check my prediction'}).click();await expect(page.getByText('Volume = 8 cm³')).toBeVisible();});
test('sidebar questions preserve independent completion and support narrow screens',async({page})=>{
 await page.goto('/#/practice/area-1');
 const sidebar=page.getByRole('navigation',{name:'Practice questions'});
 await expect(sidebar.getByRole('link',{name:/Count the square tiles/})).toHaveAttribute('aria-current','page');
 await page.getByLabel('Your answer').fill('6');await page.getByLabel('Unit',{exact:true}).selectOption('cm²');await page.getByRole('button',{name:'Check my answer'}).click();await page.getByRole('button',{name:'Finish question'}).click();
 await sidebar.getByRole('link',{name:/Wrap a package/}).click();await expect(page.getByText('Surface area = 52 cm²')).toHaveCount(0);
 await page.getByLabel('Your answer').fill('52');await page.getByLabel('Unit',{exact:true}).selectOption('cm²');await page.getByRole('button',{name:'Check my answer'}).click();await page.getByRole('button',{name:'Finish question'}).click();
 await page.reload();await expect(page.getByText('2 of 60 completed')).toBeVisible();
 await page.getByLabel('Filter questions by grade').selectOption('4');await expect(sidebar.getByRole('link')).toHaveCount(10);
 await sidebar.getByRole('link',{name:/Count the square tiles/}).click();await expect(page.getByText('Area = 6 cm²')).toBeVisible();
 await page.setViewportSize({width:360,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Grade 8 offers real-world curved solids and saves completion',async({page})=>{
 await page.goto('/#/');await page.getByLabel('Choose a grade level').selectOption('8');
 await expect(page.getByText('10 questions available')).toBeVisible();
 const nav=page.getByRole('navigation',{name:'Practice questions'});await expect(nav.getByRole('link')).toHaveCount(10);
 await nav.getByRole('link',{name:/Make a clay ball/}).click();
 await expect(page.getByText('GEOMETRY IN REAL LIFE')).toBeVisible();
 await page.getByRole('button',{name:'Geometry tools'}).click();await page.getByRole('button',{name:'Find the radius'}).click();await expect(page.getByRole('img')).toHaveAccessibleName('Sphere model: diameter 7 cm, radius 3.5 cm.');
 await page.getByLabel('Your answer').fill('179.50');await page.getByLabel('Unit',{exact:true}).selectOption('cm³');await page.getByRole('button',{name:'Check my answer'}).click();await page.getByRole('button',{name:'Finish question'}).click();
 await page.reload();await expect(page.getByText('Volume ≈ 179.50 cm³')).toBeVisible();
 await page.setViewportSize({width:360,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('every class has ten questions and the animation respects motion settings',async({page})=>{
 await page.goto('/#/');
 const nav=page.getByRole('navigation',{name:'Practice questions'});
 for(const grade of ['4','5','6','7','8','geometry']){await page.getByLabel('Choose a grade level').selectOption(grade);await expect(nav.getByRole('link')).toHaveCount(10);}
 await page.goto('/#/practice/g8-earth');await page.emulateMedia({reducedMotion:'no-preference'});
 await page.getByRole('button',{name:'Play animation'}).click();await expect(page.getByText('STEP 2 OF 3')).toBeVisible({timeout:4000});await page.getByRole('button',{name:'Pause animation'}).click();
 await page.getByLabel('Less motion').check();await expect(page.getByRole('button',{name:'Play animation'})).toBeDisabled();
 await page.getByRole('button',{name:'Next step'}).click();await expect(page.getByText('STEP 3 OF 3')).toBeVisible();
 await page.setViewportSize({width:360,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'test-results/earth-mobile.png',fullPage:true});
 await page.goto('/#/practice/g6-fence');await expect(page.getByLabel('Less motion')).toBeChecked();await expect(page.getByRole('button',{name:'Play animation'})).toBeDisabled();
 await page.getByRole('button',{name:'Next step'}).click();await page.getByRole('button',{name:'Next step'}).click();
 await expect(page.getByText(/Both need paint/)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('3D simulation changes visibly, pauses, scrubs, and supports direct cube operations',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/#/lesson/a02');
 const canvas=page.locator('.simulation-stage canvas');await expect(canvas).toBeVisible();
 const empty=await canvas.screenshot();
 await page.getByRole('button',{name:'Add a layer',exact:true}).click();
 await expect(page.getByText('4 cubes placed · 1 complete layer')).toBeVisible();
 const filled=await canvas.screenshot();expect(filled.equals(empty)).toBe(false);
 await page.getByRole('button',{name:'Play animation',exact:true}).click();
 await page.waitForTimeout(500);await page.getByRole('button',{name:'Pause animation'}).click();
 const timeline=page.getByRole('slider',{name:'Animation timeline'}),paused=await timeline.inputValue();
 await page.waitForTimeout(300);expect(await timeline.inputValue()).toBe(paused);
 await timeline.fill('1.5');await expect(page.getByRole('heading',{name:'Build one complete layer'})).toBeVisible();
 await page.getByRole('button',{name:'Front',exact:true}).click();
 await page.setViewportSize({width:360,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
