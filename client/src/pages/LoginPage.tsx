import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  useDocumentTitle('Sign In', 'Sign in to your Meridian Enterprise account.');
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    try {
      const user = await login(values.email, values.password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(user.role === 'ADMIN' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Invalid email or password.'
      );
    }
  };

  const fillDemo = (role: 'admin' | 'customer') => {
    if (role === 'admin') {
      setValue('email', 'admin@meridian.enterprise');
      setValue('password', 'Admin@1234');
    } else {
      setValue('email', 'alex.morgan@acme.io');
      setValue('password', 'Customer@1234');
    }
  };

  return (
    <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="font-display text-3xl font-extrabold text-navy-900">
            Sign in to Meridian
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Access procurement orders, tracking, and enterprise administration.
          </p>
        </div>

        <Card className="p-7 space-y-5">
          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Work Email"
              type="email"
              leftIcon={<Mail className="h-4 w-4" />}
              {...register('email')}
              error={errors.email?.message}
              placeholder="name@company.com"
            />
            <Input
              label="Password"
              type="password"
              leftIcon={<Lock className="h-4 w-4" />}
              {...register('password')}
              error={errors.password?.message}
              placeholder="••••••••"
            />

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Sign In
            </Button>
          </form>

          {/* Demo Account Quick Fill */}
          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Shield className="h-3.5 w-3.5 text-violet-600" />
              Demo Evaluation Accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fillDemo('customer')}
              >
                Fill Customer
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fillDemo('admin')}
              >
                Fill Admin
              </Button>
            </div>
          </div>
        </Card>

        <p className="text-center text-sm text-slate-600">
          New organization?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">
            Create an enterprise account
          </Link>
        </p>
      </div>
    </div>
  );
}
