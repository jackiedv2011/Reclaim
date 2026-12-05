// Review: screenshot V2 Findings and Approval as authored (min-height 1000px) and with 100vh, at the study viewports.
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const fs=require('fs');
const dir='C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/v2-renders/html/';
const out='C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/evidence/review/';
(async()=>{const b=await chromium.launch();
for (const [f,w,h] of [['Findings.html',1440,900],['Approval.html',390,844]]){
 for (const mode of ['authored','100vh']){
  let html=fs.readFileSync(dir+f,'utf8'); if(mode==='100vh') html=html.replace(/height: 1000px/g,'height: 100vh');
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1}); await p.setContent(html,{waitUntil:'networkidle'});
  await p.screenshot({path:out+'raw-'+f.replace('.html','')+'-'+mode+'.png'}); await p.close();}}
await b.close();})();
