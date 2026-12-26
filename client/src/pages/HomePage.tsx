import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lock,
  Layers,
  Globe,
  ShieldCheck,
  Sparkles,
  Server,
  Quote,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { Category, Product } from '../types';
import {
  COMPANY_STATS,
  ENTERPRISE_SERVICES,
  PARTNER_BRANDS,
  TESTIMONIALS,
} from '../config/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { ScrollReveal, PageTransition } from '../components/ui/Motion';
import { ProductCard } from '../components/products/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

export function HomePage() {
  useDocumentTitle(
    'Precision Infrastructure & Enterprise Commerce',
    'Enterprise workstations, zero-trust networking gateways, acoustic office suites, and advisory services.'
  );

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ products: Product[] }>('/products', {
        params: { featured: 'true', limit: 6 },
      }),
      apiRequest<{ categories: Category[] }>('/categories'),
    ])
      .then(([prodData, catData]) => {
        if (!active) return;
        setFeaturedProducts(prodData.products);
        setCategories(catData.categories);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await apiRequest('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      showToast('Subscribed to Executive Briefings');
      setNewsletterEmail('');
    } catch (err) {
      showToast('Subscription failed', {
        description: err instanceof Error ? err.message : 'Please verify your email.',
        variant: 'error',
      });
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <PageTransition>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-hero-grid [background-size:28px_28px] opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-0 h-[420px] w-[420px] rounded-full bg-blue-600/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-300">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                2026 Enterprise Infrastructure Platform
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                Infrastructure engineered for{' '}
                <span className="text-gradient-accent">enterprise scale.</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Meridian unifies direct B2B hardware procurement, zero-trust security appliances, and architectural workspace engineering under one transparent SLA-backed platform.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/products">
                  <Button
                    variant="accent"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Explore Hardware Catalog
                  </Button>
                </Link>
                <Link to="/services">
                  <Button variant="darkOutline" size="lg">
                    Enterprise Advisory
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  5-Year Onsite Hardware SLA
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-400" />
                  Zero-Touch Fleet Provisioning
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-violet-400" />
                  SOC 2 Type II Certified
                </span>
              </div>
            </motion.div>

            {/* Right Interactive Architecture Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="glass-dark rounded-3xl border border-white/10 p-6 shadow-enterprise-lg space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                      Live Platform Telemetry
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-white">
                      Meridian Control Plane
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Operational
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <Cpu className="h-5 w-5 text-blue-400" />
                    <p className="mt-3 text-2xl font-bold text-white">99.99%</p>
                    <p className="text-xs text-slate-400">Fleet Availability</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <Lock className="h-5 w-5 text-violet-400" />
                    <p className="mt-3 text-2xl font-bold text-white">40 Gbps</p>
                    <p className="text-xs text-slate-400">Encrypted SD-WAN</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-blue-600/20 to-violet-600/20 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-200">
                    <span className="font-semibold">Featured Release</span>
                    <span className="text-violet-300 font-semibold">Save $500</span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-white">
                    Meridian Apex X9 Compute Workstation
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    64-Core Enterprise Architecture • 256GB ECC DDR5 • Dual 10GbE
                  </p>
                  <Link
                    to="/products/meridian-apex-x9-workstation"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-white"
                  >
                    Inspect specifications <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Partner Brands Strip */}
      <section className="border-b border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Trusted by infrastructure teams at global enterprises
          </p>
          <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6 items-center">
            {PARTNER_BRANDS.map((brand) => (
              <div
                key={brand.name}
                className="flex flex-col items-center justify-center rounded-xl py-2 text-center"
              >
                <span className="font-display text-sm font-bold tracking-tight text-navy-800">
                  {brand.name}
                </span>
                <span className="text-[11px] text-slate-400">{brand.sector}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Introduction & Animated Stats */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <Badge variant="blue">Why Meridian</Badge>
                <h2 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                  One unified platform from workstation silicon to boardroom architecture.
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Fragmented IT vendors slow down global expansion. Meridian delivers pre-hardened compute systems, zero-trust edge networking, and acoustic workspace suites with consolidated procurement and single-SLA accountability.
                </p>
                <Link to="/about" className="inline-block pt-2">
                  <Button
                    variant="outline"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Our Story &amp; Leadership
                  </Button>
                </Link>
              </div>

              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                {COMPANY_STATS.map((stat) => (
                  <Card key={stat.label} className="p-6">
                    <p className="font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
                      <AnimatedCounter
                        value={stat.value}
                        decimals={stat.decimals}
                        suffix={stat.suffix}
                      />
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-blue-600">{stat.label}</p>
                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                      {stat.description}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Product Collections / Categories */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="violet">Collections</Badge>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Enterprise Hardware &amp; Software Suites
              </h2>
            </div>
            <Link to="/products">
              <Button variant="ghost" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View Full Catalog
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-enterprise-md"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  {cat.imageUrl && (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-bold text-navy-900 group-hover:text-blue-600 truncate">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    {cat.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-blue-600">
                    {cat._count?.products ?? 0} solutions →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="navy">Featured Systems</Badge>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Flagship Enterprise Hardware
              </h2>
              <p className="mt-1 text-slate-600">
                Precision-engineered systems ready for immediate global deployment.
              </p>
            </div>
            <Link to="/products">
              <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Shop All Products
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))
              : featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* Enterprise Services Overview */}
      <section className="bg-navy-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="max-w-2xl">
              <Badge variant="violet" className="bg-violet-500/20 text-violet-200 border-violet-400/30">
                Managed Advisory &amp; Deployment
              </Badge>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
                End-to-end architecture services beyond the box.
              </h2>
              <p className="mt-3 text-slate-300 leading-relaxed">
                Our certified solutions architects partner with your IT and facilities teams from 3D acoustic planning through zero-touch global rollout.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {ENTERPRISE_SERVICES.map((svc, idx) => {
                const icons = [Server, ShieldCheck, Layers, Globe];
                const Icon = icons[idx % icons.length];
                return (
                  <div
                    key={svc.id}
                    className="rounded-2xl border border-navy-700 bg-navy-800/60 p-7 transition-colors hover:border-blue-500/50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/30 to-violet-600/30 text-blue-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-navy-600 bg-navy-900 px-3 py-1 text-xs font-medium text-blue-300">
                        {svc.sla}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-white">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      {svc.description}
                    </p>
                    <Link
                      to={`/services?focus=${svc.id}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300"
                    >
                      Explore deliverables <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <Badge variant="blue">Client Outcomes</Badge>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
              Verified results from engineering and security leaders
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <Card key={t.author} className="flex flex-col justify-between p-7" hover>
                <div>
                  <div className="flex items-center justify-between">
                    <Quote className="h-7 w-7 text-violet-500/70" />
                    <Badge variant="emerald">{t.metric}</Badge>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-navy-900">{t.author}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter & Final CTA */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-900 to-indigo-950 p-8 sm:p-14 text-white shadow-enterprise-lg">
            <div className="grid gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-display text-3xl font-bold sm:text-4xl">
                  Ready to modernize your global infrastructure?
                </h2>
                <p className="text-slate-300 max-w-xl leading-relaxed">
                  Configure your hardware order online with instant checkout or partner with a Meridian solutions architect for multi-site deployments.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/products">
                    <Button variant="accent" size="lg">
                      Configure &amp; Order
                    </Button>
                  </Link>
                  <Link to="/contact">
                    <Button variant="darkOutline" size="lg">
                      Speak with Sales
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md">
                <h3 className="font-display text-lg font-bold">
                  Meridian Quarterly Intelligence
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Hardware benchmarks, zero-trust advisories, and procurement updates.
                </p>
                <form onSubmit={handleNewsletter} className="mt-4 space-y-3">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@organization.com"
                    aria-label="Work email for quarterly briefings"
                    className="h-11 w-full rounded-xl border border-white/20 bg-navy-950/60 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    isLoading={subscribing}
                    className="bg-white text-navy-900 hover:bg-slate-100"
                  >
                    Subscribe to Briefings
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
