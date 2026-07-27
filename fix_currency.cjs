const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

// The script previously replaced text with \${formatCurrency(...)}
// This left the dollar sign $ right before the {formatCurrency(...)} block in JSX.
// We just need to replace \${formatCurrency with {formatCurrency
content = content.replaceAll('${formatCurrency', '{formatCurrency');
content = content.replaceAll('$-{formatCurrency', '-{formatCurrency');

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.tsx currency formatting fixed successfully');
