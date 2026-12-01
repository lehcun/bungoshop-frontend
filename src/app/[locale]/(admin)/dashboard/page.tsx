'use client';

import { AlertTriangle, DollarSign, ShoppingCart, Users } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAdminAnalytics } from '@/hook/useAdmin';
import { formatVnd } from '@/lib/utils';

export default function AdminOverviewPage() {
  const t = useTranslations('admin');
  const locale = useLocale() === 'en' ? 'en' : 'vi';
  const { data, isLoading } = useAdminAnalytics();

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  const kpiCards = [
    {
      label: t('kpiRevenue'),
      value: formatVnd(data.kpis.totalRevenue, locale),
      icon: DollarSign,
    },
    {
      label: t('kpiOrders'),
      value: String(data.kpis.totalOrders),
      icon: ShoppingCart,
    },
    {
      label: t('kpiCustomers'),
      value: String(data.kpis.totalCustomers),
      icon: Users,
    },
    {
      label: t('kpiLowStock'),
      value: String(data.kpis.lowStockCount),
      icon: AlertTriangle,
      accent: data.kpis.lowStockCount > 0,
    },
  ];

  const chartData = data.dailyRevenue30d.map((d) => ({
    ...d,
    shortDate: d.date.slice(5),
  }));

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
        {t('dashboard')}
      </h1>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-xs border border-hairline bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {label}
              </span>
              <Icon
                className={`h-4 w-4 ${accent ? 'text-accent' : 'text-ink-secondary'}`}
              />
            </div>
            <p
              className={`mt-3 font-display text-2xl font-extrabold tabular-nums ${
                accent ? 'text-accent' : 'text-ink'
              }`}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Recharts 30-Day Revenue Chart */}
      <div className="rounded-xs border border-hairline bg-surface p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
            {t('revenue30d')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.ordersByStatus).map(([status, count]) => (
              <Badge key={status} variant="neutral">
                {status}: {count}
              </Badge>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="bungoRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d0d0d" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#0d0d0d" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e6e4de" strokeDasharray="3 3" />
              <XAxis
                dataKey="shortDate"
                tick={{ fontSize: 11, fill: '#7a7a74' }}
                tickLine={false}
                axisLine={{ stroke: '#e6e4de' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#7a7a74' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) =>
                  v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}M`
                    : v >= 1_000
                      ? `${Math.round(v / 1_000)}K`
                      : String(v)
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0d0d0d',
                  border: 'none',
                  borderRadius: '2px',
                  color: '#fafaf8',
                  fontSize: '12px',
                }}
                formatter={(val) => [
                  formatVnd(Number(val ?? 0), locale),
                  t('kpiRevenue'),
                ]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#0d0d0d"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#bungoRevGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom 2-Col Split: Low Stock + Top Selling */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xs border border-hairline bg-surface p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
            {t('lowStockAlerts')}
          </h2>
          <div className="mt-4 divide-y divide-hairline">
            {data.lowStockVariants.length === 0 ? (
              <p className="py-4 text-sm text-muted">—</p>
            ) : (
              data.lowStockVariants.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-ink">{v.product.name}</p>
                    <p className="text-xs text-muted">
                      {[v.color, v.size, v.sku].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <Badge variant={v.stock === 0 ? 'danger' : 'warning'}>
                    {t('stock')}: {v.stock}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xs border border-hairline bg-surface p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
            {t('topSelling')}
          </h2>
          <div className="mt-4 divide-y divide-hairline">
            {data.topSellingProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-xs bg-surface-subtle">
                    {p.imageUrl && (
                      <Image
                        src={p.imageUrl}
                        alt={p.name}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{p.name}</p>
                    <Price amount={p.price} size="sm" />
                  </div>
                </div>
                <Badge variant="neutral">
                  {t('sold')}: {p.soldCount}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
