const fs = require('fs');
const path = require('path');

const baseNames = JSON.parse(fs.readFileSync('base_names.json', 'utf8'));
const appJsCode = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'app.js'), 'utf8');

const appMap = {};
appJsCode.split('\n').forEach(l => {
  const nm = l.match(/name:\s*["']([^"']+)["']/);
  const im = l.match(/image:\s*["']([^"']+)["']/);
  if (nm && im) appMap[nm[1].trim().toLowerCase()] = im[1].trim();
});

let matched = 0;
let unmatched = [];
baseNames.forEach(b => {
  const bLower = b.toLowerCase();
  if (appMap[bLower]) {
    matched++;
  } else {
    let found = false;
    for (const [k, v] of Object.entries(appMap)) {
      if (bLower.includes(k) || k.includes(bLower)) {
        matched++;
        found = true;
        break;
      }
    }
    if (!found) unmatched.push(b);
  }
});

console.log('Total base names:', baseNames.length);
console.log('Direct/Fuzzy matched against app.js:', matched);
console.log('Unmatched base concepts count:', unmatched.length);
console.log('Sample unmatched:', unmatched.slice(0, 25));
