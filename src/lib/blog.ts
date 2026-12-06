import { cache } from 'react';

import { prisma } from '@/lib/prisma';

/**
 * 공개된 블로그 글 한 건.
 * React cache()로 감싸서 같은 요청 안의 generateMetadata와 페이지 본문이 한 번의 조회를 공유한다.
 */
export const getPublishedPost = cache(async (id: string) => {
  return prisma.post.findFirst({
    where: { id, published: true },
  });
});

/**
 * 관련 글 추천(ReadMoreSection)용 후보 목록.
 * 시리즈/태그 일치 점수를 매기려면 공개 글 전체가 필요하지만, 본문(content)은 쓰지 않으므로
 * 점수 계산과 카드 표시에 필요한 필드만 가져온다.
 */
export async function getRelatedPostCandidates() {
  return prisma.post.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      thumbnail: true,
      tags: true,
      seriesId: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}
