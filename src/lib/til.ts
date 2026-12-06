import { cache } from 'react';

import { prisma } from '@/lib/prisma';

/**
 * 공개된 TIL 한 건.
 * React cache()로 감싸서 같은 요청 안의 generateMetadata와 페이지 본문이 한 번의 조회를 공유한다.
 */
export const getPublishedTil = cache(async (id: string) => {
  return prisma.til.findFirst({
    where: { id, published: true },
  });
});
