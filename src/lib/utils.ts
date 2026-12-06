import { type ClassValue, clsx } from 'clsx';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getFormattedDate = (
  date: string | Date | null | undefined,
  formatStr: string,
): string => {
  if (!date) return '';

  let d: Date;
  if (typeof date === 'string' && /^\d+$/.test(date)) {
    d = new Date(Number(date));
  } else {
    d = typeof date === 'string' ? new Date(date) : date;
  }

  if (isNaN(d.getTime())) return '';

  const KST_OFFSET = 9 * 60;
  const browserOffset = d.getTimezoneOffset();
  const shiftedDate = new Date(
    d.getTime() + (KST_OFFSET + browserOffset) * 60 * 1000,
  );

  return format(shiftedDate, formatStr, { locale: ko });
};

export const getNowKst = (): Date => new Date();

export const calculateReadingTime = (content: string): number => {
  const WORDS_PER_MINUTE = 200;
  const words = content.trim().split(/\s+/).length;
  const minutes = words / WORDS_PER_MINUTE;
  const roundedTime = Math.ceil(minutes / 5) * 5;

  return Math.max(5, roundedTime);
};

/**
 * 마크다운/HTML/MDX 본문을 미리보기·description용 평문으로 변환한다.
 * 태그를 먼저 제거해야 `>`만 지워져 `<u중요한</u` 같은 잔해가 남지 않는다.
 */
export function toPlainExcerpt(
  content: string | null | undefined,
  maxLength = 160,
): string {
  if (!content) return '';

  const plain = content
    .replace(/```[\s\S]*?```/g, ' ') // 코드 블록
    .replace(/<[^>]*>/g, ' ') // HTML/JSX 태그 (<u>, <ImageViewer />, ...)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // 이미지
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // 링크 → 텍스트만
    .replace(/`([^`]*)`/g, '$1') // 인라인 코드
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '') // 줄 앞 마크다운 기호
    .replace(/(\*\*|__|~~|\*|_)(\S[\s\S]*?\S|\S)\1/g, '$2') // 강조
    .replace(/^\s*([-*_]\s*){3,}$/gm, ' ') // 구분선
    .replace(/\s+/g, ' ')
    .trim();

  return plain.length > maxLength
    ? `${plain.slice(0, maxLength).trimEnd()}...`
    : plain;
}

/** 본문에서 첫 번째 이미지 URL을 찾는다 (마크다운 이미지 또는 <ImageViewer src="...">). */
export function extractFirstImage(
  content: string | null | undefined,
): string | null {
  if (!content) return null;

  // 마크다운 이미지와 <ImageViewer> 중 문서에서 먼저 나오는 것을 사용
  const pattern =
    /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)|<ImageViewer[^>]*\ssrc=["'](https?:\/\/[^"']+)["']/g;

  for (const match of content.matchAll(pattern)) {
    const url = match[1] ?? match[2];
    // 에디터 기본값(src="https://")처럼 비어 있는 URL은 건너뜀
    if (url && url !== 'https://') return url;
  }

  return null;
}

export function parseTilDate(date: string | undefined): Date {
  if (!date) return getNowKst();

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return new Date(`${date}T00:00:00+09:00`);
  }

  const isNumeric = /^\d+$/.test(date);
  const parsed = isNumeric ? new Date(Number(date)) : new Date(date);
  return isNaN(parsed.getTime()) ? getNowKst() : parsed;
}
