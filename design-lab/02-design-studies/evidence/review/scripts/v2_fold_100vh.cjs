// Review: same V2 pages with the 1000px artboard height replaced by 100vh, to test whether "below the fold" is a render-frame artefact.
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const fs=require('fs');
const dir='C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/v2-renders/html/';
(async()=>{const b=await chromium.launch();
for (const [f,w,h] of [['Findings.html',1440,900],['Approval.html',390,844],['Approval.html',390,700]]){
 const html=fs.readFileSync(dir+f,'utf8').replace(/height: 1000px/g,'height: 100vh');
 const p=await b.newPage({viewport:{width:w,height:h}}); await p.setContent(html,{waitUntil:'load'});
 const r=await p.evaluate(()=>{const out={scrollH:document.documentElement.scrollHeight};
  out.buttons=[...document.querySelectorAll('button,a')].map(e=>{const q=e.getBoundingClientRect();return [e.textContent.trim().slice(0,20),Math.round(q.top),Math.round(q.bottom)]}).filter(x=>/confirm|dismiss$|needs info|approve|reject/i.test(x[0]));
  const as=document.querySelector('aside'); if(as){const q=as.getBoundingClientRect(); out.aside=[Math.round(q.top),Math.round(q.height), as.scrollHeight];}
  return out;});
 console.log(f,w+'x'+h, JSON.stringify(r)); await p.close();}
await b.close();})();
