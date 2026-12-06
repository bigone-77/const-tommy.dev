import { unstable_cache } from 'next/cache';

import { prisma } from '@/lib/prisma';

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국 시간(Asia/Seoul) 기준 오늘 자정을 UTC Date로 반환한다. */
function getKstStartOfToday(now = Date.now()): Date {
  const kst = new Date(now + KST_OFFSET_MS);
  const kstMidnightAsUtc = Date.UTC(
    kst.getUTCFullYear(),
    kst.getUTCMonth(),
    kst.getUTCDate(),
  );
  return new Date(kstMidnightAsUtc - KST_OFFSET_MS);
}

export interface VisitorStats {
  today: number;
  total: number;
}

/**
 * 방문자 수 (SiteVisit은 IP당 24시간에 1건).
 * headers()/cookies()를 쓰지 않으므로 정적 페이지에서 호출해도 동적 렌더링으로 바뀌지 않는다.
 * 1시간 캐시라서 자정 직후에는 최대 1시간 동안 전날 기준 '오늘' 값이 보일 수 있다.
 */
export const getVisitorStats = unstable_cache(
  async (): Promise<VisitorStats> => {
    const [today, total] = await Promise.all([
      prisma.siteVisit.count({
        where: { createdAt: { gte: getKstStartOfToday() } },
      }),
      prisma.siteVisit.count(),
    ]);

    return { today, total };
  },
  ['visitor-stats'],
  { revalidate: 3600, tags: ['visitor-stats'] },
);
