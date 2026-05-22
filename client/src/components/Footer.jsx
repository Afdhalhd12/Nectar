import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-brand-clay-bg border-t border-brand-clay-dark pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand Info */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-block mb-4">
              <span className="text-3xl font-bold tracking-tight font-heading text-brand-dark flex items-center gap-1.5">
                <span>🍹</span>
                NECTAR
              </span>
            </Link>
            <p className="text-brand-dark/70 text-sm max-w-md mb-6 leading-relaxed">
              Crafting premium organic sparkling botanicals & fruit infusions that celebrate nature. Prebiotic-fortified, adaptogen-infused, and sweetened lightly with pure agave. No shortcuts, just pure bliss.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-brand-clay-dark hover:bg-brand-peach hover:text-white hover:-translate-y-1 transition-all">
                <Instagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-brand-clay-dark hover:bg-brand-peach hover:text-white hover:-translate-y-1 transition-all">
                <Twitter size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-brand-clay-dark hover:bg-brand-peach hover:text-white hover:-translate-y-1 transition-all">
                <Facebook size={18} />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-brand-dark/40 mb-4">
              Shop Flavors
            </h4>
            <ul className="flex flex-col gap-3 text-sm font-semibold">
              <li>
                <Link to="/shop" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Lumina Blossom
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Golden Sol
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Zest Waves
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Mint Meadow
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-brand-dark/40 mb-4">
              Explore
            </h4>
            <ul className="flex flex-col gap-3 text-sm font-semibold">
              <li>
                <Link to="/" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Store Finder
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Account Dashboard
                </Link>
              </li>
              <li>
                <a href="mailto:support@nectar.com" className="text-brand-dark hover:text-brand-peach transition-colors">
                  Support & Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="border-t border-brand-clay-dark/60 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-semibold text-brand-dark/60">
          <p>© {new Date().getFullYear()} Nectar Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart size={12} className="text-brand-peach fill-brand-peach" /> for a premium experience
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
