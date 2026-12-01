import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test('dispatch rejects overlapping work and tracks completion', async({page})=>{
 await page.goto('/#dispatch');
 await page.getByLabel('Start time').fill('12:30');
 await page.getByRole('button',{name:'Save assignment'}).click();
 await expect(page.getByRole('alert')).toContainText('Overlap with FS-1046');
 await page.getByLabel('Start time').fill('10:00');
 await page.getByRole('button',{name:'Save assignment'}).click();
 await page.getByRole('button',{name:'Mark on site'}).click();
 await page.getByRole('button',{name:'Complete job'}).click();
 await expect(page.getByText('Done',{exact:true}).first()).toBeVisible();
});
test('release gate requires evidence and exports the decision', async({page})=>{
 await page.goto('/#qa');
 await expect(page.getByRole('heading',{name:'Hold release'})).toBeVisible();
 const retest=page.getByRole('button',{name:'Mark retest passed'});
 await expect(retest).toBeDisabled();
 await expect(page.getByRole('button',{name:'Waive case'})).toHaveCount(0);
 await page.getByLabel('Retest result',{exact:true}).fill('One invoice after retry.');
 await retest.click();
 await page.getByRole('button',{name:/RP-113/}).click();
 await page.getByLabel('Retest result',{exact:true}).fill('Scheduled export matches Chicago timezone.');
 await retest.click();
 await expect(page.getByRole('heading',{name:'Review exceptions'})).toBeVisible();
 await page.getByRole('button',{name:/RP-131/}).click();
 await page.getByLabel(/waiver reason/).fill('Delivery is unaffected; tracked for the next release.');
 await page.getByRole('button',{name:'Waive case'}).click();
 await expect(page.getByRole('heading',{name:'Ready to ship'})).toBeVisible();
 const downloaded=page.waitForEvent('download');
 await page.getByRole('button',{name:/Download decision/}).click();
 const file=await downloaded;
 const report=JSON.parse(await readFile(await file.path(),'utf8'));
 expect(report.decision).toBe('Ready to ship');
 expect(report.cases.find(c=>c.id==='RP-131').status).toBe('Waived');
});
test('offline search explains a match and respects source filters', async({page})=>{
 await page.goto('/#manual');
 await page.getByRole('button',{name:'duplicate work record',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Resolve a duplicate work record',exact:true})).toBeVisible();
 await expect(page.getByText(/FM-307 §4.2 · rev 2.4/).first()).toBeVisible();
 await page.getByText(/^Why this matched/).first().click();
 await page.getByLabel('Source category').selectOption({label:'Equipment'});
 await expect(page.getByText(/^No matches here[.]/)).toBeVisible();
});
