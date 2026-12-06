import { Metadata } from 'next';

import { PostEditorContainer } from '@/components/post/post-editor-container';

import { createPostAction } from './page.actions';

export const metadata: Metadata = {
  robots: { index: false },
};

export default async function Page() {
  return (
    <PostEditorContainer
      mode='blog'
      action={createPostAction}
      submitLabel='게시하기'
    />
  );
}
