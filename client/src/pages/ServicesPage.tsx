import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, ShieldCheck, Send } from 'lucide-react';
import { ENTERPRISE_SERVICES } from '../config/constants';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/Motion';

const inquirySchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid work email is required'),
  company: z.string().min(2, 'Organization name is required'),
  phone: z.string().optional(),
  serviceType: z.string().min(2, 'Please choose a service'),
  budgetRange: z.string().optional(),
  timeline: z.string().optional(),
  message: z.string().min(15, 'Please describe your scope (min 15 characters)'),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

export function ServicesPage() {
  useDocumentTitle(
    'Enterprise Services',
    'Cloud infrastructure integration, zero-trust security architecture, acoustic workspace engineering, and global lifecycle management.'
  );

  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      serviceType: ENTERPRISE_SERVICES[0].title,
      budgetRange: '$50,000 - $150,000',
      timeline: 'Q1 2027',
    },
  });

  const onSubmit = async (values: InquiryFormValues) => {
    try {
      await apiRequest('/services/inquire', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      showToast('Advisory Inquiry Submitted', {
        description: 'A Meridian solutions architect will contact you within 1 business day.',
      });
      reset();
    } catch (err) {
      showToast('Submission failed', {
        description: err instanceof Error ? err.message : 'Please check your inputs.',
        variant: 'error',
      });
    }
  };

  return (
    <PageTransition>
      <section className="bg-navy-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="violet" className="bg-violet-500/20 text-violet-200 border-violet-400/30">
            Enterprise Advisory &amp; Deployment
          </Badge>
          <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl max-w-3xl">
            Turnkey architecture from blueprint to global commissioning.
          </h1>
          <p className="mt-4 max-w-2xl text-slate-300 text-lg leading-relaxed">
            Pair Meridian hardware with certified systems architects for pre-imaged deployments, zero-trust networking, and acoustic workspace buildouts.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {ENTERPRISE_SERVICES.map((service) => (
              <Card key={service.id} className="p-8 flex flex-col justify-between" hover>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="blue">
                      <ShieldCheck className="h-3.5 w-3.5" /> {service.sla}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {service.delivery}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">
                    {service.title}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-blue-700">
                    {service.tagline}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {service.description}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
                    {service.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </div>

          {/* Service Inquiry Form */}
          <Card className="mt-12 p-8 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-4">
                <Badge variant="navy">Solutions Architecture</Badge>
                <h2 className="font-display text-3xl font-bold text-navy-900">
                  Request a Custom Deployment Scope
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Share your seat count, site locations, and timeline. Our engineering team prepares a tailored hardware bill of materials, acoustic/network blueprint, and SLA proposal.
                </p>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2 text-xs text-slate-600">
                  <p className="font-semibold text-navy-900">Included in every consultation:</p>
                  <p>• Hardware &amp; license sizing benchmark</p>
                  <p>• Volume procurement &amp; Net-30/60 terms</p>
                  <p>• Security compliance alignment (SOC 2 / ISO 27001)</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    {...register('name')}
                    error={errors.name?.message}
                    placeholder="Jordan Taylor"
                  />
                  <Input
                    label="Work Email"
                    type="email"
                    {...register('email')}
                    error={errors.email?.message}
                    placeholder="jordan@enterprise.com"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Company / Organization"
                    {...register('company')}
                    error={errors.company?.message}
                    placeholder="GlobalCorp Cloud"
                  />
                  <Input
                    label="Phone (Optional)"
                    {...register('phone')}
                    placeholder="+1 (415) 555-0190"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Primary Service
                    </label>
                    <select
                      {...register('serviceType')}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      {ENTERPRISE_SERVICES.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Estimated Budget
                    </label>
                    <select
                      {...register('budgetRange')}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      <option value="$15,000 - $50,000">$15,000 – $50,000</option>
                      <option value="$50,000 - $150,000">$50,000 – $150,000</option>
                      <option value="$150,000 - $500,000">$150,000 – $500,000</option>
                      <option value="$500,000+">$500,000+</option>
                    </select>
                  </div>
                  <Input
                    label="Target Timeline"
                    {...register('timeline')}
                    placeholder="Q1 2027"
                  />
                </div>

                <Textarea
                  label="Project Scope & Requirements"
                  rows={4}
                  {...register('message')}
                  error={errors.message?.message}
                  placeholder="Describe your target offices, seat counts, security posture, or acoustic requirements..."
                />

                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  isLoading={isSubmitting}
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  Submit Service Inquiry
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </section>
    </PageTransition>
  );
}
