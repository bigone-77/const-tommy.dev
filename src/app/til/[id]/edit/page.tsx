import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AppLayout } from '@/components/app-layout';
import { PostEditorContainer } from '@/components/post/post-editor-container';
import { prisma } from '@/lib/prisma';

// 🚀 경로 확인 필요
import { updateTilAction } from './page.actions';

export const metadata: Metadata = {
  robots: { index: false },
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const til = await prisma.til.findUnique({ where: { id } });
  if (!til) return notFound();

  const boundAction = updateTilAction.bind(null, id);

  return (
    <AppLayout>
      <PostEditorContainer
        mode='til'
        initialData={{
          title: til.title,
          content: til.content,
          tags: til.tags,
        }}
        action={boundAction}
        submitLabel='수정하기'
      />
    </AppLayout>
  );
}
