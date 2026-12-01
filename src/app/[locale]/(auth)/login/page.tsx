'use client';

import axios from 'axios';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import toast from 'react-hot-toast';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLoginMutation } from '@/hook/useAuth';
import { Link, useRouter } from '@/i18n/navigation';

function LoginFormContent() {
  const t = useTranslations('auth');
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginMutation.mutateAsync({ email, password });
      toast.success(t('loginSuccess'));
      const redirectParam = searchParams.get('redirect');
      if (redirectParam && redirectParam.startsWith('/')) {
        window.location.href = redirectParam;
      } else {
        router.push('/');
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Invalid credentials')
        : 'Login failed';
      toast.error(String(msg));
    }
  };

  return (
    <AuthSplitShell title={t('login')} subtitle={t('loginSubtitle')}>
      <form onSubmit={handleSubmit} className="space-y-4">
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
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline"
          >
            {t('forgotPassword')}?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loginMutation.isPending}
        >
          {t('login')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        {t('noAccount')}{' '}
        <Link
          href="/signup"
          className="font-semibold text-ink underline-offset-4 hover:text-accent hover:underline"
        >
          {t('signup')}
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormContent />
    </Suspense>
  );
}
