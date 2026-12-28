const fs = require('fs');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'app.js'), 'utf8');
const lines = code.split('\n');
const httpMap = {};

for (const line of lines) {
  const nameMatch = line.match(/name:\s*["']([^"']+)["']/);
  const imageMatch = line.match(/image:\s*["'](https?:\/\/[^"']+)["']/);
  if (nameMatch && imageMatch) {
    httpMap[nameMatch[1].trim()] = imageMatch[1].trim();
  }
}

console.log('Total web URLs found in app.js:', Object.keys(httpMap).length);
console.log('Sample entries:', Object.entries(httpMap).slice(0, 10));
