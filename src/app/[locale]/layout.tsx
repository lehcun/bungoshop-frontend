import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { Be_Vietnam_Pro, Syne } from 'next/font/google';
import { notFound } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import { routing } from '@/i18n/routing';
import MotionProvider from '@/providers/MotionProvider';
import ReactQueryProvider from '@/providers/ReactQueryProvider';
import '../globals.css';

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam-pro',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bungoshop.io.vn';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'BUNGOSHOP — Editorial Streetwear Archive',
    template: '%s | BUNGOSHOP',
  },
  description:
    'Flagship Editorial Streetwear e-commerce platform — sneakers, heavyweight apparel, bags & accessories.',
  openGraph: {
    type: 'website',
    siteName: 'BUNGOSHOP',
    title: 'BUNGOSHOP — Editorial Streetwear Archive',
    description:
      'Curated iconic sneakers, heavyweight boxy tees, and everyday street essentials.',
    locale: 'vi_VN',
    alternateLocale: ['en_US'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BUNGOSHOP — Editorial Streetwear Archive',
    description:
      'Curated iconic sneakers, heavyweight boxy tees, and everyday street essentials.',
  },
  alternates: {
    languages: {
      vi: '/vi',
      en: '/en',
    },
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${syne.variable} ${beVietnamPro.variable}`}
    >
      <body className="bg-canvas text-ink antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ReactQueryProvider>
            <MotionProvider>
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 2400,
                  style: {
                    background: '#0D0D0D',
                    color: '#FAFAF8',
                    borderRadius: '2px',
                    fontSize: '13px',
                  },
                }}
              />
            </MotionProvider>
          </ReactQueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
