'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useUpdateProfile } from '@/hook/useAccount';
import { useMe } from '@/hook/useAuth';
import type { Gender } from '@/models/account';

export default function UserProfilePage() {
  const t = useTranslations('account');
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');

  const { data: user } = useMe();
  const updateProfile = useUpdateProfile();

  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('OTHER');
  const [dob, setDob] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setGender(user.gender ?? 'OTHER');
      setDob(user.dob ? user.dob.slice(0, 10) : '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        name,
        gender,
        dob: dob || undefined,
      });
      toast.success(t('profileUpdated'));
    } catch {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="rounded-xs border border-hairline bg-surface p-6 sm:p-8">
      <h2 className="font-display text-lg font-bold uppercase tracking-[0.06em] text-ink">
        {t('profile')}
      </h2>

      <form onSubmit={handleSubmit} className="mt-6 max-w-lg space-y-5">
        <Input
          label={tAuth('email')}
          value={user?.email ?? ''}
          disabled
        />
        <Input
          label={tAuth('name')}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="gender-select"
              className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
            >
              {t('gender')}
            </label>
            <select
              id="gender-select"
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="h-11 rounded-xs border border-hairline bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
            >
              <option value="MALE">{t('genderMale')}</option>
              <option value="FEMALE">{t('genderFemale')}</option>
              <option value="OTHER">{t('genderOther')}</option>
            </select>
          </div>

          <Input
            label={t('dob')}
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={updateProfile.isPending}
        >
          {tCommon('save')}
        </Button>
      </form>
    </div>
  );
}
