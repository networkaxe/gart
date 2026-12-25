import {readFileSync} from 'node:fs';
const fixtures=JSON.parse(readFileSync(new URL('./fixtures.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('./preview.html',import.meta.url),'utf8');
const ids=new Set();
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const results=fixtures.cases.map(c=>{
 const valid=typeof c.id==='string' && /^[a-z][a-z0-9-]*$/.test(c.id) && !ids.has(c.id) && typeof c.text==='string' && c.text.trim().length>0 && c.direction==='rtl' && Array.isArray(c.checks) && c.checks.length>0;
 ids.add(c.id);
 const section=html.split('<section id="'+c.id+'">')[1]?.split('</section>')[0]??'';
 const consistent=valid && section.includes('>'+escape(c.text)+'</div>') && section.includes('dir="rtl"');
 return {id:c.id,fixtureConsistency:consistent?'pass':'fail',rendering:'not-tested',manualChecks:c.checks};
});
const pass=results.length>0 && results.every(r=>r.fixtureConsistency==='pass');
console.log(JSON.stringify({version:fixtures.version,fixtureConsistency:pass?'pass':'fail',rendering:'not-tested',results},null,2));
if(!pass)process.exitCode=1;
