// Puts src/core.js and src/learn.js back into src/page.html, giving one page that opens in a browser.
// Use: node build.js   (writes dist/ridgeline.html)
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');

function build() {
  return src('page.html').replace('@@CORE@@', () => src('core.js')).replace('@@LEARN@@', () => src('learn.js'));
}
module.exports = { build };

if (require.main === module) {
  fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'dist', 'ridgeline.html'), build());
  console.log('Wrote dist/ridgeline.html');
}
