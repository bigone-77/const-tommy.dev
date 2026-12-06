import type { Metadata } from 'next';
import localFont from 'next/font/local';

import { GoogleTagManager } from '@next/third-parties/google';

import { AppBreadCrumb } from '@/components/app-breadcrumb';
import { AppSidebar } from '@/components/app-sidebar';
import { SiteTracker } from '@/components/app-site-tracker';
import { ApolloProvider } from '@/components/provider/apollo-provider';
import { ThemeProvider } from '@/components/provider/theme-provider';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';

import './globals.css';

const pretendard = localFont({
  src: '../assets/font/PretendardVariable.woff2',
  display: 'swap',
  weight: '45 920',
  variable: '--font-pretendard',
});

export const metadata: Metadata = {
  title: {
    default: 'const-tommy.dev',
    template: '%s | const-tommy.dev',
  },
  description: '프론트엔드 개발자 Tommy의 개인 기술 아카이브입니다.',
  authors: {
    name: 'tommy-shin',
    url: 'https://github.com/bigone-77',
  },
  creator: 'tommy-shin',
  publisher: 'tommy-shin',
  formatDetection: {
    email: true,
    telephone: false,
    address: false,
  },
  metadataBase: new URL('https://const-tommy.dev'),
  // canonical은 루트에 두지 않는다: 하위 페이지가 덮어쓰지 않으면 '/'가 그대로 상속되어
  // 모든 페이지가 홈의 중복으로 취급된다. 각 페이지에서 명시적으로 선언할 것.
  verification: {
    other: {
      'naver-site-verification': '3a702e2d388f0641f86399972cf78345d03730ad',
    },
  },

  openGraph: {
    title: 'const-tommy.dev',
    description: '세상에 하나뿐인 Tommy의 기록들.',
    url: 'https://const-tommy.dev',
    siteName: 'const-tommy.dev',
    locale: 'ko_KR',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'const-tommy.dev 로고',
      },
    ],
  },
  // 하위 페이지에서 twitter를 따로 선언하면 이 값이 통째로 대체되므로 card를 함께 넣을 것.
  // title/description/image는 Next가 openGraph 값에서 채운다.
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // headers()를 여기서 호출하면 앱 전체가 동적 렌더링이 되므로,
  // IP는 SiteTracker → trackSiteVisit(Server Action)에서 읽는다.
  return (
    <html lang='ko' suppressHydrationWarning>
      <body className={pretendard.className}>
        <ApolloProvider>
          <ThemeProvider
            attribute='class'
            defaultTheme='system'
            enableSystem
            disableTransitionOnChange
          >
            <SidebarProvider>
              <SiteTracker />
              <AppSidebar />
              <SidebarInset>
                <header className='bg-background/80 sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b px-4 backdrop-blur-md transition-all duration-200'>
                  <SidebarTrigger className='hover:bg-accent transition-colors duration-200' />
                  <AppBreadCrumb />
                </header>

                <div className='relative flex flex-1 flex-col'>
                  <main className='@container/main relative flex-1 p-6 lg:p-10'>
                    {children}
                  </main>
                </div>
              </SidebarInset>
            </SidebarProvider>
          </ThemeProvider>
        </ApolloProvider>

        <GoogleTagManager gtmId='GTM-5759RQQ7' />
      </body>
    </html>
  );
}
