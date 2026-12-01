'use client';

import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAdminUsers, useUpdateUserStatus } from '@/hook/useAdmin';

export default function AdminUsersPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');

  const { data: users = [], isLoading } = useAdminUsers();
  const updateStatus = useUpdateUserStatus();

  const handleToggle = async (id: string, currentStatus: string) => {
    const next = currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    try {
      await updateStatus.mutateAsync({ id, status: next });
      toast.success(t('userStatusUpdated'));
    } catch {
      toast.error('Could not update user status');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
        {t('users')}
      </h1>

      <div className="overflow-x-auto rounded-xs border border-hairline bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  {tCommon('loading')}
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{u.name}</p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === 'ADMIN' ? 'hot' : 'neutral'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums">
                    {u.orders?.length ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        u.status === 'ACTIVE'
                          ? 'success'
                          : u.status === 'SUSPENDED'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {u.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'ADMIN' && (
                      <Button
                        size="sm"
                        variant={
                          u.status === 'SUSPENDED' ? 'outline' : 'danger'
                        }
                        loading={updateStatus.isPending}
                        onClick={() => handleToggle(u.id, u.status)}
                      >
                        {u.status === 'SUSPENDED'
                          ? t('activate')
                          : t('suspend')}
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
