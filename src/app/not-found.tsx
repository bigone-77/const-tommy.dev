import Link from 'next/link';

import { ArrowLeft, BookOpen } from 'lucide-react';

import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';

/**
 * 404 화면. 일치하는 라우트가 없을 때와 상세 페이지에서 notFound()를 호출했을 때 모두 표시된다.
 * 테마 색상 토큰(foreground/muted-foreground/primary)만 써서 라이트/다크 모드 모두 읽히게 한다.
 */
export default function NotFound() {
  return (
    <AppLayout>
      <section
        aria-labelledby='not-found-title'
        className='flex min-h-[60vh] flex-col items-center justify-center gap-8 text-center'
      >
        <div className='space-y-4'>
          <p className='text-primary font-mono text-6xl font-black tracking-tighter md:text-7xl'>
            404
          </p>
          <h1
            id='not-found-title'
            className='text-foreground text-2xl font-bold tracking-tight md:text-3xl'
          >
            페이지를 찾을 수 없습니다
          </h1>
          <p className='text-muted-foreground mx-auto max-w-md text-base leading-relaxed break-keep'>
            주소가 바뀌었거나 삭제된 기록일 수 있습니다. 아래에서 다른 기록을
            찾아보세요.
          </p>
        </div>

        <div className='flex flex-col gap-3 sm:flex-row'>
          <Button asChild size='lg' className='rounded-full px-6 font-bold'>
            <Link href='/'>
              <ArrowLeft className='size-4' />
              홈으로
            </Link>
          </Button>
          <Button
            asChild
            size='lg'
            variant='outline'
            className='rounded-full px-6 font-bold'
          >
            <Link href='/blog'>
              <BookOpen className='size-4' />
              블로그 보기
            </Link>
          </Button>
        </div>
      </section>
    </AppLayout>
  );
}
