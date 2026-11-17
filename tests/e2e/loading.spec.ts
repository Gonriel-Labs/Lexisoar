import {test,expect} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
test('initial Home defers training sections and records cold browser timing',async({page},info)=>{
 const scripts:string[]=[],requests:string[]=[];page.on('request',r=>{requests.push(r.url());if(r.resourceType()==='script')scripts.push(r.url());});await page.goto('/');await expect(page.getByRole('heading',{name:'Ready to practise?'})).toBeVisible();
 expect(requests.some(u=>u.endsWith('/api/chapters'))).toBe(false);
 expect(scripts.some(u=>/LegacyApp-|ProgressView-|ChapterPlayer-|StoriesView-|VocabularyView-|GrammarView-/.test(u))).toBe(false);
 const measured=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation').map(e=>e.toJSON()),resources:performance.getEntriesByType('resource').map(e=>e.toJSON())}));mkdirSync('output/verification',{recursive:true});writeFileSync(`output/verification/v09-loading-${info.project.name}.json`,JSON.stringify({conditions:'Fresh Playwright browser context; local test server, no network throttling; not production field data',scripts,measured},null,2));
 await page.goto('/?view=progress');await expect(page.locator('.progress-dashboard')).toBeVisible();expect(scripts.some(u=>/ProgressView-/.test(u))).toBe(true);
});
test('a failed deferred download provides a safe way home',async({page})=>{
 await page.route(/\/assets\/ProgressView-[^/]+\.js$/,r=>r.abort());await page.goto('/?view=progress');await expect(page.getByRole('heading',{name:'This section could not open.'})).toBeVisible();await expect(page.getByRole('button',{name:'Reload section'})).toBeVisible();await page.getByRole('link',{name:'Return home',exact:true}).click();await expect(page.getByRole('heading',{name:'Ready to practise?'})).toBeVisible();
});
