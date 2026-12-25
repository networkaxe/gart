import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const [baseline,current]=process.argv.slice(2);
if(!baseline||!current)throw new Error('Usage: node compare.mjs BASELINE CURRENT');
const expected=['chromium','firefox','webkit'].flatMap(b=>[320,390,768,1280].map(w=>b+'-'+w+'.png'));
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const results=[];
for(const name of expected){
 try{
 const a=await hash(join(baseline,name)),b=await hash(join(current,name));
 results.push({name,baseline:a,current:b,status:a===b?'identical':'changed'});
 }catch(e){results.push({name,status:'missing-or-unreadable',error:e.code??'unknown'});}
}
const pass=results.every(r=>r.status==='identical');
console.log(JSON.stringify({method:'exact PNG byte comparison',pass,visualApproval:'not-established',results},null,2));
if(!pass)process.exitCode=1;
