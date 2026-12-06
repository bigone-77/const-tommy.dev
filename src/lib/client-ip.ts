import { headers } from 'next/headers';

/**
 * middleware가 넣어 준 x-client-ip 헤더로 요청자 IP를 읽는다.
 * Server Action / Route Handler 안에서만 호출할 것.
 * 페이지나 레이아웃 렌더링 중에 호출하면 해당 라우트가 동적 렌더링으로 바뀐다.
 */
export async function getClientIp(): Promise<string> {
  const headerList = await headers();

  return (
    headerList.get('x-client-ip') ||
    headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}
