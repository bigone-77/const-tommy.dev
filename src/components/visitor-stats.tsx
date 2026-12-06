import { getVisitorStats } from '@/lib/visitor-stats';

/**
 * 블로그 코드 블록(rehype-pretty-code)과 같은 shiki 테마의 토큰 색상.
 * light: github-light / dark: one-dark-pro — shiki codeToTokens(lang: 'ts')로 추출한 값.
 */
const THEME = {
  bg: { light: '#fff', dark: '#282c34' },
  plain: { light: '#24292E', dark: '#ABB2BF' },
  keyword: { light: '#D73A49', dark: '#C678DD' }, // const
  operator: { light: '#D73A49', dark: '#56B6C2' }, // =
  variable: { light: '#005CC5', dark: '#E5C07B' }, // visitors
  property: { light: '#24292E', dark: '#E06C75' }, // today, total
  number: { light: '#005CC5', dark: '#D19A66' },
} as const;

type TokenKind = Exclude<keyof typeof THEME, 'bg'>;

/** globals.css의 코드 블록과 동일하게 --shiki-light/--shiki-dark 변수로 색을 전환한다. */
function Token({ kind, children }: { kind: TokenKind; children: string }) {
  const { light, dark } = THEME[kind];

  return (
    <span
      className='text-[color:var(--shiki-light)] dark:text-[color:var(--shiki-dark)]'
      style={
        { '--shiki-light': light, '--shiki-dark': dark } as React.CSSProperties
      }
    >
      {children}
    </span>
  );
}

/**
 * `const visitors = { today: N, total: N };` 토큰 묶음.
 * multiline이면 프로퍼티마다 줄을 바꾸고 2칸 들여쓴다. 숫자는 천 단위 구분 없이 그대로.
 */
function VisitorsSnippet({
  today,
  total,
  multiline,
}: {
  today: number;
  total: number;
  multiline: boolean;
}) {
  const open = multiline ? '\n  ' : ' ';
  const between = multiline ? '\n  ' : ' ';
  const close = multiline ? '\n' : ' ';

  return (
    <>
      <Token kind='keyword'>const</Token>{' '}
      <Token kind='variable'>visitors</Token> <Token kind='operator'>=</Token>{' '}
      <Token kind='plain'>{'{'}</Token>
      {open}
      <Token kind='property'>today</Token>
      <Token kind='plain'>: </Token>
      <Token kind='number'>{String(today)}</Token>
      <Token kind='plain'>,</Token>
      {between}
      <Token kind='property'>total</Token>
      <Token kind='plain'>: </Token>
      <Token kind='number'>{String(total)}</Token>
      {/* 여러 줄일 때만 마지막 프로퍼티 뒤에 쉼표 (한 줄 표기는 요청 형태대로) */}
      {multiline && <Token kind='plain'>,</Token>}
      {close}
      <Token kind='plain'>{'};'}</Token>
    </>
  );
}

/**
 * 메인 페이지 히어로의 방문자 수 (서버 컴포넌트).
 * - md 이상: 한 줄 인라인 코드 pill (옅은 배경, 테두리 없음, 내용 폭만큼)
 * - md 미만: 여러 줄 코드 블록 (코드 블록 배경 + 얇은 테두리)
 * 폰트는 <pre>/<code> 태그 그대로 써서 코드 블록과 같은 mono 폰트(Tailwind preflight)를 적용한다.
 */
export async function VisitorStats() {
  try {
    const { today, total } = await getVisitorStats();
    const label = `방문자 수: 오늘 ${today}명, 전체 ${total}명`;

    return (
      <div>
        {/* 모바일: 여러 줄 코드 블록 */}
        <pre
          aria-label={label}
          className='border-border overflow-x-auto rounded-lg border bg-[color:var(--shiki-light-bg)] px-5 py-4 text-xs leading-relaxed md:hidden dark:bg-[color:var(--shiki-dark-bg)]'
          style={
            {
              '--shiki-light-bg': THEME.bg.light,
              '--shiki-dark-bg': THEME.bg.dark,
            } as React.CSSProperties
          }
        >
          <code>
            <VisitorsSnippet today={today} total={total} multiline />
          </code>
        </pre>

        {/* PC: 한 줄 인라인 코드 pill */}
        <code
          aria-label={label}
          className='bg-muted hidden w-fit rounded-full px-4 py-1.5 text-sm whitespace-pre md:inline-block'
        >
          <VisitorsSnippet today={today} total={total} multiline={false} />
        </code>
      </div>
    );
  } catch (error) {
    // DB 장애가 페이지 전체 에러로 번지지 않도록 방문자 수만 숨긴다
    console.error('방문자 수 조회 실패:', error);
    return null;
  }
}
