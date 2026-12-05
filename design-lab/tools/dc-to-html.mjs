// Convert a static design-canvas file (.dc.html) into a plain HTML page so it can be screenshotted locally.
// Only works for artboards without {{holes}} or scripts that build UI (true of the V1/V2 mockups).
// Usage: node dc-to-html.mjs <in.dc.html> <out.html>
import fs from 'node:fs';
import path from 'node:path';

const [, , input, output] = process.argv;
if (!input || !output) {
  console.error('Usage: node dc-to-html.mjs <in.dc.html> <out.html>');
  process.exit(1);
}
const src = fs.readFileSync(input, 'utf8');
const title = (src.match(/<title>([\s\S]*?)<\/title>/) || [, 'Mockup'])[1];
const helmet = (src.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
const body = (src.match(/<\/helmet>([\s\S]*?)<\/x-dc>/) || [, ''])[1];
if (/\{\{/.test(body)) console.warn('warning: template holes found; they will render literally');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
${helmet.trim()}
</head><body>
${body.trim()}
</body></html>
`;
fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
fs.writeFileSync(output, html);
console.log(`wrote ${output}`);
