import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Clock, Award, Sparkles, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      {/* Key Guarantees Banner */}
      <div className="border-b border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">48-Hour Order Cancellation</h4>
              <p className="text-xs text-slate-400 mt-0.5">Cancel any placed order with full refund within 48 hours of purchase.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Gift Points Redemption</h4>
              <p className="text-xs text-slate-400 mt-0.5">Earn reward points on every order. Redeem for instant checkout discounts.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Tentative Delivery Dates</h4>
              <p className="text-xs text-slate-400 mt-0.5">Live estimated delivery dates tagged on every book item before you buy.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">1-Click 'Buy It Again'</h4>
              <p className="text-xs text-slate-400 mt-0.5">Easily reorder your favorite past purchases directly from order history.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-serif font-bold text-xl">
            <BookOpen className="w-5 h-5 text-brand-400" />
            <span>PageTurner</span>
          </div>
          <p className="text-xs text-slate-400 mt-3 leading-relaxed">
            A comprehensive E-Commerce bookstore platform built for the Forward Deployed Practitioner / AI Specialist Capstone Project.
          </p>
          <div className="mt-4 p-3 rounded-lg bg-slate-800/60 border border-slate-700/50 text-xs">
            <p className="font-semibold text-slate-300">Demo Customer Credentials:</p>
            <p className="text-brand-400 font-mono mt-0.5">customer@bookstore.com</p>
            <p className="text-slate-400 font-mono">Password@123</p>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Popular Categories</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/catalogue?category=technology-ai" className="hover:text-brand-400">Technology & AI</Link></li>
            <li><Link to="/catalogue?category=fiction-literature" className="hover:text-brand-400">Fiction & Literature</Link></li>
            <li><Link to="/catalogue?category=business-leadership" className="hover:text-brand-400">Business & Leadership</Link></li>
            <li><Link to="/catalogue?category=science-nature" className="hover:text-brand-400">Science & Nature</Link></li>
            <li><Link to="/catalogue?category=self-help-psychology" className="hover:text-brand-400">Self-Help & Psychology</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Featured Publishers</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/catalogue?publisher=oreilly-media" className="hover:text-brand-400">O'Reilly Media</Link></li>
            <li><Link to="/catalogue?publisher=penguin-random-house" className="hover:text-brand-400">Penguin Random House</Link></li>
            <li><Link to="/catalogue?publisher=mit-press" className="hover:text-brand-400">MIT Press</Link></li>
            <li><Link to="/catalogue?publisher=harpercollins" className="hover:text-brand-400">HarperCollins</Link></li>
            <li><Link to="/catalogue?publisher=manning-publications" className="hover:text-brand-400">Manning Publications</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Customer Journeys</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/catalogue" className="hover:text-brand-400">Browse Book Catalogue</Link></li>
            <li><Link to="/orders" className="hover:text-brand-400">Order History & Cancellations</Link></li>
            <li><Link to="/checkout" className="hover:text-brand-400">Checkout & Payment</Link></li>
            <li><span className="text-emerald-400 font-medium">✓ 12/12 Touchpoints Implemented</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p className="flex items-center justify-center gap-1.5">
          <span>AI Specialist Capstone Project • Crafted with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-current inline" />
          <span>using IBM Bob Agentic Workflow</span>
        </p>
      </div>
    </footer>
  );
};
