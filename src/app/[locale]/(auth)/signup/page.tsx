'use client';

import axios from 'axios';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';
import { OtpInput } from '@/components/auth/OtpInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useVerifyRegisterMutation } from '@/hook/useAuth';
import { Link, useRouter } from '@/i18n/navigation';
import { registerUser, resendRegisterOtp } from '@/lib/api/account';

export default function SignupPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const verifyMutation = useVerifyRegisterMutation();

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await registerUser({ name, email, password });
      toast.success(t('otpSent'));
      setStep('otp');
      setCountdown(60);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Signup failed')
        : 'Signup failed';
      toast.error(String(msg));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await verifyMutation.mutateAsync({ email, code: otp });
      toast.success(t('loginSuccess'));
      router.push('/');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Invalid OTP')
        : 'Invalid OTP';
      toast.error(String(msg));
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      await resendRegisterOtp(email);
      toast.success(t('otpSent'));
      setCountdown(60);
    } catch {
      toast.error('Failed to resend OTP');
    }
  };

  return (
    <AuthSplitShell
      title={step === 'form' ? t('signup') : t('otpTitle')}
      subtitle={
        step === 'form' ? t('signupSubtitle') : t('otpSubtitle', { email })
      }
    >
      {step === 'form' ? (
        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            label={t('name')}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label={t('email')}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Input
            label={t('password')}
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
          >
            {t('signup')}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="space-y-6">
          <OtpInput value={otp} onChange={setOtp} />
          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            disabled={otp.length < 6}
            loading={verifyMutation.isPending}
          >
            {t('verifyOtp')}
          </Button>
          <div className="text-center">
            <button
              type="button"
              disabled={countdown > 0}
              onClick={handleResend}
              className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-secondary hover:text-ink disabled:opacity-50"
            >
              {countdown > 0
                ? t('resendIn', { seconds: countdown })
                : t('resendOtp')}
            </button>
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink-secondary">
        {t('hasAccount')}{' '}
        <Link
          href="/login"
          className="font-semibold text-ink underline-offset-4 hover:text-accent hover:underline"
        >
          {t('login')}
        </Link>
      </p>
    </AuthSplitShell>
  );
}
