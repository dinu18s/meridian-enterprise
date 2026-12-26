import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function ForgotPasswordPage() {
  useDocumentTitle('Reset Password', 'Recover access to your Meridian Enterprise account.');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [demoToken, setDemoToken] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/forgot-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Request failed');

      if (json.demoResetToken) {
        setDemoToken(json.demoResetToken);
        setToken(json.demoResetToken);
      }
      showToast('Reset Instructions Issued', {
        description: json.message,
      });
      setStep('reset');
    } catch (err) {
      showToast('Error', {
        description: err instanceof Error ? err.message : 'Unable to process request',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      showToast('Password Updated', {
        description: 'You may now sign in with your new password.',
      });
      navigate('/login');
    } catch (err) {
      showToast('Reset failed', {
        description: err instanceof Error ? err.message : 'Invalid or expired token.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] bg-slate-50 flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
            Account Password Recovery
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {step === 'request'
              ? 'Enter your email to generate a secure recovery token.'
              : 'Enter your recovery token and choose a new password.'}
          </p>
        </div>

        <Card className="p-7 space-y-4">
          {step === 'request' ? (
            <form onSubmit={handleRequest} className="space-y-4">
              <Input
                label="Account Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex.morgan@acme.io"
              />
              <Button type="submit" variant="accent" fullWidth isLoading={loading}>
                Send Recovery Token
              </Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              {demoToken && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
                  <strong>Demo Mode Token:</strong> SMTP is not configured locally, so your reset token has been prefilled below.
                </div>
              )}
              <Input
                label="Reset Token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
              <Input
                label="New Password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
              <Button type="submit" variant="accent" fullWidth isLoading={loading}>
                Update Password
              </Button>
            </form>
          )}
        </Card>

        <p className="text-center text-sm text-slate-600">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
