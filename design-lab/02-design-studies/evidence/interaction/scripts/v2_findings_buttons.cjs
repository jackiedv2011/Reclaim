// Reports where the V2 Findings drawer's buttons sit in a 1440x900 viewport.
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('file:///C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/v2-renders/html/Findings.html');
const r=await p.$$eval('aside button',bs=>bs.map(b=>{const q=b.getBoundingClientRect();const cs=getComputedStyle(b);return [b.textContent.trim(),Math.round(q.top),Math.round(q.height),cs.display,cs.visibility]}));
console.log(JSON.stringify(r));await b.close();})();
