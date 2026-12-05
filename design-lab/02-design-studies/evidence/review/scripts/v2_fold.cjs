// Review re-measure: V2 decision buttons, drawer box and page height at the target viewports.
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const base='file:///C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/v2-renders/html/';
(async()=>{const b=await chromium.launch();
for (const [f,w,h] of [['Findings.html',1440,900],['Approval.html',390,844]]){
 const p=await b.newPage({viewport:{width:w,height:h}}); await p.goto(base+f);
 const r=await p.evaluate(()=>{const out={};out.scrollH=document.documentElement.scrollHeight;
  out.buttons=[...document.querySelectorAll('button,a')].map(e=>{const q=e.getBoundingClientRect();return [e.textContent.trim().slice(0,28),Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height),getComputedStyle(e).position]}).filter(x=>/confirm|dismiss|needs info|approve|reject|decline/i.test(x[0]));
  const as=document.querySelector('aside'); if(as){const q=as.getBoundingClientRect(); out.aside=[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)];}
  return out;});
 console.log(f, JSON.stringify(r)); await p.close();}
await b.close();})();
