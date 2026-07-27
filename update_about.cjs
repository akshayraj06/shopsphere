const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

const oldAboutView = `// 14. About Us View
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
}`;

const newAboutView = `// 14. About Us View
function AboutView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16 animate-fade-in">
      {/* Header Section */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <h2 className="text-4xl md:text-5xl font-display font-extrabold text-slate-900 dark:text-white tracking-tight">
          Redefining Your <span className="text-gradient">Shopping Experience</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-base md:text-lg font-light">
          ShopSphere is a premium e-commerce destination bridging the gap between quality products and seamless digital experiences. We believe shopping should be effortless, secure, and beautiful.
        </p>
      </div>

      {/* Stats/Values Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-panel p-8 text-center space-y-4 glass-panel-hover">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center text-teal-500 mb-6 shadow-inner">
            <Globe className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Global Reach</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Shipping to over 150 countries worldwide with lightning-fast delivery networks.
          </p>
        </div>

        <div className="glass-panel p-8 text-center space-y-4 glass-panel-hover">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-6 shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Guaranteed Quality</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Every product is verified and authenticated before it ever reaches our fulfillment centers.
          </p>
        </div>

        <div className="glass-panel p-8 text-center space-y-4 glass-panel-hover">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 mb-6 shadow-inner">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">24/7 Support</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Our dedicated customer success team is always online to help you with your orders.
          </p>
        </div>
      </div>

      {/* Story Section */}
      <div className="glass-panel p-8 md:p-12 flex flex-col md:flex-row gap-12 items-center">
        <div className="w-full md:w-1/2 space-y-6">
          <span className="text-teal-500 font-mono font-bold tracking-widest uppercase text-xs">Our Story</span>
          <h3 className="text-3xl font-display font-bold text-slate-900 dark:text-white">From a small garage to a global marketplace.</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Founded in 2023, ShopSphere started with a simple vision: to create an online store where technology meets lifestyle. We grew tired of cluttered interfaces and unreliable vendors.
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Today, we serve millions of customers, offering a curated selection of electronics, fashion, and home goods. We meticulously handpick our vendors to ensure that every item you purchase meets our rigorous standards of excellence.
          </p>
        </div>
        <div className="w-full md:w-1/2 relative">
          <div className="aspect-video rounded-2xl bg-slate-200 dark:bg-slate-800 overflow-hidden shadow-2xl">
            <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Our Team" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
          </div>
          <div className="absolute -bottom-6 -left-6 glass-panel p-4 rounded-xl shadow-lg border border-white/20 dark:border-slate-700/50">
            <p className="font-bold text-xl text-teal-600 dark:text-teal-400">10M+</p>
            <p className="text-[10px] text-slate-500 font-mono uppercase">Happy Customers</p>
          </div>
        </div>
      </div>
    </div>
  );
}`;

content = content.replace(oldAboutView, newAboutView);

// We added <Globe /> icon, so we need to ensure it's imported from lucide-react.
if (!content.includes('Globe,')) {
  content = content.replace(
    'import { \n  ShoppingCart,',
    'import { \n  Globe,\n  ShoppingCart,'
  );
}

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.tsx AboutView updated successfully.');
