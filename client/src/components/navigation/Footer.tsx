import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Globe, Mail } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

export function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await apiRequest('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      showToast('Subscribed to Meridian Briefings', {
        description: 'You will receive quarterly infrastructure & product intelligence.',
      });
      setEmail('');
    } catch (err) {
      showToast('Subscription notice', {
        description: err instanceof Error ? err.message : 'Please enter a valid email.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white font-display font-extrabold text-lg">
                M
              </div>
              <div>
                <span className="font-display text-lg font-bold text-white block leading-none">
                  Meridian
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-400">
                  Enterprise Systems
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Precision enterprise compute, zero-trust hardware infrastructure, and architectural workspaces built for high-velocity organizations worldwide.
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-700 bg-navy-900/70 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                SOC 2 Type II
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-700 bg-navy-900/70 px-3 py-1">
                <Globe className="h-3.5 w-3.5 text-violet-400" />
                34 Countries
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Platform
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    Hardware Catalog
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Enterprise Services
                  </Link>
                </li>
                <li>
                  <Link to="/track-order" className="hover:text-white transition-colors">
                    Order Tracking
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="hover:text-white transition-colors">
                    Saved Shortlist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Company
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Meridian
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact &amp; Offices
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-white transition-colors">
                    Client Portal
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Global Hubs
              </h4>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>San Francisco HQ</li>
                <li>London EMEA Hub</li>
                <li>Singapore APAC Hub</li>
                <li className="pt-1 text-blue-400">enterprise@meridian.io</li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Executive Briefings
            </h4>
            <p className="mt-3 text-sm text-slate-400">
              Receive hardware release notes, security advisories, and enterprise deployment insights.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  aria-label="Work email for newsletter"
                  className="h-11 w-full rounded-xl border border-navy-700 bg-navy-900 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <Button
                type="submit"
                variant="accent"
                isLoading={submitting}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-navy-800/90 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Meridian Enterprise Systems Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Demo Payment Mode Enabled</span>
            <span>99.99% SLA Architecture</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
