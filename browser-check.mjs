import { chromium, firefox, webkit } from 'playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const out=new URL('./artifacts/',import.meta.url);
const fixtures=JSON.parse(await readFile(new URL('./fixtures.json',import.meta.url),'utf8'));
await mkdir(out,{recursive:true});
const report=[];
const inspect=page=>page.locator('section').evaluateAll(sections=>sections.map(s=>{
 const el=s.querySelector('.sample');
 if(!el)return {id:s.id,error:'missing sample'};
 return {id:s.id,text:el.textContent,direction:getComputedStyle(el).direction,horizontalOverflow:el.scrollWidth>el.clientWidth+1,verticalOverflow:el.scrollHeight>el.clientHeight+1};
}));
const valid=cases=>cases.length===fixtures.cases.length&&fixtures.cases.every(f=>cases.filter(c=>c.id===f.id&&c.text===f.text&&c.direction===f.direction&&!c.error&&!c.horizontalOverflow&&!c.verticalOverflow).length===1);
for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 let browser;
 try{
  browser=await engine.launch();
  for(const width of [320,390,768,1280]){
   const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1});
   await page.goto(new URL('./preview.html',import.meta.url).href);
   await page.evaluate(()=>document.fonts.ready);
   const cases=await inspect(page);
   await page.screenshot({path:fileURLToPath(new URL(name+'-'+width+'.png',out)),fullPage:true});
   if(name==='chromium'&&width===390)await page.pdf({path:fileURLToPath(new URL('chromium.pdf',out)),format:'A4',preferCSSPageSize:true});
   const target=page.locator('#joining .sample');
   await target.evaluate(el=>{el.dir='ltr';});
   const directionCases=await inspect(page);
   const directionDetected=!valid(directionCases)&&directionCases.find(c=>c.id==='joining')?.direction==='ltr';
   await target.evaluate(el=>{el.dir='rtl';el.style.width='1px';el.style.whiteSpace='nowrap';el.style.overflow='hidden';});
   const overflowCases=await inspect(page);
   const overflowDetected=!valid(overflowCases)&&overflowCases.find(c=>c.id==='joining')?.horizontalOverflow===true;
   await page.reload();
   await page.evaluate(()=>document.fonts.ready);
   await target.evaluate(el=>{el.textContent='نص مختلف';});
   const textCases=await inspect(page);
   const textDetected=!valid(textCases)&&textCases.find(c=>c.id==='joining')?.text==='نص مختلف';
   const negativeDetected=directionDetected&&overflowDetected&&textDetected;
   report.push({browser:name,width,cases,pass:valid(cases)&&negativeDetected,negativeDetected,negativeChecks:{directionDetected,overflowDetected,textDetected},visualReview:'pending'});
   await page.close();
  }
 }catch(error){report.push({browser:name,error:String(error),pass:false});}
 finally{await browser?.close();}
}
await writeFile(new URL('report.json',out),JSON.stringify({version:fixtures.version,results:report},null,2));
if(report.length!==12||report.some(r=>!r.pass))process.exitCode=1;
