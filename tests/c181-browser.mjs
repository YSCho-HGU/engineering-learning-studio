import "./c211-model.mjs";
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const problems=[];
for(const width of [390,1280]){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 await ctx.addInitScript(()=>localStorage.setItem('els-theme-v2','neutral-dark'));
 const page=await ctx.newPage();
 page.on('pageerror',e=>problems.push(width+' JS error: '+e.message));
 await page.goto('http://127.0.0.1:8765/c-programming/',{waitUntil:'networkidle'});
 const cards=page.locator('#available-chapters .path-card');
 await page.locator('#available-count').waitFor({state:'visible'});
 const catalogResponse=await page.request.get('http://127.0.0.1:8765/c-programming/course-catalog.json');
 const catalog=await catalogResponse.json();
 const published=catalog.chapters.filter(c=>c.published);
 await page.waitForFunction(expected=>document.querySelectorAll('#available-chapters .path-card').length===expected,published.length);
 if(await cards.count()!==published.length)problems.push(width+' published cards do not match catalog');
 if(catalog.chapters.length!==19||published.length!==10)problems.push(width+' catalog public state mismatch');
 if(!catalog.chapters.every(c=>/^\.\/[a-z0-9-]+\/$/.test(c.url)))problems.push(width+' invalid catalog route');

 const chapters=await cards.locator('.number').allTextContents();
 if(chapters.length!==published.length||!chapters.every((value,i)=>value.includes('Chapter '+published[i].chapter)))problems.push(width+' catalog card order incorrect: '+chapters);
 if(await page.getByText('세 단원을 하나의 흐름으로').count())problems.push(width+' obsolete heading');
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3))problems.push(width+' home horizontal scroll');

 if(await page.locator('a[href*="quick-labs"]').count())problems.push(width+' unexpected Quick Labs link');
 const fullUnit=page.locator('#units a.unit-live');
 if(await fullUnit.count()!==published.length)problems.push(width+' published roadmap count mismatch');
 if(await fullUnit.first().getAttribute('href')!=='./arrays/')problems.push(width+' roadmap card destination incorrect');
 if(await page.locator('#course-overview-details').evaluate(e=>e.open))problems.push(width+' overview should begin collapsed');
 await page.locator('#course-overview-details > summary').click();
 if(!await page.locator('#course-overview-details').evaluate(e=>e.open))problems.push(width+' roadmap link did not open overview');
 if(await page.locator('#units .unit').count()!==19)problems.push(width+' expected 19 roadmap chapters');
 const groupHeads=await page.locator('#units .course-group h3').allTextContents();
 if(groupHeads.join('|')!=='기초 문법|배열 · 함수|포인터 · 구조체 · 메모리|자료구조 · 종합 응용')problems.push(width+' course overview grouping incorrect: '+groupHeads.join('|'));
 const groupCounts=await page.locator('#units .course-group .unit').count();
 if(groupCounts!==19)problems.push(width+' grouped course count mismatch');
 const liveCards=page.locator('#units a.unit-live'),pendingCards=page.locator('#units article.unit-pending');
 if(await liveCards.count()!==published.length)problems.push(width+' catalog published cards required');
 if(await pendingCards.count()!==catalog.chapters.length-published.length)problems.push(width+' catalog pending cards required');
 if(await page.locator('.course-availability .availability-item').count()!==2)problems.push(width+' status legend missing');
 if(await page.locator('#available-overview-count').innerText()!=='10개')problems.push(width+' published count mismatch');
 if(await page.locator('#pending-overview-count').innerText()!=='9개')problems.push(width+' pending count mismatch');
 if(await pendingCards.locator('a').count())problems.push(width+' pending cards must not contain links');
 if(await liveCards.locator('.unit-status.live').count()!==published.length)problems.push(width+' published badges missing');
 if(await pendingCards.locator('.unit-status.pending').count()!==catalog.chapters.length-published.length)problems.push(width+' pending badges missing');

 await page.goto('http://127.0.0.1:8765/c-programming/#roadmap',{waitUntil:'networkidle'});
 if(!await page.locator('#course-overview-details').evaluate(e=>e.open))problems.push(width+' direct #roadmap link did not open overview');

 await page.goto('http://127.0.0.1:8765/c-programming/dynamic-memory/',{waitUntil:'networkidle'});
 const heap=page.locator('.dm-heap');
 await heap.waitFor();
 if(await page.locator('#lesson-nav details[data-group="core"]').count()!==1 || await page.locator('#lesson-nav details[data-group="advanced"]').count()!==1)problems.push(width+' core / optional groups missing');
 await heap.locator('[data-phase=used]').click();
 if(!(await heap.locator('#dm-detail').innerText()).includes('값 10'))problems.push(width+' selected cell value wrong');
 await heap.locator('#dm-cells .dm-cell').nth(3).click();
 if(!(await heap.locator('#dm-detail').innerText()).includes('0x100C'))problems.push(width+' pointer address incorrect');
 await heap.locator('[data-phase=released]').click();
 if(!(await heap.locator('#dm-pointer-value').innerText()).includes('NULL'))problems.push(width+' free pointer state incorrect');
 await heap.locator('.dm-leak summary').click();
 await heap.locator('[data-leak=lost]').click();
 if(await heap.locator('.dm-leak-block.lost').count()!==1)problems.push(width+' leak not visible');
 await heap.locator('[data-leak=clean]').click();
 if(await heap.locator('.dm-leak-block.freed').count()!==2)problems.push(width+' cleanup state wrong');
 await heap.locator('#dm-play').click();
 await page.waitForTimeout(1600);
 if(await heap.getAttribute('data-phase')!=='used')problems.push(width+' playback did not progress');
 await page.waitForTimeout(1500);
 if(await heap.getAttribute('data-phase')!=='released')problems.push(width+' playback did not release');
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3))problems.push(width+' lab horizontal scroll');
 await page.screenshot({path:'qa-dynamic-memory-'+width+'.png',fullPage:true});
 await page.goto('http://127.0.0.1:8765/c-programming/dynamic-memory/practice/',{waitUntil:'networkidle'});
 const help=page.locator('.cp-guided-lab');
 if(!await help.isVisible())problems.push(width+' P1 coaching missing');
 const hint=help.locator('.cp-guided-reveal').first();
 await hint.click();
 if(!await help.locator('.cp-guided-hint').first().isVisible())problems.push(width+' hint not revealed');
 await page.locator('.cp-nav-item').nth(1).click();
 if(!await help.isVisible())problems.push(width+' P2 coaching missing');
 await page.locator('.cp-nav-item').nth(2).click();
 if(!await help.isVisible())problems.push(width+' P3 coaching missing');
 await page.locator('.cp-nav-item').nth(3).click();
 if(await help.isVisible())problems.push(width+' P4 coaching should be hidden');
 await page.screenshot({path:'qa-c-practice-'+width+'.png',fullPage:true});
 await page.goto('http://127.0.0.1:8765/c-programming/admin/',{waitUntil:'networkidle'});
 if(await page.locator('#chapters').isVisible())problems.push(width+' administrator settings shown without authentication');
 await page.waitForURL(/\/admin\//,{timeout:10000});
 if(await page.locator('#admin-access').count()!==1)problems.push(width+' integrated owner sign-in missing');
 if(await page.locator('#editor:visible').count())problems.push(width+' protected editor visible before authentication');

 // AI Coding's current six-module experience has its own dedicated browser contract.
 // The retired #11-2/#11-5/#11-7 content is not part of the current Chapter 21 UI.

 await ctx.close();
}
await browser.close();
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log('PASS: chronological cards, 181 heap state, pointer addresses, leak cleanup, playback and P1-P3 hints at 390/1280px.');

await import('./c211-experience-browser.mjs');
