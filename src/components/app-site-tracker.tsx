// src/components/app-site-tracker.tsx
'use client';

import { useEffect } from 'react';

import { trackSiteVisit } from '@/app/page.actions';

export function SiteTracker() {
  useEffect(() => {
    // IP는 Server Action이 middleware의 x-client-ip 헤더에서 직접 읽는다
    trackSiteVisit();
  }, []);

  return null;
}
