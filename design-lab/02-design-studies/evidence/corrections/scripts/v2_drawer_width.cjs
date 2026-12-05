// Corrections: V2 Findings drawer (aside) box and its flex CSS at several viewport widths. Run with node from anywhere.
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const base='file:///C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/02-design-studies/v2-renders/html/';
(async()=>{const b=await chromium.launch();
for (const w of [1280,1440,1920]){const p=await b.newPage({viewport:{width:w,height:900}}); await p.goto(base+'Findings.html');
 const r=await p.evaluate(()=>{const a=document.querySelector('aside');const q=a.getBoundingClientRect();const s=getComputedStyle(a);return {box:[Math.round(q.left),Math.round(q.width),Math.round(q.height)],flex:s.flex,width:s.width,minW:s.minWidth,maxW:s.maxWidth};});
 console.log(w, JSON.stringify(r), 'share', (r.box[1]/w*100).toFixed(1)+'%'); await p.close();}
await b.close();})();
