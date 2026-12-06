import Link from 'next/link';

import { AppImage } from '@/components/app-image';
import { getRelatedPostCandidates } from '@/lib/blog';
import { getFormattedDate } from '@/lib/utils';

interface ReadMoreSectionProps {
  currentId: string;
  currentTags?: string[];
  currentSeriesId?: string | null;
}

export async function ReadMoreSection({
  currentId,
  currentTags = [],
  currentSeriesId,
}: ReadMoreSectionProps) {
  // 점수 계산에 공개 글 전체가 필요하지만, 본문(content) 없이 필요한 필드만 조회한다
  const candidates = await getRelatedPostCandidates();

  const recommendedPosts = candidates
    .filter((post) => post.id !== currentId)
    .map((post) => {
      const isSameSeries = currentSeriesId && post.seriesId === currentSeriesId;
      const seriesScore = isSameSeries ? 1000 : 0;

      const tagOverlap = currentTags.filter((tag) =>
        post.tags?.includes(tag),
      ).length;

      return {
        url: `/blog/${post.id}`,
        title: post.title,
        date: post.createdAt,
        thumbnail: post.thumbnail,
        relevanceScore: seriesScore + tagOverlap,
      };
    })
    .sort((a, b) => {
      if (b.relevanceScore !== a.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      return b.date.getTime() - a.date.getTime();
    })
    .slice(0, 3);

  if (recommendedPosts.length === 0) return null;

  return (
    <section className='border-border mt-20 border-t pt-12'>
      <h2 className='mb-8 text-2xl font-bold tracking-tight'>관련 게시글</h2>
      <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
        {recommendedPosts.map((post) => (
          <Link
            key={post.url}
            href={post.url}
            className='group flex flex-col space-y-3'
          >
            <div className='aspect-video overflow-hidden rounded-xl border shadow-sm transition-shadow group-hover:shadow-md'>
              <AppImage
                src={post.thumbnail}
                alt={post.title}
                fill
                imageClassName='object-cover'
                sizes='(max-width: 768px) 100vw, 33vw'
              />
            </div>

            <div className='space-y-1'>
              <h3 className='group-hover:text-primary line-clamp-1 font-bold transition-colors'>
                {post.title}
              </h3>
              <time className='text-muted-foreground/60 text-[11px] font-medium uppercase'>
                {getFormattedDate(post.date, 'yyyy년 M월 d일')}
              </time>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
