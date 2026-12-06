import { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { remarkGfm } from 'fumadocs-core/mdx-plugins';
import { DocsBody } from 'fumadocs-ui/page';
import { ArrowLeft, Clock, Eye } from 'lucide-react';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';

import { AppLayout } from '@/components/app-layout';
import { EditDeleteBtn } from '@/components/post/post-edit-delete-btn';
import { ReadMoreSection } from '@/components/read-more-section';
import { ReadProgressBar } from '@/components/read-progressbar';
import { TableOfContents } from '@/components/table-of-contents';
import { Button } from '@/components/ui/button';
import { H1Typography } from '@/components/ui/typography';
import { auth } from '@/lib/auth';
import { getPublishedPost } from '@/lib/blog';
import { BreadcrumbSetter } from '@/lib/breadcrumb-store';
import { extractHeadings } from '@/lib/toc';
import { getFormattedDate, toPlainExcerpt } from '@/lib/utils';
import { getMDXComponents } from '@/mdx-components';

import { BlogSeriesAccordion } from './_components/blog-series-accordion';
import { GiscusComments } from './_components/giscus-comments';
import { ViewCounter } from './_components/view-counter';
import { deletePost } from './page.actions';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  // cache()로 감싼 단건 조회: 같은 요청의 페이지 본문과 쿼리 1번을 공유한다
  const post = await getPublishedPost(id);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  const { title, tags, thumbnail, content, createdAt } = post;

  const ogImage = thumbnail || '/og-image.png';
  // 본문 요약을 description으로 쓰고, 요약이 비면(이미지·코드만 있는 글 등) 제목 기반 문구로 대체
  const description =
    toPlainExcerpt(content, 160) || `${title} - Tommy의 기술 포스트`;

  return {
    title: title,
    description,
    keywords: tags?.join(', '),
    alternates: {
      canonical: `/blog/${id}`,
    },
    openGraph: {
      title: `${title} | const-tommy.dev`,
      description,
      url: `/blog/${id}`,
      siteName: 'const-tommy.dev',
      locale: 'ko_KR',
      type: 'article',
      publishedTime: createdAt.toISOString(),
      tags,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} 썸네일`,
        },
      ],
    },
  };
}

export default async function Page({ params }: Props) {
  const session = await auth();
  const isAdmin = session?.user?.isAdmin;

  const { id } = await params;

  const post = await getPublishedPost(id);

  if (!post) return notFound();

  const { title, content, tags, seriesId, viewCount, readingTime } = post;
  const date = post.createdAt;

  const headings = extractHeadings(content);
  const hasToc = headings?.length > 0;

  return (
    <AppLayout
      aside={
        hasToc ? (
          <div className='border-border bg-card rounded-xl border p-5 shadow-sm'>
            <p className='text-muted-foreground/50 mb-3 text-[11px] font-bold tracking-widest uppercase'>
              목차
            </p>
            <TableOfContents headings={headings} />
          </div>
        ) : null
      }
    >
      <ReadProgressBar />
      <BreadcrumbSetter title={title} />

      <div className='space-y-8'>
        <div className='flex items-center justify-between'>
          <Button
            variant='ghost'
            asChild
            className='text-muted-foreground hover:text-foreground h-8 gap-2 px-2'
          >
            <Link href='/blog'>
              <ArrowLeft className='h-4 w-4' />
              <span className='text-sm font-medium'>목록으로</span>
            </Link>
          </Button>
          {isAdmin && (
            <EditDeleteBtn id={id} basePath='blog' deleteAction={deletePost} />
          )}
        </div>

        <div className='space-y-4'>
          <H1Typography className='text-start leading-tight'>
            {title}
          </H1Typography>

          {/* 항목 안에서는 줄바꿈하지 않고, 좁은 화면에서는 항목 단위로만 다음 줄로 넘긴다 */}
          <div className='text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm'>
            <time className='font-medium whitespace-nowrap'>
              {getFormattedDate(new Date(date), 'yyyy년 M월 d일')}
            </time>
            {/* 구분점은 sm 이상에서만: 모바일에서 줄 끝에 '·'만 남지 않도록 gap으로만 구분 */}
            <span className='text-muted-foreground/30 hidden sm:inline'>·</span>
            <div className='flex items-center gap-1 whitespace-nowrap'>
              <Eye className='h-3.5 w-3.5' />
              <span>{viewCount?.toLocaleString() ?? 0} views</span>
            </div>
            <span className='text-muted-foreground/30 hidden sm:inline'>·</span>
            <div className='flex items-center gap-1 whitespace-nowrap'>
              <Clock className='h-3.5 w-3.5' />
              <span>{readingTime ?? 5} min read</span>
            </div>
          </div>

          {tags && tags.length > 0 && (
            <div className='flex flex-wrap gap-3'>
              {tags.map((tag: string) => (
                <span
                  key={tag}
                  className='bg-muted text-muted-foreground flex h-6 w-fit items-center justify-center rounded-md border px-3 text-sm font-medium'
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {seriesId && (
          <BlogSeriesAccordion seriesId={seriesId} currentPostId={id} />
        )}

        <hr className='border-border/50' />

        <div className='prose dark:prose-invert prose-lg max-w-none'>
          <DocsBody>
            <MDXRemote
              source={content}
              components={getMDXComponents()}
              options={{
                mdxOptions: {
                  format: 'md',
                  remarkPlugins: [remarkGfm],
                  rehypePlugins: [
                    rehypeRaw,
                    [
                      rehypePrettyCode,
                      {
                        theme: { dark: 'one-dark-pro', light: 'github-light' },
                        keepBackground: true,
                        showLineNumbers: true,
                        onVisitLine(node: any) {
                          if (node.children.length === 0) {
                            node.children = [{ type: 'text', value: ' ' }];
                          }
                        },
                      },
                    ],
                    rehypeSlug,
                  ],
                },
              }}
            />
          </DocsBody>
        </div>

        <div className='mt-16 border-t pt-10'>
          <GiscusComments />
          <ReadMoreSection
            currentId={id}
            currentTags={tags}
            currentSeriesId={seriesId}
          />
        </div>
      </div>

      <ViewCounter postId={id} />
    </AppLayout>
  );
}
