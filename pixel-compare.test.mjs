import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdtemp,mkdir,writeFile,rm,unlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
const exec=promisify(execFile);
test('decoded pixel comparison detects pixel changes, dimensions and missing files',async()=>{
 const root=await mkdtemp(join(tmpdir(),'gart-pixel-'));
 let browser;
 try{
 const a=join(root,'a'),b=join(root,'b');await mkdir(a);await mkdir(b);
 browser=await chromium.launch();const page=await browser.newPage();
 const png=async (width,change)=>Buffer.from(await page.evaluate(({width,change})=>{const c=document.createElement('canvas');c.width=width;c.height=2;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,width,2);if(change){ctx.fillStyle='black';ctx.fillRect(0,0,1,1);}return c.toDataURL().split(',')[1];},{width,change}),'base64');
 const base=await png(2,false),changed=await png(2,true),wide=await png(3,false);
 for(const engine of ['chromium','firefox','webkit'])for(const width of [320,390,768,1280]){const name=engine+'-'+width+'.png';await writeFile(join(a,name),base);await writeFile(join(b,name),base);}
 const run=async()=>{try{const r=await exec(process.execPath,[fileURLToPath(new URL('./pixel-compare.mjs',import.meta.url)),a,b]);return {code:0,report:JSON.parse(r.stdout)};}catch(e){return {code:e.code,report:JSON.parse(e.stdout)};}};
 assert.equal((await run()).code,0);
 await writeFile(join(b,'chromium-320.png'),changed);await writeFile(join(b,'firefox-320.png'),wide);await unlink(join(b,'webkit-320.png'));
 const r=await run();assert.equal(r.code,1);
 assert.equal(r.report.results.find(x=>x.name==='chromium-320.png').changedPixels,1);
 assert.equal(r.report.results.find(x=>x.name==='firefox-320.png').status,'dimension-change');
 assert.equal(r.report.results.find(x=>x.name==='webkit-320.png').status,'error');
 }finally{await browser?.close();await rm(root,{recursive:true,force:true});}
});
