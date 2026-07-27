const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

// 1. Add import
if (!content.includes('CurrencyProvider')) {
  content = content.replace(
    "import { AuthProvider, useAuth } from './context/AuthContext';",
    "import { AuthProvider, useAuth } from './context/AuthContext';\nimport { CurrencyProvider, useCurrency } from './context/CurrencyContext';"
  );
}

// 2. Wrap App with CurrencyProvider
content = content.replace("<AuthProvider>\n        <CartProvider>", "<CurrencyProvider>\n      <AuthProvider>\n        <CartProvider>");
content = content.replace("</CartProvider>\n      </AuthProvider>", "</CartProvider>\n      </AuthProvider>\n    </CurrencyProvider>");

// 3. Update Navbar
// Add useCurrency to Navbar
content = content.replace(
  "function Navbar() {\n  const { user, logout } = useAuth();",
  "function Navbar() {\n  const { currency, setCurrency } = useCurrency();\n  const { user, logout } = useAuth();"
);

// Add currency switcher to Navbar
const currencySwitcher = `
            {/* Currency Switcher */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="bg-transparent text-slate-500 dark:text-slate-400 text-xs px-2 focus:outline-none cursor-pointer border-0 font-bold"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="INR">INR (₹)</option>
            </select>
`;
content = content.replace(
  "{/* Theme Toggle */}",
  currencySwitcher + "\n            {/* Theme Toggle */}"
);

// Update Navbar Links
content = content.replace(
  '<span className="cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors">Deals</span>',
  '<Link to="/deals" className="hover:text-slate-900 dark:hover:text-white transition-colors">Deals</Link>'
);
content = content.replace(
  '<span className="cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors">About Us</span>',
  '<Link to="/about" className="hover:text-slate-900 dark:hover:text-white transition-colors">About Us</Link>'
);
content = content.replace(
  '<span className="cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors">Contact</span>',
  '<Link to="/contact" className="hover:text-slate-900 dark:hover:text-white transition-colors">Contact</Link>'
);

// 4. Inject formatCurrency into components and replace usages
const components = [
  "ProductCard",
  "ProductDetailView",
  "CartView",
  "CheckoutView",
  "OrdersView",
  "AdminDashboardView"
];

for (const comp of components) {
  const regex = new RegExp(`(function ${comp}(?:<[^>]+>)?\\(.*?\\)\\s*\\{\\n)`, 'g');
  content = content.replace(regex, `$1  const { formatCurrency } = useCurrency();\n`);
}

// Global replacements using exact string replaceAll
const replacements = [
  { from: "${product.price.toFixed(2)}", to: "${formatCurrency(product.price)}" },
  { from: "${originalPrice.toFixed(2)}", to: "${formatCurrency(originalPrice)}" },
  { from: "${item.product.price.toFixed(2)}", to: "${formatCurrency(item.product.price)}" },
  { from: "${(item.product.price * item.quantity).toFixed(2)}", to: "${formatCurrency(item.product.price * item.quantity)}" },
  { from: "${cartTotal.toFixed(2)}", to: "${formatCurrency(cartTotal)}" },
  { from: "${(cartTotal * appliedDiscount / 100).toFixed(2)}", to: "${formatCurrency(cartTotal * appliedDiscount / 100)}" },
  { from: "${grandTotal.toFixed(2)}", to: "${formatCurrency(grandTotal)}" },
  { from: "${order.totalAmount.toFixed(2)}", to: "${formatCurrency(order.totalAmount)}" },
  { from: "${stats.totalSales.toFixed(2)}", to: "${formatCurrency(stats.totalSales)}" },
  { from: "${(stats.totalSales * 0.5).toFixed(2)}", to: "${formatCurrency(stats.totalSales * 0.5)}" },
  { from: "${ord.totalAmount.toFixed(2)}", to: "${formatCurrency(ord.totalAmount)}" },
  { from: "${prod.price.toFixed(2)}", to: "${formatCurrency(prod.price)}" },
];

for (const r of replacements) {
  content = content.replaceAll(r.from, r.to);
}

// 5. Add New Views and Routes
const newViews = `
// 13. Deals View
function DealsView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-8 text-center space-y-4">
        <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">Exclusive Deals</h2>
        <p className="text-slate-500">Check out our amazing deals for this week!</p>
        <div className="p-12 bg-teal-500/10 rounded-2xl border border-teal-500/20">
          <h3 className="text-4xl font-black text-teal-600">GET 20% OFF</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Use code <strong className="font-mono bg-white dark:bg-slate-900 px-2 py-1 rounded">INTERN20</strong> at checkout.</p>
        </div>
      </div>
    </div>
  );
}

// 14. About Us View
function AboutView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-12 space-y-6">
        <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">About ShopSphere</h2>
        <p className="text-slate-500 leading-relaxed text-sm">
          ShopSphere is a premium e-commerce destination bringing you the best in electronics, fashion, and home living. 
          Our mission is to provide an unparalleled shopping experience with top-tier products, seamless checkout, and lightning-fast delivery.
        </p>
      </div>
    </div>
  );
}

// 15. Contact View
function ContactView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-12 max-w-2xl mx-auto space-y-6">
        <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white text-center">Contact Us</h2>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Message sent!'); }}>
          <input type="text" placeholder="Your Name" className="form-input" required />
          <input type="email" placeholder="Your Email" className="form-input" required />
          <textarea placeholder="Your Message" className="form-input resize-none" rows={4} required></textarea>
          <button type="submit" className="w-full bg-teal-500 text-slate-950 font-bold py-3 rounded-xl hover:bg-teal-600 transition-colors">Send Message</button>
        </form>
      </div>
    </div>
  );
}
`;

if (!content.includes('DealsView')) {
  content = content.replace(
    "export default function App() {",
    newViews + "\nexport default function App() {"
  );
}

const newRoutes = `
                  <Route path="/deals" element={<DealsView />} />
                  <Route path="/about" element={<AboutView />} />
                  <Route path="/contact" element={<ContactView />} />
`;
if (!content.includes('path="/deals"')) {
  content = content.replace(
    '<Route path="/orders" element={<OrdersView />} />',
    '<Route path="/orders" element={<OrdersView />} />\n' + newRoutes
  );
}

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.tsx updated successfully');
