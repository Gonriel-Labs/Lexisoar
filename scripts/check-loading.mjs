import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const manifest=JSON.parse(readFileSync('dist/.vite/manifest.json','utf8'));
const seen=new Set();
function visit(key){if(seen.has(key))return;seen.add(key);for(const imported of manifest[key].imports??[])visit(imported);}
for(const [key,entry] of Object.entries(manifest))if(entry.isEntry)visit(key);
const scripts=[...seen].map(key=>manifest[key].file).filter(file=>file.endsWith('.js'));
const gzip=scripts.reduce((n,file)=>n+gzipSync(readFileSync('dist/'+file)).length,0),baseline=177641;
const result={baseline:{version:'0.8 working tree before 0.9 edits',entryBytes:558814,gzipBytes:baseline},current:{scripts,gzipBytes:gzip},reductionPercent:100*(1-gzip/baseline),method:'Sum of gzip sizes of entry and its static imports; deferred imports excluded. This is a build measurement, not production latency.'};
mkdirSync('output/verification',{recursive:true});writeFileSync('output/verification/v09-bundle.json',JSON.stringify(result,null,2));
console.log(`Initial JavaScript: ${gzip} gzip bytes; ${result.reductionPercent.toFixed(1)}% below the recorded 0.8 baseline.`);
if(gzip>baseline*.7)throw Error('Initial JavaScript reduction is below the 30% target.');
