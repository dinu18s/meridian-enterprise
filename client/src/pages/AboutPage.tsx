import { Link } from 'react-router-dom';
import { Award, Compass, ShieldCheck, Target, Cpu, ArrowRight } from 'lucide-react';
import {
  COMPANY_MILESTONES,
  COMPANY_STATS,
  LEADERSHIP_TEAM,
} from '../config/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { PageTransition, ScrollReveal } from '../components/ui/Motion';

const CORE_VALUES = [
  {
    title: 'Engineering Precision',
    description:
      'Every chassis, thermal path, and firmware image undergoes 72-hour burn-in validation before reaching your floor.',
    icon: Cpu,
  },
  {
    title: 'Zero-Trust by Default',
    description:
      'Hardware-rooted cryptographic identity and encrypted telemetry are built into every endpoint and edge appliance.',
    icon: ShieldCheck,
  },
  {
    title: 'Transparent Accountability',
    description:
      'Clear pricing, real-time inventory visibility, and guaranteed SLA response times without opaque enterprise lock-in.',
    icon: Award,
  },
];

export function AboutPage() {
  useDocumentTitle(
    'About Us',
    'Learn about Meridian Enterprise mission, leadership team, milestones, and infrastructure engineering standards.'
  );

  return (
    <PageTransition>
      {/* Header */}
      <section className="bg-navy-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Badge variant="violet" className="bg-violet-500/20 text-violet-200 border-violet-400/30">
              Our Organization
            </Badge>
            <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
              Built to remove friction from global enterprise infrastructure.
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed">
              Founded in 2019 in San Francisco, Meridian Enterprise pairs precision compute and architectural hardware with cloud-native fleet lifecycle management for organizations operating at scale.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COMPANY_STATS.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-slate-50 p-6 border border-slate-200/80">
                <p className="font-display text-3xl font-extrabold text-navy-900">
                  <AnimatedCounter
                    value={stat.value}
                    decimals={stat.decimals}
                    suffix={stat.suffix}
                  />
                </p>
                <p className="mt-1 text-sm font-bold text-blue-600">{stat.label}</p>
                <p className="mt-1 text-xs text-slate-500">{stat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <Card className="p-8" hover>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
                Our Mission
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                To empower engineering, finance, and operations teams worldwide with resilient hardware, secure networking, and calm acoustic workspaces delivered through modern transparent commerce.
              </p>
            </Card>

            <Card className="p-8" hover>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
                Our Vision
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                A global workplace standard where physical computing infrastructure, zero-trust security, and spatial architecture operate as one cohesive, self-healing digital platform.
              </p>
            </Card>
          </div>

          {/* Core Values */}
          <ScrollReveal className="mt-16">
            <h2 className="font-display text-3xl font-bold text-navy-900 text-center">
              Core Engineering Values
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {CORE_VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <Card key={val.title} className="p-7">
                    <Icon className="h-6 w-6 text-blue-600" />
                    <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {val.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="blue">Leadership</Badge>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
              Executive Engineering Team
            </h2>
            <p className="mt-2 text-slate-600">
              Seasoned operators from enterprise hardware, distributed security, and industrial design.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_TEAM.map((leader) => (
              <Card key={leader.name} className="overflow-hidden" hover>
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={leader.image}
                    alt={leader.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-base font-bold text-navy-900">
                    {leader.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600">{leader.role}</p>
                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {leader.bio}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones Timeline */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="violet">Trajectory</Badge>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
              Company Milestones
            </h2>
          </div>

          <div className="mt-12 space-y-6">
            {COMPANY_MILESTONES.map((m) => (
              <div
                key={m.year}
                className="flex flex-col sm:flex-row gap-4 sm:gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-enterprise-sm"
              >
                <div className="shrink-0">
                  <span className="inline-flex h-11 items-center justify-center rounded-xl bg-navy-900 px-4 font-display text-base font-extrabold text-white">
                    {m.year}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    {m.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {m.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link to="/services">
              <Button variant="accent" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Explore Enterprise Services
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
