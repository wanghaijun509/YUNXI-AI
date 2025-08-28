/**
 * 云夕AI平台 - 根布局组件
 * 提供全局样式、字体、元数据等配置
 */

import type { Metadata } from 'next';
import { Inter, Noto_Sans_SC } from 'next/font/google';
import './globals.css';
import { ClientWrapper } from '@/components/ClientWrapper';

// 字体配置
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  variable: '--font-noto-sans-sc',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

// 元数据配置
export const metadata: Metadata = {
  title: {
    default: '云夕AI - 智能网络小说创作平台',
    template: '%s | 云夕AI',
  },
  description:
    '云夕AI是一个革命性的网络小说创作平台，利用先进的AI技术为作者提供全方位的创作支持，从构思到完稿，让创作变得更加轻松高效。',
  keywords: [
    'AI写作',
    '小说创作',
    '网络小说',
    '智能写作',
    '创作平台',
    '云夕AI',
    '人工智能',
    '文学创作',
  ],
  authors: [{ name: '云夕AI团队' }],
  creator: '云夕AI',
  publisher: '云夕AI',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('http://localhost:3001'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: 'http://localhost:3001',
    title: '云夕AI - 智能网络小说创作平台',
    description: '利用AI技术革新小说创作体验，让每个人都能成为优秀的小说家',
    siteName: '云夕AI',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: '云夕AI平台',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '云夕AI - 智能网络小说创作平台',
    description: '利用AI技术革新小说创作体验',
    images: ['/images/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
  },
};

// 视口配置
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};

/**
 * 根布局组件
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${notoSansSC.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* 预加载关键资源 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* 图标 */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* 性能优化 */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />

        {/* 安全性 */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />

        {/* PWA支持 */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="云夕AI" />

        {/* 结构化数据 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: '云夕AI',
              description: '智能网络小说创作平台',
              url: 'http://localhost:3001',
              applicationCategory: 'CreativeWork',
              operatingSystem: 'Any',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'CNY',
              },
              creator: {
                '@type': 'Organization',
                name: '云夕AI团队',
              },
            }),
          }}
        />
      </head>
      <body className="min-h-screen bg-transparent text-white antialiased" suppressHydrationWarning>
        {/* 无障碍跳转链接 */}
        <a
          href="#main-content"
          className={`sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4
            bg-primary-600 text-white px-4 py-2 rounded-lg z-50`}
        >
          跳转到主要内容
        </a>

        {/* 主要内容 */}
        <div id="main-content" className="relative">
          <ClientWrapper>
            {children}
          </ClientWrapper>
        </div>

        {/* 性能监控脚本 */}
        {process.env.NODE_ENV === 'production' && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                // 性能监控代码
                if ('performance' in window) {
                  window.addEventListener('load', function() {
                    setTimeout(function() {
                      const perfData = performance.getEntriesByType('navigation')[0];
                      // 开发环境下输出性能数据
                      if (process.env.NODE_ENV === 'development') {
                        console.log('页面加载性能:', {
                          loadTime: perfData.loadEventEnd - perfData.loadEventStart,
                          domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                          firstPaint: performance.getEntriesByType('paint')[0]?.startTime,
                        });
                      }
                    }, 0);
                  });
                }
              `,
            }}
          />
        )}
      </body>
    </html>
  );
}
