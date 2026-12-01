'use client';

import axios from 'axios';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';
import { OtpInput } from '@/components/auth/OtpInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Link, useRouter } from '@/i18n/navigation';
import { resetPasswordWithOtp, sendForgotPasswordOtp } from '@/lib/api/account';

export default function ForgotPasswordPage() {
  const t = useTranslations('auth');
  const router = useRouter();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendForgotPasswordOtp(email);
      toast.success(t('otpSent'));
      setStep('reset');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Failed to send OTP')
        : 'Failed to send OTP';
      toast.error(String(msg));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPasswordWithOtp({ email, code: otp, newPassword });
      toast.success(t('resetSuccess'));
      router.push('/login');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Reset failed')
        : 'Reset failed';
      toast.error(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      title={t('forgotPassword')}
      subtitle={
        step === 'email' ? t('forgotSubtitle') : t('otpSubtitle', { email })
      }
    >
      {step === 'email' ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <Input
            label={t('email')}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
          >
            {t('sendOtp')}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-5">
          <OtpInput value={otp} onChange={setOtp} />
          <Input
            label={t('newPassword')}
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
          />
          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            disabled={otp.length < 6}
            loading={loading}
          >
            {t('resetPasswordBtn')}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink-secondary">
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
