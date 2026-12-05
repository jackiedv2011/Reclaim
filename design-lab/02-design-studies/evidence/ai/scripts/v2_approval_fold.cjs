const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
await p.goto('file:///C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/v2-renders/html/Approval.html');
const r=await p.$$eval('button',bs=>bs.map(b=>[b.textContent.trim(),Math.round(b.getBoundingClientRect().top),Math.round(b.getBoundingClientRect().height)]));
console.log(JSON.stringify(r),'docH',await p.evaluate(()=>document.documentElement.scrollHeight));await b.close();})();
