'use client';

import axios from 'axios';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAdminLoginMutation } from '@/hook/useAuth';
import { useRouter } from '@/i18n/navigation';

export default function AdminLoginPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const adminLogin = useAdminLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminLogin.mutateAsync({ email, password });
      toast.success(t('loginSuccess'));
      router.push('/dashboard');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Admin authentication failed')
        : 'Admin authentication failed';
      toast.error(String(msg));
    }
  };

  return (
    <AuthSplitShell
      eyebrow="BUNGOSHOP / ADMIN SUITE 2.0"
      title={t('adminLogin')}
      subtitle={t('adminSubtitle')}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={t('email')}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@bungoshop.io.vn"
        />
        <Input
          label={t('password')}
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={adminLogin.isPending}
        >
          {t('adminLogin')}
        </Button>
      </form>
    </AuthSplitShell>
  );
}
