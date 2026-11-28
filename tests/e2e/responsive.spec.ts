import {test,expect} from '@playwright/test';

const widths=[
 {name:'320',width:320,height:740},{name:'390',width:390,height:844},
 {name:'768',width:768,height:1024},{name:'1024',width:1024,height:768},
 {name:'1440',width:1440,height:900},{name:'landscape',width:844,height:390},
 {name:'zoom-reflow',width:720,height:450},
];
const pages=['home','explore','levels','stories','practice','vocabulary','grammar','progress','settings'];
for(const viewport of widths){
 test('responsive audit '+viewport.name,async({page},info)=>{
  await page.setViewportSize(viewport);
  await page.emulateMedia({reducedMotion:'reduce'});
  const findings:string[]=[];
  async function measure(name:string){
   const result=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
   if(result.scroll>result.width+1)findings.push(name+': '+result.scroll+' > '+result.width);
  }
  for(const view of pages){
   await page.goto('/?view='+view);
   await expect(page.locator('main h1, .legacy-host h1').first()).toBeVisible();
   if(view==='levels'){
    await page.getByRole('button',{name:'A1 Introduce yourself'}).click();
    await expect(page.getByRole('heading',{name:'A1 learning path'})).toBeVisible();
    await expect(page.getByText('Start activity',{exact:true})).toHaveCount(0);
    await page.getByRole('button',{name:'Explore all levels'}).click();
    await expect(page.getByRole('region',{name:'All levels'}).locator('summary')).toHaveCount(12);
    await measure('level index');
    await page.getByRole('button',{name:'Back to learning path'}).click();
    if(['390','768','1440'].includes(viewport.name))await page.screenshot({path:info.outputPath('levels.png'),fullPage:true});
    await measure(view);
    await page.getByRole('button',{name:'Use dark theme'}).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await measure('levels dark');
    await page.getByRole('button',{name:'Use light theme'}).click();
    await page.locator('.route-activity').filter({hasText:'Which room is the class in?'}).click();
    await expect(page.getByRole('button',{name:'Save response'})).toBeVisible();
    await measure('level activity');
    const answer=page.getByRole('radio').first();
    await answer.focus();
    await page.keyboard.press('Space');
    await page.getByRole('button',{name:'Save response'}).click();
    await expect(page.getByText('Response saved.',{exact:true})).toBeVisible();
   }else{
    await measure(view);
    if(view==='stories'){
     const start=page.getByRole('button',{name:/start story|start again/i}).first();
     await start.click();
     await expect(page.getByRole('dialog')).toBeVisible();
     await measure('story setup');
     await page.getByRole('button',{name:/begin story/i}).click();
     await expect(page.getByRole('button',{name:/pause.*exit/i})).toBeVisible();
     await measure('story player');
    }
   }
  }
  await page.route('**/api/session',route=>route.fulfill({json:{remote:true,needsLogin:true,csrf:''}}));
  await page.goto('/');
  await expect(page.getByRole('link',{name:/google/i})).toBeVisible();
  await measure('login');
  await info.attach('overflow findings',{body:JSON.stringify(findings),contentType:'application/json'});
  expect(findings).toEqual([]);
 });
}
