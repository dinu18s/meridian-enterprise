import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Phone, MapPin, ChevronDown, Send } from 'lucide-react';
import { FAQS } from '../config/constants';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/Motion';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  company: z.string().optional(),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const OFFICES = [
  {
    city: 'San Francisco HQ',
    address: '548 Market Street, Suite 4200, San Francisco, CA 94104',
    phone: '+1 (415) 890-2400',
    hours: 'Mon–Fri, 8:00 AM – 6:00 PM PT',
    coords: { x: 22, y: 46 },
  },
  {
    city: 'London EMEA Hub',
    address: '22 Bishopsgate, Level 18, London EC2N 4BQ, UK',
    phone: '+44 20 7946 0921',
    hours: 'Mon–Fri, 8:30 AM – 6:00 PM GMT',
    coords: { x: 49, y: 34 },
  },
  {
    city: 'Singapore APAC Hub',
    address: '10 Marina Boulevard, Tower 2, Singapore 018983',
    phone: '+65 6812 4400',
    hours: 'Mon–Fri, 9:00 AM – 6:30 PM SGT',
    coords: { x: 78, y: 63 },
  },
];

export function ContactPage() {
  useDocumentTitle('Contact Us', 'Reach Meridian Enterprise sales, technical support, and regional hubs.');
  const { showToast } = useToast();
  const [selectedOffice, setSelectedOffice] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      showToast('Message Delivered', {
        description: 'Our enterprise desk will respond shortly.',
      });
      reset();
    } catch (err) {
      showToast('Could not send message', {
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const activeOffice = OFFICES[selectedOffice];

  return (
    <PageTransition>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="blue" className="bg-blue-500/20 text-blue-200 border-blue-400/30">
            Global Enterprise Desk
          </Badge>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
            Connect with Meridian
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Reach our procurement specialists, solutions engineers, or regional fulfillment hubs across North America, EMEA, and APAC.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Contact Info + Interactive Hub Map */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Direct Channels
                </h2>
                <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>enterprise@meridian.io</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>{activeOffice.phone}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" />
                    <span>{activeOffice.address}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-navy-900">
                  Global Fulfillment &amp; Engineering Hubs
                </h3>
                <div className="flex flex-wrap gap-2">
                  {OFFICES.map((office, idx) => (
                    <button
                      key={office.city}
                      type="button"
                      onClick={() => setSelectedOffice(idx)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selectedOffice === idx
                          ? 'bg-navy-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {office.city}
                    </button>
                  ))}
                </div>

                {/* Stylized Vector Global Hub Map */}
                <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-navy-950 p-4 text-white">
                  <div className="absolute inset-0 bg-hero-grid [background-size:20px_20px] opacity-50" />
                  {OFFICES.map((office, idx) => (
                    <button
                      key={office.city}
                      type="button"
                      onClick={() => setSelectedOffice(idx)}
                      style={{ left: `${office.coords.x}%`, top: `${office.coords.y}%` }}
                      aria-label={`Select ${office.city}`}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group"
                    >
                      <span
                        className={`flex h-4 w-4 rounded-full transition-transform ${
                          selectedOffice === idx
                            ? 'bg-violet-400 ring-4 ring-violet-400/30 scale-125'
                            : 'bg-blue-400/80 hover:scale-110'
                        }`}
                      />
                    </button>
                  ))}
                  <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-navy-900/90 border border-white/10 p-3 backdrop-blur-md">
                    <p className="text-xs font-bold text-white">{activeOffice.city}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{activeOffice.hours}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <Card className="p-8">
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Send a Message
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Have a procurement, technical compatibility, or partnership question? Send it directly to our team.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      {...register('name')}
                      error={errors.name?.message}
                      placeholder="Alex Morgan"
                    />
                    <Input
                      label="Work Email"
                      type="email"
                      {...register('email')}
                      error={errors.email?.message}
                      placeholder="alex@company.com"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Company (Optional)"
                      {...register('company')}
                      placeholder="Acme Global Systems"
                    />
                    <Input
                      label="Subject"
                      {...register('subject')}
                      error={errors.subject?.message}
                      placeholder="Volume quote / Technical inquiry"
                    />
                  </div>
                  <Textarea
                    label="Message"
                    rows={5}
                    {...register('message')}
                    error={errors.message?.message}
                    placeholder="How can Meridian assist your team?"
                  />
                  <Button
                    type="submit"
                    variant="accent"
                    size="lg"
                    isLoading={isSubmitting}
                    rightIcon={<Send className="h-4 w-4" />}
                  >
                    Send Message
                  </Button>
                </form>
              </Card>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mx-auto max-w-4xl">
            <div className="text-center mb-8">
              <Badge variant="violet">FAQ</Badge>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Card key={faq.question} className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left"
                    >
                      <span className="font-display text-base font-bold text-navy-900">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180 text-blue-600' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
