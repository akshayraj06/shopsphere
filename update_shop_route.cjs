const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

// 1. Update Navbar Links
content = content.replace(
  '<Link to="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">Shop</Link>',
  '<Link to="/shop" className="hover:text-slate-900 dark:hover:text-white transition-colors">Shop</Link>'
);

// 2. Add /shop route
if (!content.includes('<Route path="/shop"')) {
  content = content.replace(
    '<Route path="/" element={<StoreView />} />',
    '<Route path="/" element={<StoreView />} />\n                  <Route path="/shop" element={<StoreView showHero={false} />} />'
  );
}

// 3. Update StoreView signature
if (!content.includes('function StoreView({ showHero = true }: { showHero?: boolean }) {')) {
  content = content.replace(
    'function StoreView() {',
    'function StoreView({ showHero = true }: { showHero?: boolean } = {}) {'
  );
}

// 4. Wrap sections 1, 2, and 3 in StoreView with {showHero && (<> ... </>)}
// We need to carefully wrap the three sections.
// Section 1 starts at `{/* 1. Redesigned Hero Section ... */}`
// Section 3 ends just before `{/* 4. Products Grid + Filtering widgets */}`
const startMarker = '{/* 1. Redesigned Hero Section (Matching bottom-left screenshot green banner with mock floating 3D icons) */}';
const endMarker = '{/* 4. Products Grid + Filtering widgets */}';

if (!content.includes('{showHero && (')) {
  const parts = content.split(endMarker);
  if (parts.length === 2) {
    const beforeEnd = parts[0];
    const afterEnd = parts[1];
    
    const heroParts = beforeEnd.split(startMarker);
    if (heroParts.length === 2) {
      const beforeHero = heroParts[0];
      const sections123 = heroParts[1];
      
      content = beforeHero + '{showHero && (<>\n      ' + startMarker + sections123 + '\n      </>)}\n\n      ' + endMarker + afterEnd;
    }
  }
}

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.tsx updated successfully with /shop route and StoreView props.');
