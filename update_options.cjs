const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

const additionalOptions = `
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
              <option value="AUD">AUD (A$)</option>
              <option value="CAD">CAD (C$)</option>
`;

if (!content.includes('value="GBP"')) {
  content = content.replace(
    '<option value="INR">INR (₹)</option>',
    '<option value="INR">INR (₹)</option>' + additionalOptions
  );
  fs.writeFileSync(appPath, content, 'utf8');
  console.log('Added GBP, JPY, AUD, CAD options to App.tsx');
} else {
  console.log('Options already exist');
}
