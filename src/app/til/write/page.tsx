import { Metadata } from 'next';

import { AppLayout } from '@/components/app-layout';
import { PostEditorContainer } from '@/components/post/post-editor-container';

import { createTilAction } from './page.actions';

export const metadata: Metadata = {
  robots: { index: false },
};

export default function Page() {
  return (
    <AppLayout>
      <PostEditorContainer
        mode='til'
        action={createTilAction}
        submitLabel='기록하기'
      />
    </AppLayout>
  );
}
