import {test,expect} from '@playwright/test';

test('chooses and changes a level without losing completed practice',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?view=levels');
 await expect(page.getByRole('heading',{name:'Learning levels'})).toBeVisible();
 await page.getByRole('button',{name:'A1 Introduce yourself'}).click();
 await expect(page.getByRole('heading',{name:'A1 learning path'})).toBeVisible();
 const unit=page.locator('.route-unit').filter({has:page.getByRole('heading',{name:'My first class'})});
 await unit.getByRole('button',{name:/^Reading/}).click();
 await page.getByRole('radio',{name:'Room three'}).check();
 await page.getByRole('button',{name:'Save response'}).click();
 await expect(page.getByText('Response saved.')).toBeVisible();
 await page.reload();
 await expect(page.getByRole('radio',{name:'Room three'})).toBeChecked();
 await page.getByRole('button',{name:'Back to learning path'}).focus();
 await page.keyboard.press('Enter');
 await page.getByRole('button',{name:'C2 Interpret ambiguity'}).click();
 await expect(page.getByRole('heading',{name:'C2 learning path'})).toBeVisible();
 await page.getByRole('button',{name:'A1 Introduce yourself'}).click();
 await expect(unit.getByRole('button',{name:/Reading Completed/})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('path-light.png'),fullPage:true});
 if(testInfo.project.name==='desktop'){
  await page.getByRole('button',{name:'Use dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.screenshot({path:testInfo.outputPath('path-dark.png'),fullPage:true});
 }
});
