// Copies the interface (ui/) into the Windows app.
// The desktop copy also gets a strict Content-Security-Policy, since it only loads its own files.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'ui');
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'">`;
for (const [dest, csp] of [[path.join(root, 'desktop', 'ui'), true]]) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(src, dest, { recursive: true });
  if (csp) { const f = path.join(dest, 'index.html'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<meta name="viewport"', CSP + '\n<meta name="viewport"')); }
  console.log('ui copied to', path.relative(root, dest));
}
