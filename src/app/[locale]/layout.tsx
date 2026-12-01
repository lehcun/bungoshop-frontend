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

export const metadata: Metadata = {
  title: {
    default: 'BUNGOSHOP — Editorial Streetwear Archive',
    template: '%s | BUNGOSHOP',
  },
  description:
    'Flagship Editorial Streetwear e-commerce platform — sneakers, heavyweight apparel, bags & accessories.',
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
