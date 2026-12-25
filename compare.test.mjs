import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('baseline comparison rejects changed and missing evidence',()=>{
 const root=mkdtempSync(join(tmpdir(),'gart-'));
 try{
 const a=join(root,'a'),b=join(root,'b');mkdirSync(a);mkdirSync(b);
 for(const engine of ['chromium','firefox','webkit'])for(const width of [320,390,768,1280]){
 const name=engine+'-'+width+'.png';writeFileSync(join(a,name),'synthetic');writeFileSync(join(b,name),'synthetic');
 }
 const run=()=>spawnSync(process.execPath,[fileURLToPath(new URL('./compare.mjs',import.meta.url)),a,b],{encoding:'utf8'});
 assert.equal(run().status,0);
 writeFileSync(join(b,'chromium-320.png'),'changed');assert.equal(run().status,1);
 unlinkSync(join(b,'chromium-320.png'));assert.equal(run().status,1);
 }finally{rmSync(root,{recursive:true,force:true});}
});
