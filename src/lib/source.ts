import { type Source, loader } from 'fumadocs-core/source';

import { prisma } from './prisma';

// 블로그 글 조회는 src/lib/blog.ts (단건 조회 + React cache)로 대체됨

interface TilConfig {
  pageData: {
    title: string;
    date: Date;
    content: string;
    tags: string[];
  };
  metaData: Record<string, unknown>;
}

export async function getTilSource() {
  const tils = await prisma.til.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
  });

  const mySource: Source<TilConfig> = {
    files: tils.map((til) => ({
      type: 'page',
      path: `${til.id}.mdx`,
      data: {
        title: til.title,
        date: til.createdAt,
        content: til.content,
        tags: til.tags,
      },
    })),
  };

  return loader({
    baseUrl: '/til',
    source: mySource,
  });
}
