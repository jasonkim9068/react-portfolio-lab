import {test, expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const shots = new URL('../docs/screenshots/', import.meta.url);
const cases = [
 ['dispatch','Dispatch Desk','01-dispatch.png'],
 ['qa','Release Proof','02-release-proof.png'],
 ['manual','Field Manual','03-field-manual.png'],
];

async function screenshot(page, name) {
  await mkdir(shots, {recursive:true});
  await page.screenshot({path:fileURLToPath(new URL(name, shots)),fullPage:true,animations:'disabled'});
}
async function assertLoaded(page, title, errors) {
  await expect(page).toHaveTitle(title + ' | React Portfolio Lab');
  await expect(page.getByRole('link',{name:title,exact:true})).toHaveAttribute('aria-current','page');
  await expect(page.getByRole('status').filter({hasText:'Opening '+title})).toHaveCount(0);
  await expect(page.getByRole('link',{name:'React Portfolio Lab'})).toBeVisible();
  expect(errors).toEqual([]);
}
test('launcher screenshot and accessible demo navigation', async ({page})=>{
  await page.setViewportSize({width:1360,height:900});
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Three workflows. Built in React.'})).toBeVisible();
  await screenshot(page,'00-portfolio.png');
  const nav=page.getByRole('navigation',{name:'Demos'});
  for(const [,label] of cases) {
    await nav.getByRole('link',{name:label,exact:true}).click();
    await expect(page).toHaveTitle(label + ' | React Portfolio Lab');
  }
  await page.goBack();
  await expect(page).toHaveTitle('Release Proof | React Portfolio Lab');
});
for(const [key,title,name] of cases) {
  test(title+' opens at desktop and 390px without page overflow',async({page})=>{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewportSize({width:1360,height:950});
    await page.goto('/#'+key);
    await assertLoaded(page,title,errors);
    const demo = page.locator('#root > :not(.lab-bar):not(.lab-loading)');
    await expect(demo).toBeVisible();
    await screenshot(page,name);
    await page.setViewportSize({width:390,height:844});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    if(key==='manual') await screenshot(page,'04-mobile.png');
    expect(errors).toEqual([]);
  });
}

