import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
const [baseline,current]=process.argv.slice(2);
if(!baseline||!current)throw new Error('Usage: node pixel-compare.mjs BASELINE CURRENT');
const names=['chromium','firefox','webkit'].flatMap(b=>[320,390,768,1280].map(w=>b+'-'+w+'.png'));
const browser=await chromium.launch();
const results=[];
try{
 const page=await browser.newPage();
 for(const name of names){
  try{
   const pair=await Promise.all([baseline,current].map(async dir=>'data:image/png;base64,'+(await readFile(join(dir,name))).toString('base64')));
   const result=await page.evaluate(async pair=>{
    const images=await Promise.all(pair.map(async src=>{const i=new Image();i.src=src;await i.decode();return i;}));
    const [a,b]=images;
    if(a.width!==b.width||a.height!==b.height)return {status:'dimension-change',baseline:[a.width,a.height],current:[b.width,b.height]};
    if(a.width*a.height>16000000)throw new Error('Image exceeds comparison limit');
    const pixels=i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const ctx=c.getContext('2d');ctx.drawImage(i,0,0);return ctx.getImageData(0,0,c.width,c.height).data;};
    const x=pixels(a),y=pixels(b);let changed=0;
    for(let i=0;i<x.length;i+=4)if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2]||x[i+3]!==y[i+3])changed++;
    return {status:changed?'changed':'identical',changedPixels:changed,totalPixels:a.width*a.height,changedRatio:changed/(a.width*a.height)};
   },pair);
   results.push({name,...result});
  }catch(e){results.push({name,status:'error',error:String(e)});}
 }
}finally{await browser.close();}
const pass=results.length===names.length&&results.every(r=>r.status==='identical');
console.log(JSON.stringify({method:'decoded canvas RGBA comparison',pass,visualApproval:'not-established',results},null,2));
if(!pass)process.exitCode=1;
