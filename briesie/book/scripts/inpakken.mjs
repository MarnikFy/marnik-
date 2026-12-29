// Pakt de gebouwde site in als briesie-website.zip, om te uploaden bij de hosting.
import { execFileSync } from 'child_process';
import fs from 'fs';
const over = fs.readdirSync('dist').filter((f) => f.endsWith('.html') && /class="todo|noindex/.test(fs.readFileSync(`dist/${f}`, 'utf8')) && f !== '404.html');
if (over.length) { console.error('Niet ingepakt, hier staat nog iets open:', over.join(', ')); process.exit(1); }
fs.rmSync('briesie-website.zip', { force: true });
execFileSync('zip', ['-qr', '../briesie-website.zip', '.', '-x', 'artifact*'], { cwd: 'dist' });
console.log('briesie-website.zip', (fs.statSync('briesie-website.zip').size / 1048576).toFixed(1), 'MB');
